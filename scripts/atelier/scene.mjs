import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import {createGallery} from './gallery.mjs';
import {WORLD_STYLE, WORLD_CHAPTERS, clamp, smoothstep, resolveChapter, progressAtScroll} from './chapters.mjs';

const lerp = THREE.MathUtils.lerp;

function makeSatin(color, metalness = 1, roughness = .38) {
  const material = new THREE.MeshStandardMaterial({
    color, metalness, roughness, transparent: true,
    envMapIntensity: .72, side: THREE.FrontSide, forceSinglePass: true
  });
  // The brushed response belongs to the metal only. The product is unlit and
  // deliberately excluded, preserving the supplied photograph's exact color.
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\nroughnessFactor *= 0.975 + 0.025 * sin(vViewPosition.x * 180.0 + vViewPosition.y * 3.0);'
    );
  };
  material.customProgramCacheKey = () => 'atelier-satin-v1';
  return material;
}

/** The concentric torus motif is inherited from the original Lively scene. */
function makeRings(material, {scale = 1, count = 4} = {}) {
  const group = new THREE.Group();
  group.name = 'concentric-symbol';
  const radii = [.42, .72, 1.04, 1.37];
  radii.slice(4 - count).forEach((radius, index) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, .035 + index * .004, 12, 80), material);
    ring.position.z = index * .055;
    group.add(ring);
  });
  group.scale.setScalar(scale);
  return group;
}

function makeContactShade() {
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: {uOpacity: {value: .07}},
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying vec2 vUv;uniform float uOpacity;void main(){float d=length((vUv-.5)*2.0);float a=pow(max(0.0,1.0-d),2.7)*uOpacity;gl_FragColor=vec4(.19,.17,.13,a);}'
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, .75), material);
  mesh.name = 'contact-shade';
  mesh.position.set(1.65, -2.42, -.65);
  return mesh;
}

function imageFromUrl(url, signal) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener('abort', onAbort);
      image.onload = image.onerror = null;
      if (error) reject(error); else resolve(image);
    };
    const onAbort = () => {image.src = ''; finish(new DOMException('Aborted', 'AbortError'));};
    image.onload = () => finish();
    image.onerror = () => finish(new Error(`Could not load ${url}`));
    if (signal?.aborted) {onAbort(); return;}
    signal?.addEventListener('abort', onAbort, {once: true});
    image.src = url;
  });
}

/**
 * Flood only pixels connected to the image border. Unlike a color-key shader,
 * this never erases a similarly colored region inside the printed artwork.
 */
function makePhotographMatte(image) {
  const width = Math.min(768, image.naturalWidth);
  const height = Math.round(width * image.naturalHeight / image.naturalWidth);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) throw new Error('A product matte could not be created');
  ctx.drawImage(image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height);
  const rgba = pixels.data;
  const outside = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  const corners = [0, width - 1, (height - 1) * width, width * height - 1];
  const background = [0, 1, 2].map(channel => corners.reduce((sum, index) => sum + rgba[index * 4 + channel], 0) / 4);
  let head = 0, tail = 0;
  const visit = index => {
    if (index < 0 || index >= outside.length || outside[index]) return;
    outside[index] = 1;
    const p = index * 4;
    const distance = Math.hypot(rgba[p] - background[0], rgba[p + 1] - background[1], rgba[p + 2] - background[2]);
    if (distance < 68) {outside[index] = 2; queue[tail++] = index;}
  };
  for (let x = 0; x < width; x++) {visit(x); visit((height - 1) * width + x);}
  for (let y = 0; y < height; y++) {visit(y * width); visit(y * width + width - 1);}
  while (head < tail) {
    const index = queue[head++], x = index % width;
    visit(index - width); visit(index + width);
    if (x) visit(index - 1);
    if (x < width - 1) visit(index + 1);
  }
  for (let index = 0; index < outside.length; index++) {
    const value = outside[index] === 2 ? 0 : 255, p = index * 4;
    rgba[p] = rgba[p + 1] = rgba[p + 2] = value;
    rgba[p + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

async function loadBrandGeometry(signal) {
  const response = await fetch(WORLD_STYLE.mark, {signal});
  if (!response.ok) throw new Error('The brand emblem could not load');
  const source = await response.text();
  const svg = new SVGLoader().parse(source);
  const geometries = [];
  for (const path of svg.paths) {
    for (const shape of SVGLoader.createShapes(path)) {
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 2.2, bevelEnabled: true, bevelSegments: 2,
        steps: 1, bevelSize: .42, bevelThickness: .42, curveSegments: 18
      });
      // The original 72 x 72 mark remains exact, only its coordinate system
      // changes from SVG's downward Y to the world coordinate system.
      geometry.translate(-36, -36, -1.1);
      geometry.scale(1 / 18, -1 / 18, 1 / 18);
      geometry.computeVertexNormals();
      geometries.push(geometry);
    }
  }
  return geometries;
}

/**
 * Mount one native-scroll world. The containing page owns all product links,
 * semantic text and fallback imagery. This module never mutates the catalog.
 */
export async function mountWorld({container, chapters, reducedMotion} = {}) {
  if (!container || !(container instanceof Element)) throw new TypeError('mountWorld requires a container element');
  const chapterElements = Array.from(chapters || document.querySelectorAll('[data-world-chapter]'));
  const events = new AbortController();
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)');
  const state = {
    ready: false, disposed: false, exact: 0, smooth: 0, chapter: 'introduction',
    paused: false, visible: true, contextLost: false, reduced: reducedMotion ?? motionQuery.matches,
    frames: 0, time: 0, quality: 'desktop', dpr: 1, failedAssets: [], loadedAssets: [], frameMs: 0
  };
  let renderer;
  container.dataset.renderer = 'loading';
  try {
    renderer = new THREE.WebGLRenderer({alpha: true, antialias: true, powerPreference: 'default', precision: 'highp'});
  } catch (error) {
    container.dataset.renderer = 'fallback';
    container.dispatchEvent(new CustomEvent('atelier:world-state', {bubbles: true, detail: {renderer: 'fallback'}}));
    throw error;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setClearColor(WORLD_STYLE.ivory, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.className = 'atelier-world-canvas';
  Object.assign(renderer.domElement.style, {display: 'block', width: '100%', height: '100%', pointerEvents: 'none', visibility: 'hidden'});
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#141413', .022);
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 70);
  const world = new THREE.Group();
  world.name = 'gallery-root';
  scene.add(world);

  const key = new THREE.DirectionalLight('#fff4de', 2.25);
  key.position.set(-3, 7, 9);
  const fill = new THREE.DirectionalLight('#e8edf0', .8);
  fill.position.set(6, 1, 4);
  scene.add(key, fill, new THREE.AmbientLight('#f2ede1', .75));
  let environment;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    environment = pmrem.fromScene(room, .06);
    scene.environment = environment.texture;
    scene.environmentIntensity = .65;
    room.dispose();
    pmrem.dispose();
  } catch {
    // Direct studio lights still provide an intentional composition if PMREM
    // fails on a constrained device; no essential scene asset depends on it.
  }

  const textures = new Set();
  const stages = WORLD_CHAPTERS.map((chapter, index) => {
    const group = new THREE.Group();
    group.name = chapter.id;
    group.position.x = chapter.x;
    const brass = makeSatin(chapter.brass);
    const ink = makeSatin(WORLD_STYLE.ink, .15, .58);
    const rings = makeRings(brass, {scale: chapter.sculpture.scale});
    rings.position.set(index ? 2.1 : 1.65, index ? .3 : .05, -.85);
    rings.rotation.set(...chapter.sculpture.rotation);
    group.add(rings);
    const satellite = makeRings(brass, {scale: index ? .29 : .4, count: 3});
    satellite.position.set(index ? 4.2 : 3.8, index ? -1.55 : 1.75, .9);
    satellite.rotation.set(.55, -.6, -.25);
    group.add(satellite);
    const shade = makeContactShade();
    group.add(shade);
    world.add(group);
    return {chapter, index, group, brass, ink, rings, satellite, shade, product: null, emblem: null, ready: !chapter.piece, failed: false, opacity: 0};
  });

  let width = 0, height = 0, compact = false, portrait = false;
  let anchors = [], raf = 0, lastTime = 0, idleFrames = 0, slowFrames = 0;
  let dprCap = WORLD_STYLE.desktopDpr;
  const pointer = {x: 0, y: 0, tx: 0, ty: 0};
  const target = new THREE.Vector3();
  const colorA = new THREE.Color(), colorB = new THREE.Color();
  const mediaListeners = [];
  const gallery = createGallery({scene,renderer,stages,signal:events.signal,invalidate,
    onAsset(name,failed=false){if(state.disposed)return;(failed?state.failedAssets:state.loadedAssets).push(name);}});

  function announceRenderer(value) {
    // Context loss may leave the last GPU frame on screen. Hide that stale
    // frame while the page's original photograph is the active fallback.
    renderer.domElement.style.visibility = value === 'ready' ? 'visible' : 'hidden';
    if (container.dataset.renderer === value) return;
    container.dataset.renderer = value;
    container.dispatchEvent(new CustomEvent('atelier:world-state', {bubbles: true, detail: {renderer: value, chapter: state.chapter}}));
  }

  function measure() {
    const scroll = window.scrollY;
    const measured = chapterElements.slice(0, WORLD_CHAPTERS.length).map(element => element.getBoundingClientRect().top + scroll);
    // Chapter endpoints align just below the compact navigation. First-frame
    // composition stays stable even if the header is in normal document flow.
    const offset = Math.min(100, window.innerHeight * .1);
    anchors = measured.map((value, index) => Math.max(0, value - (index ? offset : measured[0] || 0)));
    if (!anchors.length) anchors = WORLD_CHAPTERS.map((_, index) => index * Math.max(1, window.innerHeight));
    for (let index = 1; index < anchors.length; index++) anchors[index] = Math.max(anchors[index], anchors[index - 1] + 1);
    if(anchors.length>1)anchors[anchors.length-1]=Math.max(anchors[anchors.length-2]+1,Math.min(anchors[anchors.length-1],document.documentElement.scrollHeight-innerHeight));
  }

  function sampleScroll() {
    state.exact = clamp(progressAtScroll(window.scrollY, anchors), 0, WORLD_CHAPTERS.length - 1);
    const active = Math.round(state.exact);
    state.chapter = WORLD_CHAPTERS[active].id;
    container.dataset.chapter = state.chapter;
    container.dataset.progress = state.exact.toFixed(3);
  }

  function canRender() {
    return !state.disposed && !state.paused && !document.hidden && state.visible && !state.contextLost;
  }

  function invalidate() {
    if (!canRender() || raf) return;
    idleFrames = 0;
    lastTime = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function resize() {
    if (state.disposed) return;
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    compact = window.innerWidth < 761;
    portrait = !compact && width / height < 1.12;
    state.quality = compact || portrait ? 'mobile' : 'desktop';
    dprCap = compact || portrait ? WORLD_STYLE.mobileDpr : WORLD_STYLE.desktopDpr;
    state.dpr = Math.min(devicePixelRatio || 1, dprCap);
    renderer.setPixelRatio(state.dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    measure();
    sampleScroll();
    if (!state.frames || state.reduced) state.smooth = state.reduced ? Math.round(state.exact) : state.exact;
    invalidate();
  }

  function setGroupOpacity(stage, opacity) {
    stage.opacity = opacity;
    stage.group.visible = opacity > .002;
    for (const material of [stage.brass, stage.ink, stage.product?.material]) {
      if (!material) continue;
      material.opacity = opacity;
      material.depthWrite = opacity > .98;
    }
    stage.shade.material.uniforms.uOpacity.value = opacity * .11;
  }

  function compose() {
    const {a, b, t} = resolveChapter(state.smooth);
    const time = state.reduced ? 0 : state.time;
    const dark = document.documentElement.dataset.theme === 'dark';
    scene.fog.color.set(dark?'#141413':'#faf9f5');
    scene.fog.density = lerp(.022,.04,smoothstep(clamp(state.smooth-3.3)));
    gallery.update({dark,time,progress:state.smooth,compact:compact||portrait});
    const responsive = compact || portrait;
    const ca = responsive ? a.compact : a.camera, cb = responsive ? b.compact : b.camera;
    const distance = Math.sin(t * Math.PI);
    camera.position.set(
      lerp(ca.position[0], cb.position[0], t) + pointer.x * .045,
      lerp(ca.position[1], cb.position[1], t) + pointer.y * .035,
      lerp(ca.position[2], cb.position[2], t) + distance * (responsive ? 1.2 : 2.2)
    );
    target.set(lerp(ca.target[0], cb.target[0], t), lerp(ca.target[1], cb.target[1], t), lerp(ca.target[2], cb.target[2], t));
    camera.lookAt(target);
    const fov = portrait ? 42 : lerp(ca.fov, cb.fov, t);
    if (Math.abs(camera.fov - fov) > .001) {camera.fov = fov; camera.updateProjectionMatrix();}
    key.intensity = lerp(a.light, b.light, t) * (dark ? 1.35 : 1);
    key.position.x = lerp(a.x, b.x, t) - 3;
    fill.position.x = lerp(a.x, b.x, t) + 6;
    colorA.set(a.brass); colorB.set(b.brass);
    const active = Math.round(state.smooth);
    for (const stage of stages) {
      const focus = 1 - smoothstep(clamp(Math.abs(state.smooth-stage.index)));
      const opacity = stage.index < 4 ? lerp(.1,1,focus)*(1-smoothstep(clamp((state.smooth-3.3)/.7))*.65) : 0;
      setGroupOpacity(stage, opacity);
      if (!stage.group.visible) continue;
      // The whole stage shifts down on a narrow screen, keeping the artwork
      // beneath the reading block rather than squeezing it behind the title.
      stage.group.position.y = (responsive ? -1.25 : 0) + Math.sin(time * .35 + stage.index) * .06;
      const local = clamp(state.smooth - stage.index, -1, 1);
      stage.rings.rotation.y = stage.chapter.sculpture.rotation[1] + local * .28 + Math.sin(time * .22) * .22;
      stage.satellite.rotation.z = -.25 + local * .3 + Math.sin(time * .2) * .2;
      stage.brass.color.copy(colorA).lerp(colorB, t);
      stage.brass.roughness = lerp(a.roughness, b.roughness, t);
      stage.ink.color.set(dark ? '#b79866' : WORLD_STYLE.ink);
      if (stage.emblem) {
        stage.emblem.rotation.y = -.24 + local * .28 + Math.sin(time * .2) * .28;
        stage.emblem.rotation.x = .06 + Math.sin(time * .15) * .08;
      }
      if (stage.product) {
        stage.product.rotation.y = stage.chapter.product.rotation[1] + local * .07;
        const scale = stage.chapter.product.scale * (responsive ? .88 : 1);
        stage.product.scale.setScalar(scale);
      }
      stage.satellite.visible = !responsive || !stage.chapter.piece;
    }
    const focal = stages[active];
    state.ready = !state.contextLost && focal.ready;
    announceRenderer(state.ready ? 'ready' : focal.failed ? 'fallback' : 'loading');
  }

  function draw() {
    if (!width || !canRender()) return;
    compose();
    const start = performance.now();
    renderer.render(scene, camera);
    state.frameMs = performance.now() - start;
    state.frames++;
    // Submission time is a coarse governor, not a GPU performance claim.
    slowFrames = state.frameMs > 24 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
    if (slowFrames > 40 && state.dpr > 1) {
      state.dpr = Math.max(1, state.dpr - .25);
      renderer.setPixelRatio(state.dpr);
      renderer.setSize(width, height, false);
      slowFrames = 0;
    }
    container.dataset.frame = String(state.frames);
  }

  function tick(now) {
    raf = 0;
    if (!canRender()) return;
    if (!state.reduced && now - lastTime < (compact ? 1000 / 24 : 1000 / 30)) {raf = requestAnimationFrame(tick);return;}
    const dt = Math.min(Math.max((now - lastTime) / 1000, 1 / 240), .1);
    lastTime = now;
    if (!state.reduced) state.time += dt;
    const destination = state.reduced ? Math.round(state.exact) : state.exact;
    state.smooth = state.reduced ? destination : lerp(state.smooth, destination, 1 - Math.exp(-WORLD_STYLE.damping * dt));
    pointer.x = lerp(pointer.x, pointer.tx, 1 - Math.exp(-9 * dt));
    pointer.y = lerp(pointer.y, pointer.ty, 1 - Math.exp(-9 * dt));
    const settled = Math.abs(state.smooth - destination) < .00015 && Math.abs(pointer.x - pointer.tx) < .0005 && Math.abs(pointer.y - pointer.ty) < .0005;
    if (settled) {state.smooth = destination; pointer.x = pointer.tx; pointer.y = pointer.ty;}
    draw();
    idleFrames = settled ? idleFrames + 1 : 0;
    if ((!state.reduced || idleFrames < 2) && canRender()) raf = requestAnimationFrame(tick);
  }

  function stop() {cancelAnimationFrame(raf); raf = 0;}
  function onScroll() {sampleScroll(); invalidate();}
  function setReducedMotion(value) {
    state.reduced = Boolean(value);
    if (state.reduced) {pointer.x = pointer.y = pointer.tx = pointer.ty = 0; state.smooth = Math.round(state.exact);}
    invalidate();
  }
  const onMotion = () => setReducedMotion(motionQuery.matches);
  const onVisibility = () => {if (document.hidden) stop(); else {measure(); sampleScroll(); invalidate();}};
  const onPointer = event => {
    if (!finePointer.matches || state.reduced || compact || !state.visible || state.paused) return;
    pointer.tx = clamp(event.clientX / Math.max(1, innerWidth) * 2 - 1, -1, 1);
    pointer.ty = clamp(-(event.clientY / Math.max(1, innerHeight) * 2 - 1), -1, 1);
    invalidate();
  };
  const onPointerLeave = () => {pointer.tx = pointer.ty = 0; invalidate();};
  const onContextLost = event => {
    event.preventDefault();
    state.contextLost = true;
    state.ready = false;
    stop();
    announceRenderer('fallback');
  };
  const onContextRestored = () => {state.contextLost = false; resize(); invalidate();};
  const options = {signal: events.signal, passive: true};
  window.addEventListener('atelier:themechange', () => {
    const wasPaused = state.paused;
    state.paused = false; draw(); state.paused = wasPaused;
    invalidate();
  }, {signal: events.signal});
  window.addEventListener('scroll', onScroll, options);
  window.addEventListener('resize', resize, options);
  window.addEventListener('pointermove', onPointer, options);
  window.addEventListener('pointerleave', onPointerLeave, options);
  window.addEventListener('pageshow', onVisibility, options);
  document.addEventListener('visibilitychange', onVisibility, options);
  renderer.domElement.addEventListener('webglcontextlost', onContextLost, {signal: events.signal});
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, {signal: events.signal});
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotion, {signal: events.signal});
  else {motionQuery.addListener(onMotion); mediaListeners.push(() => motionQuery.removeListener(onMotion));}
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(container);
  chapterElements.forEach(element => resizeObserver?.observe(element));
  // The gallery continues behind the collection and footer, not only the hero.
  const visibilityTarget = document.body;
  const intersectionObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    state.visible = entries.some(entry => entry.isIntersecting);
    if (state.visible) {sampleScroll(); invalidate();} else stop();
  }, {rootMargin: '120px', threshold: 0}) : null;
  intersectionObserver?.observe(visibilityTarget);

  resize();
  document.fonts?.ready.then(() => {if (!state.disposed) {measure(); onScroll();}}).catch(() => {});

  // Brand geometry and product image fetches run after the immediate gallery
  // frame. Neither controls page visibility or blocks shopping controls.
  loadBrandGeometry(events.signal).then(geometries => {
    if (state.disposed) {geometries.forEach(geometry => geometry.dispose()); return;}
    const emblem = new THREE.Group();
    emblem.name = 'source-brand-emblem';
    geometries.forEach(geometry => emblem.add(new THREE.Mesh(geometry, stages[0].ink)));
    emblem.position.set(1.65, .05, .3);
    emblem.scale.setScalar(.93);
    stages[0].emblem = emblem;
    stages[0].group.add(emblem);
    invalidate();
  }).catch(error => {if (error.name !== 'AbortError') state.failedAssets.push(WORLD_STYLE.mark);});

  async function loadProduct(stage) {
    try {
      const src = `${WORLD_STYLE.assetBase}${stage.chapter.piece}.jpg`;
      const image = await imageFromUrl(src, events.signal);
      if (state.disposed) return;
      const map = new THREE.Texture(image);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      map.needsUpdate = true;
      textures.add(map);
      const matte = makePhotographMatte(image);
      textures.add(matte);
      const material = new THREE.MeshBasicMaterial({
        map, alphaMap: matte, transparent: true, alphaTest: .015,
        side: THREE.DoubleSide, forceSinglePass: true, toneMapped: false, fog: false, depthWrite: true
      });
      const planeWidth = 6.3;
      const product = new THREE.Mesh(new THREE.PlaneGeometry(planeWidth, planeWidth * image.naturalHeight / image.naturalWidth), material);
      product.name = `${stage.chapter.piece}-original-photograph`;
      product.position.set(1.65, stage.chapter.product.y, .42);
      product.rotation.set(...stage.chapter.product.rotation);
      product.scale.setScalar(stage.chapter.product.scale);
      stage.product = product;
      stage.group.add(product);
      stage.ready = true;
      state.loadedAssets.push(src);
      invalidate();
    } catch (error) {
      if (error.name === 'AbortError' || state.disposed) return;
      stage.failed = true;
      state.failedAssets.push(stage.chapter.piece);
      invalidate();
    }
  }
  const orderedStages = stages.filter(stage => stage.chapter.piece).sort((a, b) => Math.abs(a.index - state.exact) - Math.abs(b.index - state.exact));
  (async () => {
    for (const stage of orderedStages) {
      if (state.disposed) return;
      await loadProduct(stage);
      // Yield to input between matte work and the next texture decode.
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  })();

  const api = {
    pause() {state.paused = true; stop(); container.dataset.playback = 'paused';},
    resume() {state.paused = false; container.dataset.playback = 'playing'; measure(); sampleScroll(); invalidate();},
    resize,
    setReducedMotion,
    get state() {
      return Object.freeze({
        ...state, progress: state.exact, smoothedProgress: state.smooth,
        failedAssets: [...state.failedAssets], loadedAssets: [...state.loadedAssets],
        renderer: container.dataset.renderer,
        calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries
      });
    },
    dispose() {
      if (state.disposed) return;
      state.disposed = true;
      stop();
      events.abort();
      mediaListeners.forEach(remove => remove());
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      const geometries = new Set(), materials = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (Array.isArray(object.material)) object.material.forEach(material => materials.add(material));
        else if (object.material) materials.add(object.material);
      });
      // Ink may not have entered the graph if the optional SVG fetch failed.
      stages.forEach(stage => {materials.add(stage.brass); materials.add(stage.ink);});
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      textures.forEach(texture => texture.dispose());
      environment?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      announceRenderer('fallback');
    }
  };
  container.dataset.playback = 'playing';
  invalidate();
  return api;
}

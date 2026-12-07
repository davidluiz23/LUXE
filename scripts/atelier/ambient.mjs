import * as THREE from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

/** Authored source symbols in a continuously moving, bounded-cost field. */
export async function mountAmbient({container, reducedMotion} = {}) {
  if (!(container instanceof Element)) throw new TypeError('mountAmbient requires a container element');
  const events = new AbortController();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {ready: false, disposed: false, paused: false, visible: true, contextLost: false,
    reduced: reducedMotion ?? motion.matches, exact: 0, smooth: 0, frames: 0, time: 0, dpr: 1};
  let renderer;
  container.dataset.renderer = 'loading';
  try {
    renderer = new THREE.WebGLRenderer({alpha: true, antialias: true, powerPreference: 'low-power'});
  } catch (error) {
    container.dataset.renderer = 'fallback';
    throw error;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor('#eeeae2', 0);
  const canvas = renderer.domElement;
  canvas.className = 'atelier-ambient-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {display: 'block', width: '100%', height: '100%', opacity: '.12', pointerEvents: 'none', visibility: 'hidden'});
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 30);
  camera.position.set(0, 0, 10);
  const key = new THREE.DirectionalLight('#fff2d9', 3.2);
  key.position.set(-3, 5, 7);
  const fill = new THREE.DirectionalLight('#e4e7e2', 1.1);
  fill.position.set(5, -2, 3);
  scene.add(key, fill, new THREE.AmbientLight('#ece6d9', 1.2));
  const brass = new THREE.MeshStandardMaterial({color: '#8a6946', metalness: .5, roughness: .52, side: THREE.DoubleSide});
  const ink = new THREE.MeshStandardMaterial({color: '#555348', metalness: .3, roughness: .48});
  const rings = new THREE.Group();
  rings.name = 'source-heritage-linework';
  const emblem = new THREE.Group();
  emblem.name = 'exact-source-alkebulan-emblem';
  scene.add(rings, emblem);
  let width = 0, height = 0, raf = 0, previous = 0, halfWidth = 0, compact = false;

  function canRender() {return !state.disposed && !state.paused && !state.contextLost && state.visible && !document.hidden;}
  function stop() {cancelAnimationFrame(raf); raf = 0;}
  function announce(value) {
    container.dataset.renderer = value;
    canvas.style.visibility = value === 'ready' ? 'visible' : 'hidden';
  }
  function measureScroll() {
    state.exact = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  }
  function compose() {
    const progress = state.reduced ? 0 : state.smooth;
    const time = state.reduced ? 0 : state.time;
    rings.position.set(-halfWidth * .78, -1.35 + progress * 1.1 + Math.sin(time * .3) * .18, -.25);
    rings.rotation.set(.16 + progress * .22 + Math.sin(time * .17) * .16, -.32 + progress * .65 + Math.sin(time * .21) * .4, -.28 + progress * .22);
    rings.scale.setScalar(compact ? 1.05 : 1.42);
    emblem.position.set(halfWidth * .82, 1.2 - progress * 1.8 + Math.cos(time * .25) * .22, -.55);
    emblem.rotation.set(.08 + progress * .12, -.42 + progress * .74 + Math.sin(time * .2) * .35, -.06 + Math.sin(time * .15) * .1);
    emblem.scale.setScalar(compact ? .68 : .92);
  }
  function draw() {
    if (!width || !canRender()) return;
    compose();
    renderer.render(scene, camera);
    state.frames++;
    container.dataset.frame = String(state.frames);
    container.dataset.progress = state.exact.toFixed(4);
    announce(state.ready ? 'ready' : 'loading');
  }
  function tick(now) {
    raf = 0;
    if (!canRender()) return;
    if (!state.reduced && now - previous < (compact ? 1000 / 24 : 1000 / 30)) {raf = requestAnimationFrame(tick);return;}
    const dt = clamp((now - previous) / 1000, 1 / 240, .1);
    previous = now;
    if (!state.reduced) state.time += dt;
    const destination = state.reduced ? 0 : state.exact;
    state.smooth += (destination - state.smooth) * (1 - Math.exp(-7.5 * dt));
    const settled = Math.abs(destination - state.smooth) < .0001;
    if (settled) state.smooth = destination;
    draw();
    if (!state.reduced || !settled) raf = requestAnimationFrame(tick);
  }
  function invalidate() {
    if (!canRender() || raf) return;
    previous = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function resize() {
    if (state.disposed) return;
    const bounds = container.getBoundingClientRect();
    width = Math.max(1, Math.round(bounds.width));
    height = Math.max(1, Math.round(bounds.height));
    compact = width <= 900;
    state.dpr = Math.min(devicePixelRatio || 1, compact ? 1.15 : 1.35);
    renderer.setPixelRatio(state.dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
    measureScroll();
    if (!state.frames) state.smooth = state.reduced ? 0 : state.exact;
    invalidate();
  }
  function setReducedMotion(value) {
    state.reduced = Boolean(value);
    if (state.reduced) state.smooth = 0;
    invalidate();
  }
  const onScroll = () => {measureScroll(); if (!state.reduced) invalidate();};
  const onVisibility = () => {if (document.hidden) stop(); else {measureScroll(); invalidate();}};
  const onMotion = () => setReducedMotion(motion.matches);
  const opts = {passive: true, signal: events.signal};
  const onTheme = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    brass.color.set(dark ? '#d6b079' : '#8a6946');
    ink.color.set(dark ? '#c0a06e' : '#555348');
    fill.color.set(dark ? '#b9d1bb' : '#e4e7e2');
    const wasPaused = state.paused;
    state.paused = false; draw(); state.paused = wasPaused;
    invalidate();
  };
  addEventListener('atelier:themechange', onTheme, {signal: events.signal});
  addEventListener('scroll', onScroll, opts);
  addEventListener('resize', resize, opts);
  addEventListener('pageshow', onVisibility, opts);
  document.addEventListener('visibilitychange', onVisibility, opts);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();state.contextLost = true;stop();announce('fallback');
  }, {signal: events.signal});
  canvas.addEventListener('webglcontextrestored', () => {
    state.contextLost = false;resize();invalidate();
  }, {signal: events.signal});
  motion.addEventListener?.('change', onMotion, {signal: events.signal});
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(container);
  const intersectionObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    state.visible = entries.some(entry => entry.isIntersecting);
    if (state.visible) {measureScroll();invalidate();} else stop();
  }) : null;
  intersectionObserver?.observe(container);
  onTheme();resize();

  Promise.all(['assets/brand/alkebulan-mark.svg', 'assets/brand/heritage-lines.svg'].map(url =>
    fetch(url, {signal: events.signal}).then(response => {
      if (!response.ok) throw new Error('The source artwork could not load');
      return response.text();
    })))
    .then(([source, linework]) => {
      if (state.disposed) return;
      const svg = new SVGLoader().parse(source.replaceAll('currentColor', '#555348'));
      for (const path of svg.paths) {
        for (const shape of SVGLoader.createShapes(path)) {
          const geometry = new THREE.ExtrudeGeometry(shape, {depth: 2.2, bevelEnabled: true,
            bevelSegments: 2, steps: 1, bevelSize: .42, bevelThickness: .42, curveSegments: 14});
          geometry.translate(-36, -36, -1.1);
          geometry.scale(1 / 18, -1 / 18, 1 / 18);
          geometry.computeVertexNormals();
          emblem.add(new THREE.Mesh(geometry, ink));
        }
      }
      // Reuse the existing drawn paths exactly. These are the brand's authored
      // decorative marks, not newly invented cultural or sacred symbols.
      const drawing = new SVGLoader().parse(linework);
      const paths = drawing.paths.flatMap(path => path.subPaths);
      for (const [index, path] of [paths[0], paths[5]].entries()) {
        if (!path) continue;
        const geometry = SVGLoader.pointsToStroke(path.getPoints(40),
          SVGLoader.getStrokeStyle(2.8, '#8a6946', 'round', 'round'), 8);
        if (!geometry) continue;
        geometry.computeBoundingBox();
        const center = geometry.boundingBox.getCenter(new THREE.Vector3());
        const size = geometry.boundingBox.getSize(new THREE.Vector3());
        geometry.translate(-center.x, -center.y, 0);
        const scale = (index ? 1.1 : 2.25) / Math.max(size.x, size.y);
        geometry.scale(scale, -scale, scale);
        const mesh = new THREE.Mesh(geometry, brass);
        mesh.position.set(index ? .95 : 0, index ? -1.65 : .35, index ? .6 : 0);
        rings.add(mesh);
      }
      state.ready = true;
      invalidate();
    })
    .catch(error => {if (error.name !== 'AbortError' && !state.disposed) {stop();announce('fallback');}});

  return {
    pause() {state.paused = true;stop();container.dataset.playback = 'paused';},
    resume() {state.paused = false;container.dataset.playback = 'playing';measureScroll();invalidate();},
    resize,
    setReducedMotion,
    get state() {return Object.freeze({...state, progress: state.exact, smoothedProgress: state.smooth,
      renderer: container.dataset.renderer, calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries});},
    dispose() {
      if (state.disposed) return;
      state.disposed = true;stop();events.abort();resizeObserver?.disconnect();intersectionObserver?.disconnect();
      scene.traverse(object => object.geometry?.dispose());
      brass.dispose();ink.dispose();renderer.dispose();canvas.remove();announce('fallback');
    }
  };
}

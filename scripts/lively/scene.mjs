import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

// Procedural Kente cloth weave with high-res 4K details, rich Sahara gold, and midnight indigo yarns.
function wovenTexture(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 4096;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  
  // Base deep indigo background
  ctx.fillStyle = '#0f1c24';
  ctx.fillRect(0, 0, 4096, 2048);

  const bands = [
    0, 104, 168, 272, 404, 452, 552, 784, 872, 964,
    1080, 1200, 1252, 1360, 1500, 1560, 1676, 1792, 1900, 1964, 2048
  ];
  const colors = [
    '#cda65a', '#142735', '#dfba6f', '#193344', '#0d1921',
    '#d6b063', '#1b3240', '#d0a95b', '#183842', '#12222d'
  ];

  bands.slice(0, -1).forEach((y, i) => {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(0, y, 4096, bands[i + 1] - y);
  });

  // Sharp geometric rhythm blocks (traditional Ashanti & Ewe Kente structure)
  for (let x = 0; x < 4096; x += 512) {
    // Gold warp borders
    ctx.fillStyle = '#e2be74';
    ctx.fillRect(x, 504, 16, 1040);
    ctx.fillRect(x + 488, 504, 12, 1040);

    for (const y of [584, 1304]) {
      // Midnight inlay background
      ctx.fillStyle = '#162b32';
      ctx.fillRect(x + 32, y, 432, 192);

      // Outer gold diamond
      ctx.fillStyle = '#cca355';
      ctx.beginPath();
      ctx.moveTo(x + 52, y + 16);
      ctx.lineTo(x + 444, y + 96);
      ctx.lineTo(x + 52, y + 176);
      ctx.lineTo(x + 192, y + 96);
      ctx.closePath();
      ctx.fill();

      // Interior brilliant gold accent
      ctx.fillStyle = '#f3d38c';
      ctx.beginPath();
      ctx.moveTo(x + 240, y + 72);
      ctx.lineTo(x + 288, y + 96);
      ctx.lineTo(x + 240, y + 120);
      ctx.lineTo(x + 192, y + 96);
      ctx.closePath();
      ctx.fill();

      // Chevrons representing strength and heritage rhythm
      ctx.strokeStyle = '#e6c37a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x + 70, y + 36);
      ctx.lineTo(x + 140, y + 96);
      ctx.lineTo(x + 70, y + 156);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + 360, y + 36);
      ctx.lineTo(x + 420, y + 96);
      ctx.lineTo(x + 360, y + 156);
      ctx.stroke();
    }
  }

  // Microscopic fine warp & weft interlacing without blurry random noise
  for (let y = 0; y < 2048; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255, 238, 196, 0.09)' : 'rgba(12, 22, 28, 0.12)';
    ctx.fillRect(0, y, 4096, 2);
  }
  for (let x = 0; x < 4096; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255, 245, 215, 0.08)' : 'rgba(5, 12, 16, 0.14)';
    ctx.fillRect(x, 0, 2, 2048);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.6, 1);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());

  // Crisp microscopic tactile relief map
  const reliefCanvas = document.createElement('canvas');
  reliefCanvas.width = 1024;
  reliefCanvas.height = 1024;
  const reliefContext = reliefCanvas.getContext('2d');
  const reliefPixels = reliefContext.createImageData(1024, 1024);

  for (let y = 0; y < 1024; y++) {
    for (let x = 0; x < 1024; x++) {
      const crossing = ((x >> 2) + (y >> 2)) % 2;
      const height = 128 + Math.round(32 * Math.cos((crossing ? x : y) * Math.PI / 2));
      const p = (y * 1024 + x) * 4;
      reliefPixels.data[p] = reliefPixels.data[p + 1] = reliefPixels.data[p + 2] = height;
      reliefPixels.data[p + 3] = 255;
    }
  }
  reliefContext.putImageData(reliefPixels, 0, 0);

  const relief = new THREE.CanvasTexture(reliefCanvas);
  relief.wrapS = relief.wrapT = THREE.RepeatWrapping;
  relief.repeat.set(10.4, 2);
  relief.generateMipmaps = true;
  relief.minFilter = THREE.LinearMipmapLinearFilter;
  relief.magFilter = THREE.LinearFilter;
  relief.anisotropy = texture.anisotropy;

  return {texture, relief};
}

function makeRibbon({texture, relief}, mobile) {
  const segments = mobile ? 180 : 256;
  const across = mobile ? 36 : 48;
  const geometry = new THREE.PlaneGeometry(1, 1, segments, across);
  
  const material = new THREE.MeshPhysicalMaterial({
    map: texture,
    bumpMap: relief,
    bumpScale: 0.012,
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.08,
    envMapIntensity: 0.9,
    side: THREE.DoubleSide,
    sheen: 0.9,
    sheenColor: 0xdfba6f,
    sheenRoughness: 0.2,
    clearcoat: 0.25,
    clearcoatRoughness: 0.08
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const positions = geometry.attributes.position;

  function update(time, width, height) {
    const span = width * 1.34;
    let low = Infinity;

    for (let row = 0; row <= across; row++) {
      for (let col = 0; col <= segments; col++) {
        const u = col / segments;
        const v = row / across - 0.5;
        const x = (u - 0.5) * span;
        const wave = u * Math.PI * 2.1 + time * 0.22;

        const centerY = 0.5 + 1.65 * Math.cos(u * Math.PI * 2 + time * 0.16) + 0.32 * Math.sin(wave * 2 - time * 0.3);
        const twist = Math.sin(wave - 0.8) * 1.25 + 0.48 * Math.sin(u * 9 - time * 0.17);
        const breadth = 2.7 + 0.45 * Math.sin(u * 5 + time * 0.15);
        const fold = 0.12 * Math.sin(u * 25 + v * 3 - time * 0.7) + 0.055 * Math.sin(u * 58 + v * 10 + time * 0.5);

        const gathered = 0.42 + 0.58 * Math.pow(Math.sin(u * 7.5 - time * 0.12), 2);
        const billow = 0.5 * Math.cos(v * Math.PI * 1.8) + gathered * (0.3 * Math.sin(v * 10 + u * 14 - time * 0.35) + 0.12 * Math.sin(v * 20 - u * 9 + time * 0.22));
        const transverse = v * breadth;

        const y = centerY + transverse * Math.cos(twist) - billow * Math.sin(twist) + fold;
        const z = -0.5 + 1.1 * Math.sin(u * 6.28 + 0.6) + transverse * Math.sin(twist) + billow * Math.cos(twist);

        positions.setXYZ(row * (segments + 1) + col, x, y, z);
        low = Math.min(low, y);
      }
    }

    positions.needsUpdate = true;
    geometry.computeVertexNormals();
    return low;
  }

  return {mesh, update};
}

// 3D Concentric Chrome Discs with curved 3D geometry and liquid chrome finish
function makeDisc(scale, material, rim) {
  const group = new THREE.Group();
  const radii = [0.34, 0.58, 0.84, 1.10];
  const tubeSizes = [0.032, 0.038, 0.044, 0.048];
  
  radii.forEach((radius, idx) => {
    // 3D curved torus ring catching specular highlights from all viewing angles
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tubeSizes[idx], 32, 96), material);
    group.add(ring);
    
    // Outer polished rim bead
    const edge = new THREE.Mesh(new THREE.TorusGeometry(radius + tubeSizes[idx] * 0.7, 0.016, 20, 96), rim);
    group.add(edge);
  });
  
  group.scale.setScalar(scale);
  return group;
}

export async function createScene(host, {onProgress = () => {}, noProduct = false, initialIntro = false} = {}) {
  const mobile = matchMedia('(max-width:760px)').matches;
  
  // High-performance WebGL renderer with full crisp device pixel ratio
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
    precision: 'highp'
  });
  
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
  renderer.setClearColor(0xf3f1e8, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  camera.position.set(0, 0, 20);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 1.25;
  room.dispose();
  pmrem.dispose();

  // Studio lighting
  const light = new THREE.DirectionalLight(0xfff6e4, 3.4);
  light.position.set(-8, 9, 5);
  light.castShadow = true;
  light.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  light.shadow.normalBias = 0.035;
  light.shadow.bias = -0.0001;
  Object.assign(light.shadow.camera, {left: -25, right: 25, top: 12, bottom: -12, near: 0.5, far: 60});
  scene.add(light);

  const fill = new THREE.DirectionalLight(0xcde0ee, 0.65);
  fill.position.set(7, -2, 6);
  scene.add(fill);

  const rimLight = new THREE.DirectionalLight(0xf2ddb0, 0.7);
  rimLight.position.set(3, -5, -4);
  scene.add(rimLight);

  scene.add(new THREE.AmbientLight(0xffffff, 0.3));

  const texture = wovenTexture(renderer);
  const ribbon = makeRibbon(texture, mobile);
  scene.add(ribbon.mesh);

  // Gleaming luxury liquid chrome materials
  const silver = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 1.0,
    roughness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.01,
    envMapIntensity: 2.8,
    side: THREE.DoubleSide
  });

  const rim = new THREE.MeshPhysicalMaterial({
    color: 0xfbfbfb,
    metalness: 1.0,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 3.0
  });

  const disks = [
    makeDisc(0.72, silver, rim),
    makeDisc(0.49, silver, rim),
    makeDisc(1.05, silver, rim),
    makeDisc(0.42, silver, rim)
  ];
  disks.forEach(d => scene.add(d));

  const coinMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf0ece2,
    metalness: 0.98,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.4
  });

  const coins = [0.25, 0.4].map(size => {
    const coin = new THREE.Mesh(new THREE.SphereGeometry(size, 64, 48), coinMaterial);
    coin.scale.z = 0.16;
    scene.add(coin);
    return coin;
  });

  const textureLoader = new THREE.TextureLoader();
  const textures = new Map();
  const shirtMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    toneMapped: false,
    depthWrite: true
  });

  // Composite the original JPG on the GPU with full sleeve, collar and artwork fidelity
  shirtMaterial.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      vec3 raw = texture2D(map, vMapUv).rgb;
      vec3 bgTL = texture2D(map, vec2(0.01, 0.01)).rgb;
      vec3 bgTR = texture2D(map, vec2(0.99, 0.01)).rgb;
      vec3 bgBL = texture2D(map, vec2(0.01, 0.99)).rgb;
      vec3 bgBR = texture2D(map, vec2(0.99, 0.99)).rgb;
      vec3 backdropColor = (bgTL + bgTR + bgBL + bgBR) * 0.25;
      float difference = distance(raw, backdropColor);
      float alpha = smoothstep(0.025, 0.085, difference);
      diffuseColor.a *= alpha;
      if(diffuseColor.a < 0.02) discard;
    `
    );
  };

  const shirt = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 7.2), shirtMaterial);
  shirt.position.set(0.22, 0.95, 1.8);
  if (!noProduct) scene.add(shirt);

  async function loadProduct(key) {
    if (textures.has(key)) return textures.get(key);
    const promise = textureLoader
      .loadAsync(`assets/products/${key}.jpg`)
      .then(map => {
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
        return map;
      })
      .catch(error => {
        textures.delete(key);
        throw error;
      });
    textures.set(key, promise);
    return promise;
  }

  if (!noProduct) {
    shirtMaterial.map = await loadProduct('dun-dun');
    shirtMaterial.needsUpdate = true;
  }
  onProgress();

  let width = 0;
  let height = 0;
  let viewWidth = 0;
  let time = 0;
  let frame = 0;
  let running = false;
  let last = 0;
  let disposed = false;
  let selection = 0;
  let intro = initialIntro;
  let copyFloor = -2;

  // Responsive pointer motion for deep, silky parallax interactivity
  const pointer = {x: 0, y: 0, tx: 0, ty: 0};

  function resize() {
    const box = host.getBoundingClientRect();
    width = box.width;
    height = box.height;
    if (!width || !height) return;

    const compact = width < 761;
    camera.aspect = width / height;
    camera.position.z = compact ? 24 : 20;
    camera.fov = compact ? 36 : 34;
    camera.updateProjectionMatrix();

    viewWidth = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
    const copy = host.parentElement.querySelector('.lively-hero-copy');
    const viewHeight = viewWidth / camera.aspect;
    copyFloor = copy ? (0.5 - (copy.getBoundingClientRect().top - box.top - 36) / height) * viewHeight : -2.8;

    shirt.scale.setScalar(compact ? 0.95 : 1);
    shirt.position.y = compact ? 2.1 : 0.95;
    renderer.setSize(width, height, false);
    draw();
  }

  function draw() {
    if (disposed || !width) return;
    const compact = width < 761;

    // Smooth lerp on pointer coordinates
    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;

    // Camera perspective responds smoothly to mouse movement
    camera.position.x = pointer.x * 0.55;
    camera.position.y = pointer.y * 0.38;
    camera.lookAt(0, 0, 0);

    const low = ribbon.update(time, viewWidth, height);
    ribbon.mesh.position.y = intro ? -2.4 : Math.max(0, copyFloor - low + 0.3);

    const coords = compact
      ? [[-0.38, 3.9, 0.5], [0.37, 4.8, -0.2], [0.39, -0.5, 2], [-0.41, 0.4, -1]]
      : [[-0.32, 2.1, 0.2], [0.25, 3.15, -0.8], [0.34, -1.25, 2.6], [-0.38, -1.4, -0.4]];

    // 4 Chrome Discs with individual parallax depth response
    disks.forEach((disc, i) => {
      const [x, y, z] = coords[i];
      const pFactor = 0.22 + i * 0.08;

      disc.position.set(
        x * viewWidth + Math.sin(time * 0.25 + i) * 0.14 + pointer.x * pFactor,
        y + Math.sin(time * 0.36 + i * 1.5) * 0.2 - pointer.y * (pFactor * 0.75),
        z
      );

      disc.rotation.set(
        0.14 + Math.sin(time * 0.22 + i) * 0.34 - pointer.y * 0.18,
        Math.sin(time * 0.19 + i * 2) * 0.55 + pointer.x * 0.25,
        -0.42 + i * 0.3 + Math.sin(time * 0.15) * 0.18
      );

      disc.scale.setScalar([0.72, 0.49, 1.05, 0.42][i] * (compact ? 0.68 : 1));

      if (noProduct) disc.position.x += viewWidth * 0.12;

      if (intro) {
        disc.position.set(
          viewWidth * (compact ? 0.26 : 0.23) - i * 0.4,
          (compact ? -0.2 : 0.1) + i * 0.05,
          2 - i * 0.15
        );
        disc.scale.setScalar((compact ? 0.8 : 1.16) * (1 - i * 0.18));
        disc.rotation.y = -0.35;
      }
    });

    // Metallic floating coins with subtle parallax float
    coins.forEach((coin, i) => {
      const cFactor = i === 0 ? 0.35 : 0.28;
      coin.position.set(
        (i === 0 ? -0.16 : 0.13) * viewWidth + pointer.x * cFactor,
        (i === 0 ? 3.3 : -1.3) + Math.sin(time * 0.4 + i) * 0.18 - pointer.y * (cFactor * 0.7),
        2
      );
      coin.rotation.set(0.4 + time * 0.08, 0.3 + Math.sin(time * 0.3 + i) * 0.6, -0.4);
    });

    shirt.visible = !intro;
    if (!noProduct) {
      shirt.rotation.z = Math.sin(time * 0.25) * 0.014;
      shirt.rotation.y = pointer.x * 0.06;
      shirt.rotation.x = -pointer.y * 0.04;
      shirt.position.x = 0.22 + pointer.x * 0.1;
      shirt.position.y = (compact ? 2.1 : 0.95) + Math.sin(time * 0.5) * 0.05 - pointer.y * 0.06;
    }

    renderer.render(scene, camera);
    host.dataset.frame = String(++frame);
    host.dataset.time = time.toFixed(3);
  }

  let raf = 0;
  function tick(now) {
    if (!running || disposed) return;
    time += Math.min((now - last) / 1000, 0.05);
    last = now;
    draw();
    raf = requestAnimationFrame(tick);
  }

  function setRunning(value) {
    if (disposed || running === value) return;
    running = value;
    host.dataset.playback = value ? 'playing' : 'paused';
    if (value) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(raf);
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  await renderer.compileAsync(scene, camera);
  draw();
  host.dataset.renderer = 'ready';
  onProgress();

  const contextLost = event => {
    event.preventDefault();
    setRunning(false);
    host.dataset.renderer = 'fallback';
  };

  const contextRestored = () => {
    host.dataset.renderer = 'ready';
    resize();
    window.dispatchEvent(new Event('lively:context-restored'));
  };

  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  renderer.domElement.addEventListener('webglcontextrestored', contextRestored);

  return {
    setRunning,
    setIntro(value) {
      intro = value;
      draw();
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    async select(key) {
      const current = ++selection;
      const map = await loadProduct(key);
      if (disposed || current !== selection) return false;
      shirtMaterial.map = map;
      shirtMaterial.needsUpdate = true;
      draw();
      return true;
    },
    draw,
    dispose() {
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', contextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', contextRestored);
      const geometries = new Set(), materials = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) materials.add(object.material);
      });
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      texture.texture.dispose();
      texture.relief.dispose();
      textures.forEach(p => p.then(t => t.dispose()).catch(() => {}));
      environment.dispose();
      light.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}

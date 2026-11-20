// Procedural 3D cup for the "Brewed for lingering" section.
// Everything (ceramic, latte art, steam, beans) is generated in code — no model files.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';

const BREWS = {
  cappuccino: { base: '#8a5530', edge: '#4e2c15', art: 'rosetta', foam: '#f6ead6', hot: true },
  vietnamese: { base: '#3b2213', edge: '#1c0e06', art: 'swirl', foam: '#e8c99a', hot: false, ice: true },
  cloud:      { base: '#efe2c8', edge: '#b88a4f', art: 'honey', foam: '#d79a35', hot: false, ice: true },
  matcha:     { base: '#8fb069', edge: '#4f6d33', art: 'heart', foam: '#f4f1e2', hot: true },
  chai:       { base: '#c28c58', edge: '#8a5a2f', art: 'saffron', foam: '#e9b65a', hot: true },
  chocolate:  { base: '#4a2414', edge: '#251006', art: 'cocoa', foam: '#7a4425', hot: true },
};

/* ---------- canvas textures ---------- */
function speckleTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#f1ebe0'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    const r = Math.random() * 1.6 + .3;
    g.fillStyle = `rgba(${70 + Math.random() * 50},${45 + Math.random() * 30},${30},${Math.random() * .55 + .2})`;
    g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, r, 0, Math.PI * 2); g.fill();
  }
  // glazed rim band at the top of the UV (lathe v=1 near rim)
  const grd = g.createLinearGradient(0, 0, 0, 40);
  grd.addColorStop(0, 'rgba(120,80,45,.55)'); grd.addColorStop(1, 'rgba(120,80,45,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 40);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function drinkTexture(key) {
  const b = BREWS[key];
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  const cx = S / 2, cy = S / 2, R = S / 2;
  const rg = g.createRadialGradient(cx, cy, R * .1, cx, cy, R);
  rg.addColorStop(0, b.base); rg.addColorStop(.75, b.base); rg.addColorStop(1, b.edge);
  g.fillStyle = rg; g.fillRect(0, 0, S, S);
  // micro texture
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * .05})`;
    g.fillRect(Math.random() * S, Math.random() * S, 2, 2);
  }
  g.fillStyle = b.foam; g.strokeStyle = b.foam;
  g.save(); g.translate(cx, cy);

  if (b.art === 'rosetta') {
    // stacked leaves + a pulled-through line
    g.globalAlpha = .96;
    for (let i = 0; i < 7; i++) {
      const y = 250 - i * 62, w = 250 - i * 26, h = 70 - i * 3;
      g.beginPath(); g.ellipse(0, y, w, h, 0, Math.PI, 0); g.ellipse(0, y, w * .82, h * .55, 0, 0, Math.PI, true); g.fill();
    }
    g.beginPath(); g.ellipse(0, -205, 70, 62, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = 10; g.beginPath(); g.moveTo(0, -260); g.lineTo(0, 330); g.stroke();
  } else if (b.art === 'heart') {
    g.globalAlpha = .95;
    for (let k = 0; k < 3; k++) {
      const s = 1 - k * .28;
      g.fillStyle = k % 2 ? b.base : b.foam;
      g.beginPath();
      g.moveTo(0, 170 * s);
      g.bezierCurveTo(-330 * s, -40 * s, -170 * s, -250 * s, 0, -120 * s);
      g.bezierCurveTo(170 * s, -250 * s, 330 * s, -40 * s, 0, 170 * s);
      g.fill();
    }
    g.fillStyle = b.foam; g.lineWidth = 8; g.beginPath(); g.moveTo(0, -260); g.lineTo(0, 200); g.stroke();
  } else if (b.art === 'swirl') {
    g.lineWidth = 26; g.globalAlpha = .55; g.lineCap = 'round';
    g.beginPath();
    for (let a = 0; a < Math.PI * 7; a += .05) { const r = 20 + a * 17; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.stroke();
  } else if (b.art === 'honey') {
    g.lineWidth = 14; g.globalAlpha = .9; g.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      g.beginPath();
      const y0 = -300 + k * 120;
      for (let x = -360; x <= 360; x += 10) g.lineTo(x, y0 + Math.sin(x / 40 + k) * 26);
      g.stroke();
    }
  } else if (b.art === 'saffron') {
    g.globalAlpha = .45; g.beginPath(); g.arc(0, 0, 330, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 300;
      g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(Math.random() * Math.PI);
      g.fillStyle = i % 3 ? '#c4361a' : '#e8811f'; g.fillRect(-18, -2.5, 36, 5); g.restore();
    }
    for (let i = 0; i < 220; i++) {
      g.fillStyle = 'rgba(80,45,20,.6)';
      g.beginPath(); g.arc((Math.random() - .5) * 600, (Math.random() - .5) * 600, Math.random() * 3 + 1, 0, 7); g.fill();
    }
  } else if (b.art === 'cocoa') {
    for (let i = 0; i < 4000; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 330;
      g.fillStyle = `rgba(${120 + Math.random() * 40},${60 + Math.random() * 20},30,.5)`;
      g.fillRect(Math.cos(a) * r, Math.sin(a) * r, 3, 3);
    }
    g.fillStyle = '#fbf3e6';
    [[-60, -40, 70], [70, 30, 60], [-10, 90, 55]].forEach(([x, y, s]) => {
      g.save(); g.translate(x, y); g.rotate(Math.random()); g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, 14); g.fill(); g.restore();
    });
  }
  g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  rg.addColorStop(0, 'rgba(0,0,0,.65)'); rg.addColorStop(.55, 'rgba(0,0,0,.25)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ---------- geometry helpers ---------- */
const CUP_H = 1.18, BASE_R = .5, RIM_R = .96, WALL = .055;
const outerR = (y) => BASE_R + (RIM_R - BASE_R) * Math.pow(Math.min(Math.max(y / CUP_H, 0), 1), .62);
const innerR = (y) => Math.max(outerR(y) - WALL, 0);

function cupGeometry() {
  const pts = [];
  pts.push(new THREE.Vector2(0, .1));
  for (let i = 0; i <= 24; i++) { const y = .1 + (CUP_H - .1) * (i / 24); pts.push(new THREE.Vector2(innerR(y), y)); }
  pts.push(new THREE.Vector2(RIM_R - WALL * .3, CUP_H + .025));
  pts.push(new THREE.Vector2(RIM_R + .005, CUP_H + .01));
  for (let i = 24; i >= 0; i--) { const y = .04 + (CUP_H - .04) * (i / 24); pts.push(new THREE.Vector2(outerR(y), y)); }
  pts.push(new THREE.Vector2(BASE_R - .04, 0));
  pts.push(new THREE.Vector2(0, 0));
  return new THREE.LatheGeometry(pts, 96);
}

function saucerGeometry() {
  const p = [[0, .05], [.62, .055], [.7, .07], [1.25, .14], [1.42, .2], [1.46, .215], [1.47, .195], [1.3, .1], [.75, .03], [.6, 0], [0, 0]];
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 96);
}

function beanGeometry() {
  const g = new THREE.SphereGeometry(.12, 28, 18);
  const pos = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    if (v.z > 0) v.z -= .045 * Math.exp(-(v.x * v.x) / .0009) * (v.z / .12);
    pos.setXYZ(i, v.x, v.y * 1.35, v.z * .72);
  }
  g.computeVertexNormals();
  return g;
}

/* ---------- steam shader ---------- */
const steamMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uOpacity: { value: .55 }, uSeed: { value: Math.random() * 10 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    varying vec2 vUv; uniform float uTime; uniform float uOpacity; uniform float uSeed;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){
      vec2 uv = vUv;
      float t = uTime*.35 + uSeed;
      float w = n(vec2(uv.y*2.2 - t, uSeed)) - .5;
      float x = uv.x - .5 - w*.55*uv.y;
      float body = smoothstep(.22, .0, abs(x)) ;
      float detail = n(vec2(uv.x*6., uv.y*4. - t*2.));
      float a = body * detail * smoothstep(0., .18, uv.y) * smoothstep(1., .35, uv.y);
      gl_FragColor = vec4(vec3(1., .96, .9), a * uOpacity);
    }`,
});

/* ========================================================== */
export function initCup(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .55;

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
  camera.position.set(0, 3.1, 6.4);
  camera.lookAt(0, .55, 0);

  // lights — warm key like their brass pendants, cool-green rim like the facade
  const key = new THREE.DirectionalLight(0xffd6a0, 2.6); key.position.set(3, 5, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fd3b0, 1.2); rim.position.set(-4, 2, -3); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xfff1e0, .25));

  const world = new THREE.Group(); scene.add(world);
  const spin = new THREE.Group(); world.add(spin);

  const ceramicMap = speckleTexture();
  const ceramic = new THREE.MeshPhysicalMaterial({
    map: ceramicMap, color: 0xffffff, roughness: .32, metalness: 0, clearcoat: .8, clearcoatRoughness: .18, side: THREE.DoubleSide,
  });
  const cup = new THREE.Mesh(cupGeometry(), ceramic); spin.add(cup);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(.3, .065, 20, 64, Math.PI * 1.25), ceramic);
  handle.rotation.z = -Math.PI * .625;
  handle.position.set(outerR(.62) + .18, .64, 0);
  handle.scale.set(1, 1.08, 1);
  spin.add(handle);

  const saucerMat = new THREE.MeshPhysicalMaterial({ color: 0x2f5a47, roughness: .28, clearcoat: 1, clearcoatRoughness: .12, side: THREE.DoubleSide });
  const saucer = new THREE.Mesh(saucerGeometry(), saucerMat); saucer.position.y = -.06; spin.add(saucer);

  // brass spoon on the saucer
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a25b, metalness: 1, roughness: .25 });
  const spoon = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CapsuleGeometry(.022, .62, 6, 12), brass); stem.rotation.z = Math.PI / 2; stem.position.x = .12; stem.scale.z = .55; spoon.add(stem);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(.1, 28, 18), brass);
  bowl.scale.set(1.45, .28, 1); bowl.position.x = -.33; spoon.add(bowl);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), brass); knob.position.x = .47; spoon.add(knob);
  spoon.position.set(.05, .1, 1.12); spoon.rotation.set(0, .08, .04);
  spin.add(spoon);

  // liquid surface
  const surfaceMat = new THREE.MeshPhysicalMaterial({ roughness: .35, clearcoat: .6, clearcoatRoughness: .2 });
  const surface = new THREE.Mesh(new THREE.CircleGeometry(1, 96), surfaceMat);
  surface.rotation.x = -Math.PI / 2;
  spin.add(surface);
  const textures = {};
  const level = { y: .98 };
  const placeSurface = () => { surface.position.y = level.y; const r = innerR(level.y) * .995; surface.scale.set(r, r, 1); };

  // ice cubes
  const iceMat = new THREE.MeshPhysicalMaterial({ color: 0xeaf6f8, roughness: .08, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: .62, depthWrite: false, emissive: 0x9fc4cc, emissiveIntensity: .15 });
  const ice = new THREE.Group();
  [[-.22, .1, .3], [.25, -.15, 1.1], [-.02, .32, 2.2]].forEach(([x, z, r]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.26, .22, .26, 2, 2, 2), iceMat);
    m.position.set(x, 0, z); m.rotation.set(r * .4, r, r * .3); ice.add(m);
  });
  spin.add(ice);

  // pour stream
  const streamMat = new THREE.MeshPhysicalMaterial({ roughness: .2, clearcoat: 1 });
  const streamGeo = new THREE.CylinderGeometry(.045, .055, 1, 20, 1, true); streamGeo.translate(0, -.5, 0);
  const stream = new THREE.Mesh(streamGeo, streamMat); stream.position.set(0, 3.4, 0); stream.scale.y = 0; stream.visible = false;
  world.add(stream);

  // steam — billboards above the cup
  const steam = new THREE.Group(); scene.add(steam);
  const steamPlanes = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 2.2), steamMat());
    m.position.set((i - 1) * .22, 0, (i - 1) * .05);
    steam.add(m); return m;
  });

  // contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.07; world.add(shadow);

  // orbiting beans
  const beanGeo = beanGeometry();
  const beanMat = new THREE.MeshPhysicalMaterial({ color: 0x3a2112, roughness: .4, clearcoat: .7, clearcoatRoughness: .3 });
  const beans = Array.from({ length: 14 }, (_, i) => {
    const m = new THREE.Mesh(beanGeo, beanMat);
    m.userData = { a: (i / 14) * Math.PI * 2, r: 2 + Math.random() * .9, y: .2 + Math.random() * 2.2, s: .15 + Math.random() * .25, spin: new THREE.Vector3(Math.random(), Math.random(), Math.random()) };
    m.scale.setScalar(.8 + Math.random() * .6);
    world.add(m); return m;
  });

  /* ---------- brew switching ---------- */
  let current = null;
  const steamState = { o: .55 };
  function applyBrew(name) {
    const b = BREWS[name];
    if (!textures[name]) textures[name] = drinkTexture(name);
    surfaceMat.map = textures[name]; surfaceMat.needsUpdate = true;
    ice.visible = !!b.ice;
    streamMat.color.set(b.base);
  }
  function setBrew(name, animate = true) {
    if (name === current || !BREWS[name]) return;
    current = name;
    const b = BREWS[name];
    if (!animate) { applyBrew(name); level.y = .98; placeSurface(); steamState.o = b.hot ? .55 : 0; return; }
    gsap.killTweensOf([level, stream.scale, stream.position, steamState]);
    const tl = gsap.timeline();
    tl.to(steamState, { o: 0, duration: .3 })
      .to(level, { y: .22, duration: .45, ease: 'power2.in', onUpdate: placeSurface })
      .add(() => { applyBrew(name); stream.visible = true; stream.position.y = 3.4; stream.scale.y = 0; })
      .to(stream.scale, { y: 3.4 - .25, duration: .28, ease: 'power1.in' })
      .to(level, { y: .98, duration: 1.1, ease: 'power2.out', onUpdate: placeSurface }, '<.1')
      .to(stream.scale, { y: 0, duration: .35, ease: 'power1.in' }, '-=.35')
      .to(stream.position, { y: .98, duration: .35, ease: 'power1.in' }, '<')
      .add(() => { stream.visible = false; })
      .to(steamState, { o: b.hot ? .55 : 0, duration: .8 });
    gsap.fromTo(spin.rotation, { y: spin.rotation.y }, { y: spin.rotation.y + Math.PI * .5, duration: 1.6, ease: 'power3.inOut' });
  }
  setBrew('cappuccino', false);

  /* ---------- interaction ---------- */
  let dragging = false, lastX = 0, vel = 0, userRot = 0, scrollRot = 0;
  const tilt = { x: 0, y: 0 }, tiltT = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    tiltT.x = ((e.clientY - r.top) / r.height - .5) * .25;
    tiltT.y = ((e.clientX - r.left) / r.width - .5) * .3;
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX; vel = dx * .006; userRot += vel;
  });
  const end = () => { dragging = false; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { tiltT.x = tiltT.y = 0; });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < .9 ? 44 : 30;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();

  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);

  if (import.meta.env.DEV) window.__cup = { renderer, scene, camera, get visible() { return visible; } };
  const timer = new THREE.Timer();
  function tick(now) {
    requestAnimationFrame(tick);
    timer.update(now);
    if (!visible) return;
    const t = timer.getElapsed();
    if (!dragging) { vel *= .94; userRot += vel + .0016; }
    tilt.x += (tiltT.x - tilt.x) * .06; tilt.y += (tiltT.y - tilt.y) * .06;
    spin.rotation.y += ((userRot + scrollRot) - spin.rotation.y) * .08;
    world.rotation.x = tilt.x * .6; world.rotation.z = -tilt.y * .2;
    world.position.y = Math.sin(t * .8) * .04;
    surface.rotation.z = t * .05;
    ice.children.forEach((m, i) => { m.position.y = level.y + .05 + Math.sin(t * 1.4 + i) * .02; m.rotation.y += .002; });
    beans.forEach((m) => {
      const d = m.userData; const a = d.a + t * d.s * .5;
      m.position.set(Math.cos(a) * d.r, d.y + Math.sin(t * d.s * 2 + d.a) * .18, Math.sin(a) * d.r * .7 - .3);
      m.rotation.x += d.spin.x * .01; m.rotation.y += d.spin.y * .012;
    });
    steam.quaternion.copy(camera.quaternion);
    steam.position.y = 2.15 + world.position.y;
    steamPlanes.forEach((p) => { p.material.uniforms.uTime.value = t; p.material.uniforms.uOpacity.value = steamState.o; });
    renderer.render(scene, camera);
  }
  tick();

  return {
    setBrew,
    setScroll(p) { scrollRot = p * Math.PI * 1.4; },
  };
}

// Real 3D objects built from the flat renders in assets/3d: the artwork is projected onto
// solid, layered geometry, so faces stay pixel-exact while the object spins.
// app.js writes window.S (scroll state). If WebGL or the CDN fails, the CSS versions stay.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const S = window.S;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = THREE.MathUtils.clamp;
const ease = (v, a, b) => THREE.MathUtils.smoothstep(v, a, b);
const U = 300;          // image pixels per world unit
const RED = 0xd90f14, SILVER = 0xaaa59f, DARK = 0x0d0d0d;

const look = { x: 0, y: 0 };
addEventListener('pointermove', e => {
  if (still || e.pointerType === 'touch') return;
  look.x = e.clientX / innerWidth - .5; look.y = e.clientY / innerHeight - .5;
});

/* ---------- projection: image pixels <-> front-face coordinates ---------- */
function solve(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = 0; r < n; r++) if (r !== i) {
      const f = A[r][i] / A[i][i];
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      b[r] -= f * b[i];
    }
  }
  return b.map((v, i) => v / A[i][i]);
}
// homography taking four source points to four destination points
function homography(src, dst) {
  const A = [], b = [];
  src.forEach(([x, y], i) => {
    const [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  });
  const h = solve(A, b);
  return new THREE.Matrix3().set(h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1);
}

function skin(file, corners, width, height) {
  const face = [[-width / 2, height / 2], [width / 2, height / 2], [width / 2, -height / 2], [-width / 2, -height / 2]];
  const tex = new THREE.TextureLoader().load(`assets/3d/${file}.jpg`);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const toImage = homography(face, corners), toFace = homography(corners, face);
  const point = ([x, y]) => { const p = new THREE.Vector3(x, y, 1).applyMatrix3(toFace); return new THREE.Vector2(p.x / p.z, p.y / p.z); };
  return { tex, toImage, point };
}

const front = (sk, offset, side, shine) => new THREE.ShaderMaterial({
  uniforms: { map: { value: sk.tex }, uH: { value: sk.toImage }, uOffset: { value: offset }, uSide: { value: new THREE.Color(side) }, uShine: shine },
  vertexShader: `
    uniform vec2 uOffset; varying vec2 vXY; varying float vNz; varying vec3 vW;
    void main() {
      vXY = position.xy + uOffset; vNz = normal.z;
      vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `
    uniform sampler2D map; uniform mat3 uH; uniform vec3 uSide; uniform float uShine;
    varying vec2 vXY; varying float vNz; varying vec3 vW;
    void main() {
      vec3 p = uH * vec3(vXY, 1.);
      vec3 c = texture2D(map, vec2(p.x / p.z, 1254. - p.y / p.z) / 1254.).rgb;
      if (vNz < -.5) c = uSide * .75;                       // back cap: plain paint
      float band = exp(-pow((vW.x + vW.y * .6 - uShine) * 1.6, 2.));
      c += band * .14;                                      // travelling highlight
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`
});

const paint = c => new THREE.MeshStandardMaterial({ color: c, roughness: .32, metalness: c === SILVER ? .55 : .15 });

function rounded(points, radius) {
  const s = new THREE.Shape();
  points.forEach((p, i) => {
    const prev = points[(i + points.length - 1) % points.length], next = points[(i + 1) % points.length];
    const a = p.clone().lerp(prev, Math.min(.5, radius / p.distanceTo(prev)));
    const b = p.clone().lerp(next, Math.min(.5, radius / p.distanceTo(next)));
    i ? s.lineTo(a.x, a.y) : s.moveTo(a.x, a.y);
    s.quadraticCurveTo(p.x, p.y, b.x, b.y);
  });
  return s;
}
const rect = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
const ring = (cx, cy, r, n = 48) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * r, cy + Math.sin(i / n * Math.PI * 2) * r]);

/* A slab cut from the artwork: outline in image pixels, from depth z0 to z1.
   `lift` is how far it floats out before the object assembles itself. */
function part(obj, outline, z0, z1, { side = SILVER, radius = 0, lift = 0, spin = false } = {}) {
  let pts = outline.map(obj.skin.point);
  const centre = new THREE.Vector2();
  if (spin) { pts.forEach(p => centre.add(p)); centre.divideScalar(pts.length); pts = pts.map(p => p.clone().sub(centre)); }
  const bevel = Math.min(.035, (z1 - z0) / 3);
  const geo = new THREE.ExtrudeGeometry(rounded(pts, radius / U), { depth: z1 - z0 - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 10 });
  const mesh = new THREE.Mesh(geo, [front(obj.skin, centre, side, obj.shine), paint(side)]);
  mesh.position.set(centre.x, centre.y, z0 + bevel);
  mesh.userData = { z: z0 + bevel, lift };
  obj.model.add(mesh); obj.parts.push(mesh);
  return mesh;
}

const canvasTexture = (w, h) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return [c.getContext('2d'), t];
};
// a live screen laid over a quad of the artwork
function screen(obj, quad, z, w, h) {
  const [g, tex] = canvasTexture(w, h);
  const [tl, tr, br, bl] = quad.map(obj.skin.point);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([tl.x, tl.y, 0, tr.x, tr.y, 0, br.x, br.y, 0, bl.x, bl.y, 0], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
  geo.setIndex([0, 3, 1, 3, 2, 1]);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  mesh.position.z = z; mesh.userData = { z, lift: 1.4 };
  obj.model.add(mesh); obj.parts.push(mesh);
  return { g, tex, mesh, w, h };
}

/* ---------- embers drifting behind every object ---------- */
function embers(scene) {
  const n = 160, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 1.8;
    pos.set([Math.cos(a) * r, (Math.random() - .5) * 4.4, Math.sin(a) * r * .5 - 1.2], i * 3);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xff3a30, size: .035, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(points);
  return points;
}

const views = [];
function view(host, fit, build) {
  if (!host) return;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.domElement.className = 'gl';
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .7;
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff2a20, 1.4); rim.position.set(5, -1, -1); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 100);
  const model = new THREE.Group(); scene.add(model);
  const obj = { host, model, renderer, parts: [], shine: { value: -9 }, taps: [] };
  const update = build(obj);
  const dust = embers(scene);
  host.append(renderer.domElement);
  host.classList.add('is3d');

  new ResizeObserver(() => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = fit / 2 / Math.tan(THREE.MathUtils.degToRad(14)) / Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
  }).observe(host);

  // drag to spin, let go and it swings back to face you; a click without drag presses what is under it
  let spin = 0, speed = 0, tilt = 0, drag = null, seen = 0;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; speed = 0; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => {
    if (!drag) {                                   // pointer finger over anything marked as a link (the TV's red button)
      if (e.pointerType !== 'touch' && obj.taps.some(m => m.userData.cursor)) {
        const r = el.getBoundingClientRect();
        ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
        el.style.cursor = ray.intersectObjects(obj.taps, false)[0]?.object.userData.cursor ? 'pointer' : '';
      }
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
    speed = dx * .011; spin += speed; tilt = clamp(tilt + dy * .006, -.7, .7);
  });
  const ray = new THREE.Raycaster();
  el.addEventListener('pointerup', e => {
    if (drag && drag.moved < 6) {
      const r = el.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
      ray.intersectObjects(obj.taps, false)[0]?.object.userData.tap();
    }
    drag = null;
  });
  el.addEventListener('pointercancel', () => drag = null);

  const v = { host, renderer, scene, camera, visible: false, update(t, dt) {
    if (v.visible) seen += dt;
    const intro = still ? 1 : ease(seen, 0, 1.6);
    if (!drag) {
      spin += speed; speed *= .95;
      if (Math.abs(speed) < .012) { const home = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; spin += (home - spin) * .06; }
      tilt *= .93;
    }
    update(t, intro);
    // parts fly together as the object spins in, and pull apart while you spin it
    const apart = (1 - intro) * 2.2 + (drag && drag.moved > 6 ? .28 : 0);
    for (const m of obj.parts) m.position.z += (m.userData.z + m.userData.lift * apart - m.position.z) * .18;
    model.rotation.y += spin - (1 - intro) * Math.PI * 2;
    model.rotation.x += tilt;
    model.position.y = still ? 0 : Math.sin(t * 1.3) * .045;
    obj.shine.value = still ? -9 : ((t * .45) % 1) * 14 - 7;
    dust.rotation.y = t * .12;
  } };
  new IntersectionObserver(([e]) => { v.visible = e.isIntersecting; if (!e.isIntersecting) seen = 0; }).observe(host);
  views.push(v);
}

/* ---------- TV ---------- */
function tv(obj) {
  obj.skin = skin('tv', [[283, 208], [928, 186], [926, 1008], [252, 978]], 2.55, 3);
  const body = [[303, 207], [920, 185], [938, 215], [930, 990], [905, 1006], [290, 984], [253, 955], [251, 870], [272, 235]];
  part(obj, body, .1, .62, { side: SILVER, radius: 34 });
  part(obj, body, -1.05, .1, { side: RED, radius: 70 });
  part(obj, [[292, 262], [857, 250], [857, 740], [291, 718]], .58, .72, { side: RED, radius: 46, lift: .45 });
  const scr = screen(obj, [[326, 292], [830, 276], [828, 716], [326, 704]], .735, 640, 560);
  part(obj, [[373, 790], [706, 798], [706, 880], [373, 868]], .58, .7, { side: SILVER, radius: 8, lift: .8 });
  // the red button is real: press it and the page glides to the passes section
  const redBtn = part(obj, rect(769, 804, 829, 868), .58, .8, { side: RED, radius: 8, lift: 1.1 });
  redBtn.userData.tap = () => {
    redBtn.position.z -= .09;
    document.querySelector('a[href="#passes"]')?.click();
  };
  redBtn.userData.cursor = true;
  obj.taps.push(redBtn);
  const MONO = 'ui-monospace,Consolas,monospace', SIZE = { '-': 22, '!': 34, '#': 58 };
  let drawn = -1;
  return t => {
    const n = Math.round(S.message.length * S.type), blink = Math.floor(t * 2) % 2, bob = S.cta ? Math.floor(t * 6) % 6 : 0;
    const key = `${S.head}|${n}|${blink}|${bob}`;
    if (key !== drawn) {
      drawn = key;
      const g = scr.g;
      g.clearRect(0, 0, 640, 560);
      g.save(); g.beginPath(); g.roundRect(4, 4, 632, 552, 90); g.clip();
      const glow = g.createRadialGradient(320, 250, 40, 320, 280, 430);
      glow.addColorStop(0, '#1c0806'); glow.addColorStop(1, '#030101');
      g.fillStyle = glow; g.fillRect(0, 0, 640, 560);
      g.shadowColor = '#ff2a1a'; g.shadowBlur = 14; g.fillStyle = '#ff5a48';
      g.font = `20px ${MONO}`; g.fillText(S.head || "ATHARVA'40 / PRO SHOW", 64, 92);
      // typed text: each line carries its own size (- small, ! medium, # big)
      let y = 140, left = n;
      for (const raw of S.message.split('\n')) {
        const mark = SIZE[raw[0]] ? raw[0] : '-', size = SIZE[mark], text = SIZE[raw[0]] ? raw.slice(1) : raw;
        y += mark === '#' ? size + 14 : mark === '!' ? size + 18 : size + 20;
        const take = Math.max(0, Math.min(text.length, left - 1));
        left -= raw.length + 1;
        g.font = `${mark === '#' ? 700 : 400} ${size}px ${MONO}`;
        g.globalAlpha = mark === '-' ? .7 : 1;
        g.fillText(text.slice(0, take) + (blink && left <= 0 && take > 0 && take < text.length ? '█' : ''), 64, y);
        g.globalAlpha = 1;
        if (left <= 0 && take < text.length) break;
      }
      if (S.cta && S.type > .9) {                 // arrow bobbing towards the red button below the screen
        const o = [0, 5, 10, 14, 10, 5][bob];
        g.beginPath(); g.moveTo(592, 400 + o); g.lineTo(592, 470 + o); g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#ff5a48'; g.stroke();
        g.beginPath(); g.moveTo(566, 446 + o); g.lineTo(592, 480 + o); g.lineTo(618, 446 + o); g.stroke();
      } else if (!S.cta) g.fillRect(64, 500, 500 * S.type, 3);
      g.shadowBlur = 0; g.fillStyle = '#00000055';
      for (let y2 = 0; y2 < 560; y2 += 6) g.fillRect(0, y2, 640, 2);
      g.restore();
      scr.tex.needsUpdate = true;
    }
    obj.model.rotation.set(.04 + look.y * .35, .12 + look.x * .9 + Math.sin(t * .6) * .1, 0);
  };
}

/* ---------- cassette player ---------- */
function player(obj) {
  obj.skin = skin('cassette', [[0, 0], [1254, 0], [1254, 1254], [0, 1254]], 1254 / U, 1254 / U);
  // the flat artwork becomes a canvas: the "AUTO-REVERSE" label is painted out and the song name is written there
  const cv = document.createElement('canvas'); cv.width = cv.height = 1254;
  const cg = cv.getContext('2d'), base = document.createElement('canvas'); base.width = base.height = 1254;
  const labelTex = new THREE.CanvasTexture(cv); labelTex.colorSpace = THREE.SRGBColorSpace; labelTex.anisotropy = 8;
  obj.skin.tex = labelTex;
  let ready = false, shownKey = '';
  const art = new Image();
  art.onload = () => {
    const bg = base.getContext('2d'); bg.drawImage(art, 0, 0);
    const pw = 340, ph = 150, patch = document.createElement('canvas'); patch.width = pw; patch.height = ph;
    const pg = patch.getContext('2d');
    pg.drawImage(art, 130, 855, pw, ph, 0, 0, pw, ph);                 // clean brushed metal from the left of the label
    pg.globalCompositeOperation = 'destination-in'; pg.filter = 'blur(7px)'; pg.fillStyle = '#fff'; pg.fillRect(14, 14, pw - 28, ph - 28);
    bg.drawImage(patch, 450, 855);
    ready = true;
  };
  art.src = 'assets/3d/cassette.jpg';
  const paintLabel = () => {
    cg.drawImage(base, 0, 0);
    cg.textAlign = 'center'; cg.textBaseline = 'middle';
    const state = S.playing ? 'NOW PLAYING' : 'PAUSED';
    cg.font = '600 21px "Inter Tight",Arial,sans-serif'; cg.letterSpacing = '6px'; cg.fillStyle = '#d11b1b';
    cg.fillText(state, 622, 905);
    const title = String(S.title || '').toUpperCase();
    let size = 40;
    cg.letterSpacing = '3px'; cg.fillStyle = '#383838';
    do { cg.font = `600 ${size}px "Inter Tight",Arial,sans-serif`; size -= 2; } while (cg.measureText(title).width > 340 && size > 16);
    cg.fillText(title, 622, 960);
    labelTex.needsUpdate = true;
  };
  part(obj, rect(81, 252, 1172, 1046), -.42, .3, { side: SILVER, radius: 34 });
  part(obj, rect(155, 357, 1097, 835), .28, .42, { side: RED, radius: 48, lift: .4 });
  part(obj, rect(245, 392, 1012, 800), .4, .48, { side: RED, radius: 20, lift: .8 });
  const reels = [439, 812].map(x => part(obj, ring(x, 608, 76), .46, .56, { side: SILVER, lift: 1.3, spin: true }));
  part(obj, rect(540, 565, 714, 658), .46, .52, { side: DARK, radius: 6, lift: 1 });
  part(obj, ring(848, 948, 19), .3, .38, { side: RED, lift: 1 });
  const keys = [[294, 428, '-1'], [444, 577, '0'], [595, 738, 'p'], [753, 900, '1']].map(([a, b, k]) => {
    const key = part(obj, rect(a, k === 'p' ? 174 : 180, b, 262), -.2, .22, { side: k === 'p' ? RED : SILVER, radius: 8, lift: .9 });
    key.userData.tap = () => document.querySelector(`[data-k="${k}"]`).click();
    obj.taps.push(key);
    return key;
  });
  // glass door with a red frame, hinged along its lower edge
  const at = (x, y) => obj.skin.point([x, y]);
  const lo = at(626, 835), hi = at(626, 357), w = at(1097, 0).x - at(155, 0).x, h = hi.y - lo.y;
  const hinge = new THREE.Group(); hinge.position.set(lo.x, lo.y, .66); obj.model.add(hinge);
  const slab = (sw, sh, x, y, m) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, .06), m); mesh.position.set(x, y, 0); hinge.add(mesh); };
  slab(w, h, 0, h / 2, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, transparent: true, opacity: .09, clearcoat: 1, depthWrite: false }));
  const red = paint(RED);
  slab(w, .07, 0, h, red); slab(w, .07, 0, 0, red); slab(.07, h, -w / 2, h / 2, red); slab(.07, h, w / 2, h / 2, red);
  return t => {
    const lk = `${ready}|${S.title}|${S.playing}`;
    if (ready && lk !== shownKey) { shownKey = lk; paintLabel(); }
    reels.forEach((r, i) => r.rotation.z = -THREE.MathUtils.degToRad(S.reel) * (i ? .94 : 1));
    hinge.rotation.x = S.lid * THREE.MathUtils.degToRad(76);
    hinge.visible = S.lid > .02;
    keys[2].userData.y = S.playing ? -.06 : 0; keys[1].userData.y = S.playing ? 0 : -.06;
    keys.forEach(k => k.position.y += ((k.userData.y || 0) - k.position.y) * .3);
    obj.model.rotation.set(.1 + look.y * .4, -.24 + look.x * .9 + Math.sin(t * .5) * .09, 0);
  };
}

/* ---------- instant camera ---------- */
function instant(obj) {
  obj.skin = skin('camera', [[0, 0], [1254, 0], [1254, 1254], [0, 1254]], 1254 / U, 1254 / U);
  const rig = new THREE.Group(); rig.position.y = .85; obj.model.add(rig);
  const whole = obj.model; obj.model = rig;
  part(obj, [[184, 189], [1072, 189], [1073, 768], [182, 768]], -.55, .3, { side: RED, radius: 28 });
  part(obj, [[182, 764], [1073, 764], [1108, 852], [147, 852]], -.55, .55, { side: RED, radius: 8 });
  part(obj, rect(147, 850, 1109, 1090), -.55, .86, { side: RED, radius: 20 });
  part(obj, rect(230, 243, 791, 396), .28, .42, { side: DARK, radius: 14, lift: .7 });
  part(obj, rect(835, 242, 1011, 396), .28, .5, { side: DARK, radius: 14, lift: .9 });
  part(obj, ring(624, 592, 181), .28, .56, { side: RED, lift: .5 });
  part(obj, ring(624, 594, 150), .5, .76, { side: DARK, lift: .95 });
  part(obj, ring(624, 596, 112), .7, .9, { side: DARK, lift: 1.35 });
  part(obj, ring(624, 598, 72), .84, 1.02, { side: DARK, lift: 1.75 });
  part(obj, ring(320, 644, 72), .28, .38, { side: SILVER, lift: .6 });
  const button = part(obj, ring(318, 643, 50), .34, .52, { side: RED, lift: 1 });
  obj.model = whole;

  // flash: a white burst over the bulb window when the shutter fires
  const flashAt = obj.skin.point([400, 318]);
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => {
    const [g, tex] = canvasTexture(128, 128), r = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    r.addColorStop(0, '#fff'); r.addColorStop(.25, '#ffe9c0cc'); r.addColorStop(1, '#0000');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return tex;
  })(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, opacity: 0 }));
  flare.position.set(flashAt.x, flashAt.y, .7); rig.add(flare);

  const [g, tex] = canvasTexture(600, 724);
  const draw = logo => {
    g.fillStyle = '#f5f1ea'; g.fillRect(0, 0, 600, 724);
    g.fillStyle = '#000'; g.fillRect(32, 32, 536, 536);
    if (logo) g.drawImage(logo, 230, 330, 1520, 1520, 32, 32, 536, 536);
    g.fillStyle = '#111'; g.textAlign = 'center'; g.font = '600 38px "Inter Tight",Arial';
    g.fillText('Roots, reimagined.', 300, 635);
    g.font = '28px "Inter Tight",Arial'; g.fillText('January 2027', 300, 683);
    tex.needsUpdate = true;
  };
  draw();
  const logo = new Image(); logo.onload = () => draw(logo); logo.src = 'assets/logo.png';
  const print = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
  rig.add(print);
  const W = 2.2, H = 2.65, slot = obj.skin.point([627, 965]).y;
  let burst = 0, replay = 1, before = 0;
  button.userData.tap = () => { burst = 1; replay = 0; };
  obj.taps.push(button);
  return t => {
    if (before < .02 && S.print >= .02) burst = 1;
    before = S.print;
    replay = Math.min(1, replay + .008);
    const p = S.print * replay;
    const out = Math.max(.001, ease(p, 0, .8)), fly = 0;
    // the sheet feeds out of the slot bottom edge first, then lifts toward the viewer
    tex.repeat.set(1, out);
    print.scale.set(W * (1 + fly * .1), H * out * (1 + fly * .1), 1);
    print.position.set(0, slot - H * out / 2 + fly * .75, .9 + fly * .9);
    print.rotation.z = fly * -.08;
    burst *= .93; flare.material.opacity = burst; flare.scale.setScalar(.5 + burst * 3.4);
    obj.model.rotation.set(.04 + look.y * .3, (-.26 + Math.sin(t * .5) * .1) * (1 - fly * .7) + look.x * .85, 0);
  };
}

/* ---------- the crown on the poster ---------- */
function crown(obj) {
  const silver = paint(SILVER), red = paint(RED);
  const add = (geo, m, y = 0) => { const mesh = new THREE.Mesh(geo, m); mesh.position.y = y; obj.model.add(mesh); return mesh; };
  add(new THREE.CylinderGeometry(1, 1, .42, 64, 1, true), new THREE.MeshStandardMaterial({ color: SILVER, metalness: .7, roughness: .22, side: THREE.DoubleSide }), -.3);
  [-.51, -.09].forEach(y => { add(new THREE.TorusGeometry(1.01, .055, 12, 80), red, y).rotation.x = Math.PI / 2; });
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
    const spike = add(new THREE.ConeGeometry(.25, .8, 4), i % 2 ? red : silver, .3); spike.position.x = x; spike.position.z = z; spike.rotation.y = -a; spike.scale.x = .35;
    const pearl = add(new THREE.SphereGeometry(.09, 20, 14), silver, .74); pearl.position.x = x; pearl.position.z = z;
    const gem = add(new THREE.OctahedronGeometry(.12), i % 2 ? silver : red, -.3); gem.position.x = x * 1.05; gem.position.z = z * 1.05;
  }
  return t => obj.model.rotation.set(.22 + look.y * .3, t * Math.PI * 2 / 2.5 * .4 + look.x, -.08);
}

/* ---------- handheld console with a playable snake ---------- */
function handheld(obj) {
  obj.skin = skin('console', [[283, 130], [930, 172], [922, 1156], [272, 1080]], 2.3, 3.35);
  const body = [[272, 135], [300, 112], [915, 152], [930, 180], [924, 1130], [905, 1156], [290, 1085], [271, 1062]];
  part(obj, body, -.24, .24, { side: SILVER, radius: 30 });
  part(obj, body, -.42, -.22, { side: RED, radius: 30 });
  part(obj, [[298, 142], [896, 164], [893, 662], [298, 611]], .2, .3, { side: RED, radius: 24, lift: .4 });
  const scr = screen(obj, [[318, 163], [875, 182], [873, 640], [319, 592]], .315, 560, 460);
  const COLS = 14, ROWS = 11, C = 40;
  let snake, food, dir, next, steered = 0, score = 0, best = 0;
  const place = () => { do food = [Math.random() * COLS | 0, Math.random() * ROWS | 0]; while (snake.some(s => s[0] === food[0] && s[1] === food[1])); };
  const reset = () => { snake = [[4, 5], [3, 5], [2, 5]]; dir = next = [1, 0]; score = 0; place(); };
  reset();
  const free = ([x, y]) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !snake.slice(0, -1).some(s => s[0] === x && s[1] === y);
  const step = () => {
    if (steered <= 0) {   // autopilot: head for the food without hitting anything
      const h = snake[0];
      next = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => free([h[0] + d[0], h[1] + d[1]]))
        .sort((a, b) => Math.hypot(h[0] + a[0] - food[0], h[1] + a[1] - food[1]) - Math.hypot(h[0] + b[0] - food[0], h[1] + b[1] - food[1]))[0] || dir;
    } else steered--;
    dir = next;
    const head = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
    if (!free(head)) return reset();
    snake.unshift(head);
    if (head[0] === food[0] && head[1] === food[1]) { best = Math.max(best, ++score); place(); } else snake.pop();
    const g = scr.g;
    g.fillStyle = '#080404'; g.fillRect(0, 0, 560, 460);
    g.fillStyle = '#ffffff0d';
    for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) g.fillRect(x * C + 18, y * C + 18, 4, 4);
    g.shadowColor = '#ff2a1a'; g.shadowBlur = 16;
    snake.forEach(([x, y], i) => { g.fillStyle = i ? '#e81919' : '#ff7a68'; g.fillRect(x * C + 3, y * C + 3, C - 6, C - 6); });
    g.fillStyle = '#fff'; g.font = '700 30px "Inter Tight",Arial'; g.textAlign = 'center';
    g.fillText('40', food[0] * C + 20, food[1] * C + 31);
    g.textAlign = 'left'; g.shadowBlur = 0; g.fillStyle = '#ff8a7a'; g.font = '18px ui-monospace,Consolas,monospace';
    g.fillText(`SCORE ${score}   BEST ${best}`, 14, 455);
    scr.tex.needsUpdate = true;
  };
  const turn = d => { if (d[0] !== -dir[0] || d[1] !== -dir[1]) next = d; steered = 60; };
  const button = (outline, dirn, opts) => {
    const m = part(obj, outline, .2, .4, { side: RED, ...opts });
    m.userData.tap = () => { turn(dirn); m.position.z -= .09; };
    obj.taps.push(m);
  };
  // d-pad: four arms, each a real key
  button(rect(377, 678, 441, 741), [0, -1], { radius: 8, lift: .9 });
  button(rect(379, 799, 442, 866), [0, 1], { radius: 8, lift: .9 });
  button(rect(322, 731, 380, 797), [-1, 0], { radius: 8, lift: .9 });
  button(rect(438, 744, 496, 810), [1, 0], { radius: 8, lift: .9 });
  button(rect(377, 737, 442, 803), [1, 0], { lift: .9 });
  button(ring(766, 746, 38), [0, -1], { lift: 1.2 });
  button(ring(692, 811, 37), [-1, 0], { lift: 1.2 });
  button(ring(838, 823, 38), [1, 0], { lift: 1.2 });
  button(ring(763, 885, 38), [0, 1], { lift: 1.2 });
  for (const [x, y] of [[486, 972], [668, 990]]) { button(ring(x, y, 38), [1, 0], { lift: 1.5 }); }
  let over = false;
  obj.host.addEventListener('pointerenter', () => over = true);
  obj.host.addEventListener('pointerleave', () => over = false);
  addEventListener('keydown', e => {
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (d && over) { e.preventDefault(); turn(d); }
  });
  let last = 0;
  return t => {
    if (t - last > .14 || !last) { last = t || .001; step(); }
    obj.model.rotation.set(.03 + look.y * .45, .16 + look.x * 1.1 + Math.sin(t * .55) * .14, -.02);
  };
}

/* ---------- hero: a flat row of banners seen through a large tilted oval lens ---------- */
function ribbon(host) {
  const hero = host.closest('.hero');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.domElement.className = 'ribbon';
  // colours pass straight through both passes, so the page grey is given as raw values
  renderer.setClearColor(new THREE.Color().setRGB(18 / 255, 18 / 255, 18 / 255, THREE.LinearSRGBColorSpace), 1);

  const row = new THREE.Scene();
  const rowCam = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
  const target = new THREE.WebGLRenderTarget(1, 1);
  const uniforms = {
    map: { value: target.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uPad: { value: new THREE.Vector2() },
    uCentre: { value: new THREE.Vector2(.5, .5) }, uAspect: { value: 1 }, uSize: { value: new THREE.Vector2(.565, 1) }
  };
  const lens = new THREE.Scene();
  const lensCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  lens.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform sampler2D map; uniform vec2 uRes, uPad, uCentre, uSize; uniform float uAspect;
      varying vec2 vUv;
      vec3 pick(vec2 uv) { return texture2D(map, (uv * uRes + uPad) / (uRes + 2. * uPad)).rgb; }
      void main() {
        vec3 flatColour = pick(vUv);
        vec2 off = vUv - uCentre;
        vec2 q = vec2(off.x * uAspect, off.y);
        const float TILT = 1.13446;                                   // 65 degrees
        vec2 p = mat2(cos(TILT), -sin(TILT), sin(TILT), cos(TILT)) * q;
        float nd = length(p / uSize);
        if (nd > 1.) { gl_FragColor = vec4(flatColour, 1.); return; }

        // towards the rim, pixels are dragged sideways around the oval
        vec2 radial = normalize(q + 1e-6), tangent = vec2(-radial.y, radial.x);
        float angle = atan(p.y, p.x);
        float rim = smoothstep(.578, 1., nd);
        float wave = sin(angle * 2.) * .55 + sin(angle) * .25;
        vec2 shift = tangent * wave * rim * min((uSize.x + uSize.y) * .5, .7825) * .6;
        shift.x /= uAspect;
        vec2 base = uCentre + off + shift;

        // colours split apart there, which gives the hazy rainbow that sharpens inwards
        vec2 spread = off * .044 * smoothstep(.55, 1., nd);
        vec3 sum = vec3(0.), weight = vec3(0.);
        for (int i = 0; i < 16; i++) {
          float t = float(i) / 15.;
          vec3 d = vec3(t, t - .5, t - 1.) / .38;
          vec3 w = exp(-d * d);
          sum += pick(base + spread * (t - .5)) * w; weight += w;
        }
        vec3 bent = sum / weight * mix(.91, 1., smoothstep(0., .38, nd));
        gl_FragColor = vec4(mix(flatColour, bent, smoothstep(1., .93, nd)), 1.);
      }`
  })));

  const loader = new THREE.TextureLoader();
  const geo = new THREE.PlaneGeometry(1, 1);
  const RATIO = 370 / 244;
  const cards = S.events.map(([slug]) => {
    const map = loader.load(`assets/${slug}.jpg`, tex => {          // cover-crop into the card shape
      const k = RATIO / (tex.image.width / tex.image.height);
      tex.repeat.set(Math.min(1, k), Math.min(1, 1 / k));
      tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) / 2);
    });
    map.anisotropy = 4;
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, toneMapped: false }));
    row.add(mesh); return mesh;
  });

  hero.prepend(renderer.domElement);
  host.classList.add('is3d');
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.className = 'strip-pause'; toggle.textContent = 'II'; toggle.setAttribute('aria-label', 'Pause the banner row');
  host.append(toggle);

  let w = 1, h = 1, cardH = 200, mid = 300, offset = 0, velocity = 0, dragging = false, lastX = 0, paused = still, age = 0;
  const size = () => {
    w = hero.clientWidth; h = hero.clientHeight; cardH = host.offsetHeight;
    if (!w || !h) return;
    mid = host.offsetTop + cardH / 2;
    const dpr = Math.min(devicePixelRatio, 1.5), padX = Math.ceil(w * .44), padY = Math.ceil(h * .44);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    const k = Math.min(dpr, renderer.capabilities.maxTextureSize / (w + 2 * padX));
    target.setSize(Math.round((w + 2 * padX) * k), Math.round((h + 2 * padY) * k));
    rowCam.left = -padX; rowCam.right = w + padX; rowCam.bottom = -padY; rowCam.top = h + padY; rowCam.updateProjectionMatrix();
    // on tall screens the oval shrinks so its rim still crosses the left and right edges
    const grow = w < h ? w / h * .7 : Math.max(1, w / h / (1440 / 1028));
    uniforms.uRes.value.set(w, h); uniforms.uPad.value.set(padX, padY); uniforms.uAspect.value = w / h;
    uniforms.uSize.value.set(.565 * grow, grow); uniforms.uCentre.value.set(.5, 1 - mid / h);
  };
  const watch = new ResizeObserver(size); watch.observe(hero); watch.observe(host);

  toggle.addEventListener('pointerdown', e => e.stopPropagation());
  toggle.addEventListener('click', () => {
    paused = !paused; toggle.textContent = paused ? '▶' : 'II';
    toggle.setAttribute('aria-label', paused ? 'Play the banner row' : 'Pause the banner row');
  });
  if (paused) toggle.textContent = '▶';
  host.addEventListener('pointerdown', e => { dragging = true; velocity = 0; lastX = e.clientX; host.setPointerCapture(e.pointerId); });
  host.addEventListener('pointermove', e => { if (dragging) { velocity = e.clientX - lastX; offset += velocity; lastX = e.clientX; } });
  host.addEventListener('pointerup', () => dragging = false);
  host.addEventListener('pointercancel', () => dragging = false);

  const draw = { render() { renderer.setRenderTarget(target); renderer.render(row, rowCam); renderer.setRenderTarget(null); renderer.render(lens, lensCam); } };
  const v = { host: hero, renderer: draw, visible: true, update(t, dt) {
    const cardW = cardH * RATIO, gap = THREE.MathUtils.clamp(w * .0084, 8, 16), step = cardW + gap, total = step * cards.length;
    if (!dragging) { velocity *= .94; offset += velocity - (paused ? 0 : 24 * dt); }
    const loader = document.querySelector('.loader');
    if (!loader || loader.classList.contains('done')) age += dt;
    cards.forEach((mesh, i) => {
      const x = THREE.MathUtils.euclideanModulo(i * step + offset + w * .5, total) - (total - w) / 2;
      const rise = still ? 1 : 1 - Math.pow(1 - THREE.MathUtils.clamp((age - (i % 7) * .045) / .65, 0, 1), 3);
      mesh.position.set(x, h - mid - (1 - rise) * h * .7, 0);
      mesh.scale.set(cardW, cardH, 1);
    });
  } };
  new IntersectionObserver(([e]) => v.visible = e.isIntersecting).observe(hero);
  views.push(v);
}

/* ---------- six domain icons: one renderer, copied into a small canvas on each card ---------- */
function domains(hosts) {
  if (!hosts.length) return;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const silver = new THREE.MeshStandardMaterial({ color: 0xc4c0ba, roughness: .28, metalness: .65 });
  const red = new THREE.MeshStandardMaterial({ color: RED, roughness: .3, metalness: .2 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: .45, metalness: .3 });
  const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (r, h, seg = 48) => new THREE.CylinderGeometry(r, r, h, seg);
  const torus = (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 16, 72, arc);
  const lathe = pts => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48);
  const bevelled = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: .05, bevelSize: .04, bevelSegments: 3, curveSegments: 24 }).center();

  const builders = {
    // consulting and strategy: an arrow landing in the centre of a target
    target(root) {
      const face = group(root);
      [[1.15, silver], [.9, red], [.64, silver], [.39, red], [.15, silver]].forEach(([r, m], i) => add(face, cyl(r, .22 + i * .06), m).rotation.x = Math.PI / 2);
      const arrow = group(face);
      add(arrow, cyl(.045, 1.5, 16), dark, 0, 0, .95).rotation.x = Math.PI / 2;
      add(arrow, new THREE.ConeGeometry(.1, .26, 20), silver, 0, 0, .28).rotation.x = -Math.PI / 2;
      for (let i = 0; i < 3; i++) {
        const fin = group(arrow, 0, 0, 1.55); fin.rotation.z = i * Math.PI * 2 / 3;
        add(fin, new THREE.BoxGeometry(.025, .28, .36), red, 0, .15, 0);
      }
      face.rotation.y = -.45;
      return t => { const k = (t % 3.2) / 3.2; arrow.position.z = k < .18 ? (1 - k / .18) ** 2 * 2.2 : Math.sin(t * 40) * .012 * Math.max(0, .4 - k); };
    },
    // marketing: a megaphone sending out waves
    megaphone(root) {
      const horn = group(root, -.25, 0, 0); horn.rotation.z = -Math.PI / 2 + .22;
      add(horn, lathe([[.22, -.75], [.3, -.3], [.5, .2], [.86, .72]]), new THREE.MeshStandardMaterial({ color: RED, roughness: .3, metalness: .2, side: THREE.DoubleSide }));
      add(horn, torus(.86, .075), silver, 0, .72, 0).rotation.x = Math.PI / 2;
      add(horn, cyl(.25, .42), silver, 0, -.94, 0);
      add(horn, cyl(.12, .2), dark, 0, -1.24, 0);
      add(horn, cyl(.1, .65, 24), dark, -.48, -.55, 0).rotation.z = Math.PI / 2;
      const waves = [0, 1, 2].map(() => { const w = add(root, torus(.5, .045, Math.PI * .5), silver.clone()); w.material.transparent = true; w.rotation.z = -Math.PI * .25 + .22; return w; });
      return t => waves.forEach((w, i) => {
        const k = (t * .6 + i / 3) % 1;
        w.scale.setScalar(.6 + k * 1.3); w.position.set(.1 + k * .5, .1 + k * .12, 0); w.material.opacity = 1 - k;
      });
    },
    // finance: growing stacks of coins and a spinning rupee
    coins(root) {
      [[-.85, 3], [-.05, 6], [.75, 9]].forEach(([x, n], s) => {
        for (let i = 0; i < n; i++) {
          const y = -1 + i * .15;
          add(root, cyl(.36, .12), i === n - 1 ? red : silver, x, y, s * .08);
          add(root, torus(.36, .012), dark, x, y - .068, s * .08).rotation.x = Math.PI / 2;
        }
      });
      const [g, tex] = canvasTexture(256, 256);
      g.fillStyle = '#d90f14'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#fff'; g.font = '700 170px "Inter Tight",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('₹', 128, 138);
      const coin = group(root, -.6, .65, .2);
      add(coin, cyl(.55, .14), silver).rotation.x = Math.PI / 2;
      for (const side of [1, -1]) add(coin, new THREE.CircleGeometry(.45, 48), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, side * .075).rotation.y = side < 0 ? Math.PI : 0;
      return t => { coin.rotation.y = t * 1.6; coin.position.y = .65 + Math.sin(t * 2) * .08; };
    },
    // operations: two gears that mesh
    gears(root) {
      const gear = (teeth, r, m) => {
        const s = new THREE.Shape(), step = Math.PI * 2 / teeth;
        for (let i = 0; i < teeth; i++) {
          [[0, r - .11], [.14, r + .11], [.42, r + .11], [.56, r - .11], [.8, r - .11]].forEach(([f, rad], j) => {
            const a = (i + f) * step, x = Math.cos(a) * rad, y = Math.sin(a) * rad;
            i || j ? s.lineTo(x, y) : s.moveTo(x, y);
          });
        }
        const hole = new THREE.Path(); hole.absarc(0, 0, r * .28, 0, Math.PI * 2, true); s.holes.push(hole);
        const g = group(root);
        add(g, bevelled(s, .3), m);
        add(g, torus(r * .55, .05), dark, 0, 0, .2);
        return g;
      };
      const a = gear(14, .9, silver), b = gear(9, .58, red);
      a.position.set(-.38, -.2, 0); b.position.set(.82, .66, 0);
      return t => { a.rotation.z = t * .6; b.rotation.z = -t * .6 * 14 / 9 + .17; };
    },
    // human resources: a small team
    team(root) {
      const person = (x, z, s, m) => {
        const p = group(root, x, -.95, z); p.scale.setScalar(s);
        add(p, lathe([[0, 0], [.43, 0], [.45, .12], [.4, .55], [.3, .82], [.17, .95], [0, .98]]), m);
        add(p, new THREE.SphereGeometry(.3, 40, 28), m, 0, 1.33, 0);
        return p;
      };
      const team = [person(-.82, -.35, .85, silver), person(0, .3, 1.15, red), person(.82, -.35, .85, silver)];
      add(root, torus(1.4, .035), dark, 0, -1, 0).rotation.x = Math.PI / 2;
      return t => team.forEach((p, i) => p.position.y = -.95 + Math.max(0, Math.sin(t * 2.4 - i * .9)) * .14);
    },
    // analytics: rising bars under a magnifying glass
    analytics(root) {
      add(root, new THREE.BoxGeometry(2.3, .12, .7), dark, 0, -1.02, 0);
      const bars = [.6, .95, 1.35, 1.8].map((h, i) => ({ h, mesh: add(root, new THREE.BoxGeometry(.36, 1, .36), i === 3 ? red : silver, -.78 + i * .52, -1, 0) }));
      const glass = group(root, 0, .1, .75);
      add(glass, torus(.5, .09), red);
      add(glass, new THREE.CircleGeometry(.47, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .14, roughness: 0, clearcoat: 1 }));
      add(glass, cyl(.09, .72, 24), silver, .58, -.58, 0).rotation.z = Math.PI / 4;
      return t => {
        bars.forEach((b, i) => { const h = b.h * (.82 + .18 * Math.sin(t * 1.8 + i)); b.mesh.scale.y = h; b.mesh.position.y = -.96 + h / 2; });
        glass.position.set(Math.sin(t * .8) * .6, .15 + Math.cos(t * 1.1) * .25, .75);
      };
    }
  };

  const icons = hosts.map(host => {
    const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .75;
    const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-3, 4, 5); scene.add(key);
    const rim = new THREE.DirectionalLight(0xff2a20, 1.6); rim.position.set(5, -1, -2); scene.add(rim);
    const camera = new THREE.PerspectiveCamera(28, 1, .1, 50);
    const root = group(scene);
    const animate = builders[host.dataset.icon](root);
    const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
    const icon = { host, scene, camera, root, animate, canvas, ctx: canvas.getContext('2d'), visible: false, spin: 0, drag: null, hover: 0, over: false };
    canvas.addEventListener('pointerdown', e => { icon.drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (icon.drag !== null) { icon.spin += (e.clientX - icon.drag) * .012; icon.drag = e.clientX; } });
    canvas.addEventListener('pointerup', () => icon.drag = null);
    canvas.addEventListener('pointercancel', () => icon.drag = null);
    host.closest('.skill').addEventListener('pointerenter', () => icon.over = true);
    host.closest('.skill').addEventListener('pointerleave', () => icon.over = false);
    new IntersectionObserver(([e]) => icon.visible = e.isIntersecting).observe(host);
    return icon;
  });

  let w = 0, h = 0;
  const nothing = new THREE.Scene();
  views.push({ visible: true, scene: nothing, camera: icons[0].camera, renderer: { render() {} }, update(t) {
    const dpr = Math.min(devicePixelRatio, 1.6);
    for (const icon of icons) {
      if (!icon.visible) continue;
      const cw = Math.round(icon.host.clientWidth * dpr), ch = Math.round(icon.host.clientHeight * dpr);
      if (!cw || !ch) continue;
      if (cw !== w || ch !== h) { w = cw; h = ch; renderer.setSize(w, h, false); }
      if (icon.canvas.width !== cw || icon.canvas.height !== ch) { icon.canvas.width = cw; icon.canvas.height = ch; }
      icon.camera.aspect = cw / ch;
      icon.camera.position.set(0, 0, 3.3 / 2 / Math.tan(THREE.MathUtils.degToRad(14)) / Math.min(1, cw / ch / 1.1));
      icon.camera.updateProjectionMatrix();
      icon.hover += ((icon.over ? 1 : 0) - icon.hover) * .08;
      if (icon.drag === null) icon.spin += (Math.round(icon.spin / (Math.PI * 2)) * Math.PI * 2 - icon.spin) * .04;
      icon.root.rotation.set(.22 + look.y * .25, Math.sin(t * .6) * .4 + icon.spin + look.x * .6, 0);
      icon.root.scale.setScalar(1 + icon.hover * .12);
      icon.animate(still ? 2 : t * (1 + icon.hover * .6));
      renderer.render(icon.scene, icon.camera);
      icon.ctx.clearRect(0, 0, cw, ch);
      icon.ctx.drawImage(renderer.domElement, 0, 0);
    }
  } });
}

try {
  view(document.querySelector('.tv'), 3.9, tv);
  view(document.querySelector('.player-gl'), 3.5, player);
  view(document.querySelector('.camera-wrap'), 5.9, instant);
  view(document.querySelector('.console-gl'), 4.3, handheld);
  ribbon(document.querySelector('.strip'));
  domains([...document.querySelectorAll('.icon3d')]);
} catch (e) {
  console.warn('3D unavailable, keeping flat artwork', e);
}

const clock = new THREE.Clock();
(function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .05), t = still ? 0 : clock.elapsedTime;
  for (const v of views) if (v.visible) { v.update(t, dt); v.renderer.render(v.scene, v.camera); }
})();
window.ScrollTrigger?.refresh();

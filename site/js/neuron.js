/* Neuron lab: 3D neuron, integrate-and-fire membrane model, oscilloscope, ion channels */
{
const BL = window.BL, T = THREE;
const N = BL.neuron = {};
const PU = {
  uTime: BL.TIME, uPX: { value: new T.Vector3(-9, -9, -9) }, uPA: { value: new T.Vector3() },
  uNodeX: { value: new Array(7).fill(-9) }, uNodeG: { value: new Array(7).fill(0) },
  uDP: { value: new T.Vector4(-9, -9, -9, -9) }, uDPa: { value: new T.Vector4() }, uDPb: { value: new T.Vector4(-9, -9, -9, -9) },
  uSoma: { value: 0 }
};
const VS = `attribute float aDist; attribute float aBranch;
varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vDist; varying float vBr;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vec4 mv = viewMatrix * wp;
  vN = normalize(normalMatrix * normal); vV = -mv.xyz; vDist = aDist; vBr = aBranch; gl_Position = projectionMatrix * mv; }`;
const FS = `uniform vec3 uColor; uniform float uOpacity, uRim, uHi, uTime, uSoma, uTerm, uKind;
uniform vec3 uPX; uniform vec3 uPA; uniform float uNodeX[7]; uniform float uNodeG[7]; uniform vec4 uDP; uniform vec4 uDPa; uniform vec4 uDPb;
varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vDist; varying float vBr;
float gx(float c, float w){ float d = (vW.x - c) / w; return exp(-d * d); }
void main(){
  if (!gl_FrontFacing) discard;
  vec3 N = normalize(vN), V = normalize(vV);
  float lam = max(dot(N, normalize(vec3(0.3, 0.8, 0.5))), 0.0);
  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);
  vec3 col = uColor * (0.18 + 0.62 * lam + 0.2 * (0.5 + 0.5 * N.y)) + vec3(0.55, 0.95, 1.0) * fr * uRim;
  float g = uPA.x * gx(uPX.x, 0.24) + uPA.y * gx(uPX.y, 0.24) + uPA.z * gx(uPX.z, 0.24);
  if (uKind > 2.5) g *= 0.4;
  if (uKind > 1.5 && uKind < 2.5) { for (int i = 0; i < 7; i++) g += uNodeG[i] * gx(uNodeX[i], 0.1); }
  if (uKind < 0.5 || uKind > 3.5) g = 0.0;
  vec4 dd = (vec4(vDist) - uDP) / 0.16; vec4 m = exp(-dd * dd) * (1.0 - step(0.5, abs(vec4(vBr) - uDPb)));
  float ex = dot(m, max(uDPa, 0.0)), inh = dot(m, max(-uDPa, 0.0));
  col += vec3(1.0, 0.82, 0.55) * g * 1.6 + vec3(0.75, 1.0, 1.0) * ex * 1.4 + vec3(0.45, 0.55, 1.0) * inh * 1.6 + vec3(1.0, 0.68, 0.42) * uSoma * 0.9 + vec3(1.0, 0.85, 0.6) * uTerm;
  col = mix(col, vec3(1.0, 0.55, 0.4), uHi * 0.35 * (0.8 + 0.2 * sin(uTime * 4.0)));
  float a = uOpacity * (0.5 + 0.5 * fr) + (g + ex + inh + uTerm) * 0.45 + uHi * 0.2;
  gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
}`;
function mat(color, kind, op = 0.85, soma = false) {
  return new T.ShaderMaterial({
    uniforms: { ...PU, uSoma: soma ? PU.uSoma : { value: 0 }, uColor: { value: new T.Color(color) }, uOpacity: { value: op }, uRim: { value: 0.8 }, uHi: { value: 0 }, uTerm: { value: 0 }, uKind: { value: kind } },
    vertexShader: VS, fragmentShader: FS, transparent: true, side: T.DoubleSide, depthWrite: op > 0.6
  });
}
function prepN(g, br = -5) {
  const n = g.attributes.position.count;
  if (!g.attributes.aDist) g.setAttribute('aDist', new T.BufferAttribute(new Float32Array(n), 1));
  if (!g.attributes.aBranch) g.setAttribute('aBranch', new T.BufferAttribute(new Float32Array(n).fill(br), 1));
  return g;
}

let scene, camera, controls, meshes = [], axonCurve, nodeX = [], boutons = [], burst, labelsEl, tipEl;
const X0 = -1.6, XE = 2.6, SOMA = new T.Vector3(-2.2, 0, 0);
const ray = new T.Raycaster(), ndc = new T.Vector2(), tmp = new T.Vector3();
const sim = { t: 0, V: -70, spikeT: -1e9, drive: 0, myelin: true, speed: 4, hist: [], inputs: [], pulses: [], aps: [], count: 0, spikes: [], termT: -1e9, sel: null };
N.sim = sim;

function grow(start, dir, len, rad, depth, br, d0, out, rnd) {
  const pts = [start.clone()]; let p = start.clone(); const dd = dir.clone();
  for (let k = 1; k <= 3; k++) { dd.add(new T.Vector3((rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.5)).normalize(); p = p.clone().addScaledVector(dd, len / 3); pts.push(p); }
  const g = BL.tube(pts.map(v => [v.x, v.y, v.z]), { r: t => rad * (1 - 0.4 * t), seg: 14, rad: 8 });
  const aT = g.attributes.aT.array, aD = new Float32Array(aT.length);
  for (let i = 0; i < aT.length; i++) aD[i] = d0 + aT[i] * len;
  g.setAttribute('aDist', new T.BufferAttribute(aD, 1)); g.setAttribute('aBranch', new T.BufferAttribute(new Float32Array(aT.length).fill(br), 1));
  out.push(g);
  if (depth > 0) {
    const nb = depth > 1 ? 2 : (rnd() < 0.6 ? 2 : 1);
    for (let b = 0; b < nb; b++) {
      const nd = dd.clone().add(new T.Vector3((rnd() - 0.5) * 1.1, (rnd() - 0.5) * 1.1, (rnd() - 0.5) * 1.1)).normalize();
      if (nd.x > 0.3) nd.x = -nd.x * 0.5;
      grow(p, nd, len * 0.72, rad * 0.62, depth - 1, br, d0 + len, out, rnd);
    }
  }
}
function add(geo, m, id) { const mesh = new T.Mesh(prepN(geo), m); mesh.userData.id = id; scene.add(mesh); meshes.push(mesh); return mesh; }

N.init = () => {
  scene = new T.Scene(); N.scene = scene;
  camera = new T.PerspectiveCamera(36, 1, 0.05, 80); N.camera = camera;
  controls = new T.OrbitControls(camera, document.getElementById('gl')); N.controls = controls;
  controls.enableDamping = true; controls.minDistance = 2.5; controls.maxDistance = 36; controls.enabled = false;
  controls.addEventListener('start', () => { N.moved = true; });
  controls.target.set(0.7, 0.05, 0);
  scene.add(BL.backdrop('#0a3542', '#020a0d'));
  labelsEl = document.getElementById('labels'); tipEl = document.getElementById('tip');
  const rnd = BL.rng(42), dg = [];
  const dirs = [[-1, 0.15, 0], [-0.7, 0.7, 0.1], [-0.6, -0.75, 0.1], [-0.3, 0.4, 0.85], [-0.35, -0.3, -0.85], [-0.2, 0.9, -0.3]];
  dirs.forEach((d, i) => { const v = new T.Vector3(...d).normalize(); grow(SOMA.clone().addScaledVector(v, 0.34), v, 0.75, 0.075, 3, i, 0, dg, rnd); });
  add(BL.merge(dg), mat('#63dcea', 1, 0.8), 'dendrites');
  add(BL.blob([-2.2, 0, 0], [0.42, 0.4, 0.38], { level: 4, bump: 0.08, freq: 3, fn: (q, x) => { if (x > 0) q.x *= 1 + 0.25 * x; } }), mat('#5fd6e6', 4, 0.55, true), 'soma');
  add(BL.merge([BL.blob([-2.25, 0.03, 0], [0.16, 0.15, 0.15], { level: 3 }), BL.blob([-2.2, 0.07, 0.05], [0.055, 0.055, 0.055], { level: 2 })]), mat('#b892ff', 0, 0.9), 'nucleus');
  add(BL.tube([[-1.88, 0, 0], [-1.72, 0, 0], [-1.56, 0, 0]], { r: t => 0.17 - 0.11 * t, seg: 10, rad: 16 }), mat('#7ff0ff', 2, 0.85, true), 'hillock');
  axonCurve = new T.CatmullRomCurve3([[X0, 0, 0], [-0.6, 0.07, 0.02], [0.4, -0.05, -0.02], [1.5, 0.06, 0.01], [XE, 0, 0]].map(p => new T.Vector3(...p)));
  add(BL.tube(axonCurve, { r: () => 0.05, seg: 140, rad: 12 }), mat('#7ff0ff', 2, 0.9), 'axon');
  const L = 0.525, G = 0.12, first = -1.3, span = XE - X0;
  const at = x => { axonCurve.getPointAt(BL.clamp((x - X0) / span, 0, 1), tmp); return [tmp.x, tmp.y, tmp.z]; };
  nodeX = [first - 0.06];
  N.myelin = [];
  for (let i = 0; i < 6; i++) {
    const x0 = first + i * (L + G), pts = [0, 0.2, 0.4, 0.6, 0.8, 1].map(k => at(x0 + k * L));
    N.myelin.push(add(BL.tube(pts, { r: t => 0.135 * Math.pow(Math.sin(Math.PI * t), 0.3) + 0.002, seg: 28, rad: 18 }), mat('#e8f6ff', 3, 0.5), 'myelin'));
    nodeX.push(i < 5 ? x0 + L + G / 2 : x0 + L + 0.06);
  }
  PU.uNodeX.value = nodeX.slice(0, 7);
  const E = at(XE), bts = [[3.25, 0.44, 0.12], [3.32, 0.02, 0.0], [3.28, -0.44, -0.05], [3.12, 0.22, -0.26]];
  boutons = bts.map(b => new T.Vector3(...b));
  add(BL.merge([...bts.map(b => BL.tube([E, [(E[0] + b[0]) / 2, b[1] * 0.6, b[2] * 0.5], b], { r: t => 0.04 - 0.012 * t, seg: 14, rad: 8 })), ...bts.map(b => BL.blob(b, [0.09, 0.085, 0.085], { level: 2 }))]), mat('#9ff7ff', 0, 0.85), 'terminal');
  N.next = add(BL.merge([BL.tube([[5.1, -0.4, 0.1], [4.4, -0.15, 0.05], [3.8, 0, 0], [3.48, 0.02, 0]], { r: t => 0.13 - 0.05 * t, seg: 30, rad: 12 }),
    BL.tube([[4.05, -0.08, 0.03], [3.7, 0.35, 0.12], [3.42, 0.46, 0.12]], { r: () => 0.05, seg: 16, rad: 8 }),
    BL.tube([[4.15, -0.12, 0.0], [3.75, -0.36, -0.05], [3.45, -0.47, -0.05]], { r: () => 0.05, seg: 16, rad: 8 })]), mat('#4fb8c8', 0, 0.45), 'next');
  /* transmitter burst particles */
  const n = 80, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), aA = new Float32Array(n);
  for (let i = 0; i < n; i++) col.set([1, 0.62, 0.35], i * 3);
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(col, 3)); pg.setAttribute('aA', new T.BufferAttribute(aA, 1));
  burst = new T.Points(pg, BL.pointsMat(16)); burst.frustumCulled = false; scene.add(burst);
  burst.userData.p = [...Array(n)].map((_, i) => ({ b: i % 4, t: 9, o: new T.Vector3((Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.12) }));
  bind(document.getElementById('gl'));
  N.resize(BL.core.w, BL.core.h);
  N.home();
  BL.core.mods.neuron = N;
};
N.home = () => { const d = Math.max(6.6, 15.4 / Math.max(0.4, camera.aspect)); camera.position.set(0.45, 1.4, d); controls.target.set(0.45, 0.05, 0); N.moved = false; };
N.resize = (w, h) => { if (!camera) return; camera.aspect = w / h; camera.updateProjectionMatrix(); scene.children[0].material.uniforms.uAsp.value = w / h; if (!N.moved) N.home(); };

/* ---------- membrane model (time in ms) ---------- */
function tmpl(ts) {
  if (ts < 0.45) { const k = ts / 0.45; return -55 + 95 * k * k * (3 - 2 * k); }
  if (ts < 1.5) { const k = (ts - 0.45) / 1.05; return 40 - 120 * k * k * (3 - 2 * k); }
  return -80 + 6 * (ts - 1.5);
}
N.input = (amp, kind) => {
  const br = Math.floor(Math.random() * 6);
  sim.pulses.push({ d: 2.1, br, a: amp > 0 ? 1 : -1, amp, born: sim.t });
  if (sim.pulses.length > 4) sim.pulses.shift();
};
function step(h) {
  sim.t += h;
  const ts = sim.t - sim.spikeT;
  for (const p of sim.pulses) { p.d -= h * 1.05; if (p.d <= 0 && !p.done) { p.done = true; sim.inputs.push({ t0: sim.t, amp: p.amp }); } }
  sim.pulses = sim.pulses.filter(p => p.d > -0.4);
  let I = sim.drive / 100 * 3.2;
  sim.inputs = sim.inputs.filter(inp => sim.t - inp.t0 < 1);
  for (const inp of sim.inputs) I += inp.amp;
  if (ts < 2.0) sim.V = tmpl(ts);
  else {
    sim.V += h * (-(sim.V + 70) / 10 + I);
    const thr = -55 + 14 * Math.exp(-(ts - 2) / 1.6);
    if (sim.V >= thr) { sim.spikeT = sim.t; sim.count++; sim.spikes.push(sim.t); sim.aps.push({ t0: sim.t, done: false }); }
  }
  const v = sim.myelin ? 3.6 : 1.0;
  for (const ap of sim.aps) { const x = X0 + v * (sim.t - ap.t0); if (x >= XE && !ap.done) { ap.done = true; sim.termT = sim.t; fireBurst(); } }
  sim.aps = sim.aps.filter(ap => X0 + v * (sim.t - ap.t0) < XE + 0.8);
  sim.hist.push(sim.t, sim.V);
  while (sim.hist.length > 2 && sim.hist[0] < sim.t - 32) sim.hist.splice(0, 2);
}
function fireBurst() { burst.userData.p.forEach((p, i) => { if (i < 60) { p.t = Math.random() * -0.08; } }); }
N.chan = () => {
  const ts = sim.t - sim.spikeT;
  return { na: ts < 0.5 ? 'open' : ts < 2.2 ? 'inact' : 'closed', k: ts > 0.35 && ts < 3.0 ? 'open' : 'closed', ts };
};
N.rate = () => { const s = sim.spikes.filter(t => t > sim.t - 200); return s.length < 2 ? 0 : Math.round(1000 * (s.length - 1) / (s[s.length - 1] - s[0])); };

let acc = 0;
N.update = dt => {
  controls.update();
  let ms = dt * sim.speed; acc += ms;
  while (acc > 0.05) { step(0.05); acc -= 0.05; }
  const v = sim.myelin ? 3.6 : 1.0, ts = sim.t - sim.spikeT;
  const aps = sim.aps.slice(-3);
  const px = [-9, -9, -9], pa = [0, 0, 0];
  aps.forEach((ap, i) => { const x = X0 + v * (sim.t - ap.t0); px[i] = x; pa[i] = x < XE + 0.2 ? (sim.myelin ? 0.35 : 1) : 0; });
  PU.uPX.value.set(...px); PU.uPA.value.set(...pa);
  const ng = PU.uNodeG.value;
  for (let i = 0; i < 7; i++) {
    let g = 0;
    if (sim.myelin) for (const ap of sim.aps) { const tp = ap.t0 + (nodeX[i] - X0) / v; if (sim.t >= tp) g = Math.max(g, Math.exp(-(sim.t - tp) / 0.45)); }
    ng[i] = g;
  }
  const pu = sim.pulses.slice(-4);
  const dp = [-9, -9, -9, -9], da = [0, 0, 0, 0], db = [-9, -9, -9, -9];
  pu.forEach((p, i) => { dp[i] = p.d; da[i] = p.a * Math.min(1, Math.abs(p.amp) / 8) * (p.d < 0 ? Math.max(0, 1 + p.d * 2.5) : 1); db[i] = p.br; });
  PU.uDP.value.set(...dp); PU.uDPa.value.set(...da); PU.uDPb.value.set(...db);
  PU.uSoma.value = ts < 2 ? 1 - ts / 2 : BL.clamp((sim.V + 70) / 16, 0, 0.7);
  const term = Math.max(0, 1 - (sim.t - sim.termT) / 1.2);
  meshes.forEach(m => {
    if (m.userData.id === 'terminal') m.material.uniforms.uTerm.value = term;
    if (m.userData.id === 'next') m.material.uniforms.uTerm.value = Math.max(0, 1 - Math.abs(sim.t - sim.termT - 0.8) / 0.8) * 0.6;
    m.material.uniforms.uHi.value += ((sim.sel === m.userData.id || (sim.sel === 'node' && m.userData.id === 'axon') ? 1 : 0) - m.material.uniforms.uHi.value) * 0.15;
  });
  N.myelin.forEach(m => m.visible = sim.myelin);
  /* burst */
  const P = burst.geometry.attributes.position.array, A = burst.geometry.attributes.aA.array;
  burst.userData.p.forEach((p, i) => {
    p.t += dt * sim.speed / 1.6;
    const b = boutons[p.b], k = BL.clamp(p.t, 0, 1);
    P[i * 3] = b.x + 0.06 + k * 0.17 + p.o.x * (0.4 + k); P[i * 3 + 1] = b.y + p.o.y * (0.4 + k * 2); P[i * 3 + 2] = b.z + p.o.z * (0.4 + k * 2);
    A[i] = p.t >= 0 && p.t <= 1 ? Math.sin(Math.PI * k) : 0;
  });
  burst.geometry.attributes.position.needsUpdate = true; burst.geometry.attributes.aA.needsUpdate = true;
  labels();
  drawScope(); ions.step(dt);
};

/* ---------- labels and picking ---------- */
const LB = [['soma', [-2.2, 0.5, 0]], ['axon', [1.62, -0.05, 0]], ['myelin', [0.28, 0.2, 0]], ['dendrites', [-3.05, 0.72, 0.25]], ['hillock', [-1.72, 0.24, 0]], ['node', [-0.65, -0.2, 0], true], ['nucleus', [-2.25, 0.02, 0.18]], ['terminal', [3.2, 0.66, 0]], ['next', [4.45, -0.42, 0]]];
const pool = [];
N.labels = true;
function labels() {
  let used = 0; const placed = [];
  if (N.labels && BL.core.active === N) {
    for (const [id, p, my] of LB) {
      if (my && !sim.myelin) continue;
      if (id === 'myelin' && !sim.myelin) continue;
      tmp.set(...p); if (id === 'node') tmp.x = nodeX[1];
      tmp.project(camera); if (tmp.z > 1) continue;
      const x = (tmp.x + 1) / 2 * BL.core.w, y = (1 - tmp.y) / 2 * BL.core.h, name0 = BL.NPART[id].name;
      const r = { x: x - name0.length * 3.7 - 9, y: y - 36, w: name0.length * 7.4 + 18, h: 24 };
      if (sim.sel !== id && placed.some(q => r.x < q.x + q.w + 4 && r.x + r.w + 4 > q.x && r.y < q.y + q.h + 2 && r.y + r.h + 2 > q.y)) continue;
      placed.push(r);
      if (!pool[used]) { const d = document.createElement('div'); d.className = 'lb'; d.innerHTML = '<span></span><i></i>'; labelsEl.appendChild(d); pool[used] = d; }
      const el = pool[used++], name = BL.NPART[id].name;
      el.firstChild.textContent = name; el.classList.toggle('sel', sim.sel === id);
      el.style.transform = `translate(${(x - name.length * 3.7 - 9) | 0}px,${(y - 36) | 0}px)`; el.style.display = '';
    }
  }
  for (let i = used; i < pool.length; i++) pool[i].style.display = 'none';
}
N.hideLabels = () => pool.forEach(p => p.style.display = 'none');
function pickN(e) {
  const r = e.target.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(meshes.filter(m => m.visible), false);
  if (!hits.length) return null;
  let id = hits[0].object.userData.id;
  if (id === 'axon' && sim.myelin && nodeX.some(x => Math.abs(hits[0].point.x - x) < 0.1)) id = 'node';
  if (id === 'soma' && hits.length > 1 && hits[1].object.userData.id === 'nucleus' && hits[0].point.distanceTo(SOMA) < 0.3) id = 'nucleus';
  return id;
}
function bind(cv) {
  let down = null;
  cv.addEventListener('pointerdown', e => { if (BL.core.active === N) down = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointerup', e => {
    if (BL.core.active !== N || !down) return;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7) { const id = pickN(e); sim.sel = id; N.onSelect && N.onSelect(id); }
    down = null;
  });
  cv.addEventListener('pointermove', e => {
    if (BL.core.active !== N || e.pointerType !== 'mouse' || down) return;
    const id = pickN(e), r = cv.getBoundingClientRect();
    cv.style.cursor = id ? 'pointer' : '';
    if (id) { tipEl.hidden = false; tipEl.innerHTML = BL.esc(BL.NPART[id].name) + '<small>Click for details</small>'; tipEl.style.left = Math.min(e.clientX - r.left + 14, r.width - 200) + 'px'; tipEl.style.top = (e.clientY - r.top + 14) + 'px'; }
    else tipEl.hidden = true;
  });
}

/* ---------- oscilloscope ---------- */
let scope, sctx;
function fitCanvas(c) { const r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); if (c.width !== Math.round(r.width * d) || c.height !== Math.round(r.height * d)) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); } return { w: r.width, h: r.height, d }; }
function drawScope() {
  if (!scope) { scope = document.getElementById('scope'); sctx = scope.getContext('2d'); }
  if (!scope.offsetParent) return;
  const { w, h, d } = fitCanvas(scope), c = sctx;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  const top = 50, bot = -90, L = 34, R = w - 8, yv = v => 10 + (top - v) / (top - bot) * (h - 30), t1 = sim.t, t0 = t1 - 30, xt = t => L + (t - t0) / 30 * (R - L);
  c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle';
  c.strokeStyle = 'rgba(114,236,244,.08)'; c.lineWidth = 1;
  for (let v = 40; v >= -80; v -= 20) { c.beginPath(); c.moveTo(L, yv(v)); c.lineTo(R, yv(v)); c.stroke(); c.fillStyle = '#6f9aa2'; c.fillText(v, 4, yv(v)); }
  c.setLineDash([4, 4]);
  c.strokeStyle = 'rgba(255,122,89,.7)'; c.beginPath(); c.moveTo(L, yv(-55)); c.lineTo(R, yv(-55)); c.stroke();
  c.strokeStyle = 'rgba(148,190,198,.6)'; c.beginPath(); c.moveTo(L, yv(-70)); c.lineTo(R, yv(-70)); c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#ff9b80'; c.fillText('Threshold −55', L + 4, yv(-55) - 9);
  c.fillStyle = '#94bec6'; c.fillText('Rest −70', L + 4, yv(-70) + 10);
  const H = sim.hist;
  c.beginPath(); c.lineWidth = 2; c.strokeStyle = '#7ff0ff'; c.shadowColor = '#7ff0ff'; c.shadowBlur = 6;
  for (let i = 0; i < H.length; i += 2) { const x = xt(H[i]), y = yv(H[i + 1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke(); c.shadowBlur = 0;
  const s = sim.spikeT;
  if (s > t0 + 0.5) {
    c.fillStyle = '#fff'; c.font = '600 12px "Chakra Petch", sans-serif';
    const lab = (txt, t, v, dx = 6) => { const x = xt(t) + dx; if (x < R - 60) c.fillText(txt, x, yv(v)); };
    lab('Depolarization: Na⁺ in', s + 0.25, 15);
    lab('Repolarization: K⁺ out', s + 1.1, -25, 8);
    lab('Hyperpolarization', s + 1.9, -86, 4);
  }
  c.fillStyle = '#6f9aa2'; c.font = '12px "IBM Plex Sans", sans-serif'; c.fillText('mV', 4, h - 8); c.fillText('last 30 ms (slowed down)', R - 150, h - 8);
}

/* ---------- ion channel view ---------- */
const ions = {
  list: [], cv: null, ctx: null, pumpT: 0,
  init() {
    this.cv = document.getElementById('ions'); this.ctx = this.cv.getContext('2d');
    const r = BL.rng(3);
    for (let i = 0; i < 26; i++) this.list.push({ k: 'na', side: 0, x: r(), y: r() * 0.36 + 0.04, tr: null });
    for (let i = 0; i < 22; i++) this.list.push({ k: 'k', side: 1, x: r(), y: 0.64 + r() * 0.32, tr: null });
  },
  step(dt) {
    if (!this.cv) this.init();
    if (!this.cv.offsetParent) return;
    const { w, h, d } = fitCanvas(this.cv), c = this.ctx, ch = N.chan(), sp = Math.min(1, sim.speed / 4);
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    const mt = 0.43, mb = 0.57, NA = 0.2, K = 0.5, PUMP = 0.82;
    /* move ions */
    for (const o of this.list) {
      if (o.tr) { o.tr.t += dt * 1.6 * sp; const k = Math.min(1, o.tr.t); o.x = o.tr.x; o.y = o.tr.y0 + (o.tr.y1 - o.tr.y0) * k; if (k >= 1) { o.side = o.tr.to; o.tr = null; } continue; }
      o.x += (Math.random() - 0.5) * dt * 0.12; o.y += (Math.random() - 0.5) * dt * 0.12;
      const [ya, yb] = o.side ? [0.62, 0.97] : [0.03, 0.38];
      o.x = BL.clamp(o.x, 0.02, 0.98); o.y = BL.clamp(o.y, ya, yb);
    }
    const take = (kind, side, cx, to, n) => {
      const c2 = this.list.filter(o => !o.tr && o.k === kind && o.side === side).sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx)).slice(0, n);
      c2.forEach(o => o.tr = { t: 0, x: cx + (Math.random() - 0.5) * 0.03, y0: o.y, y1: to ? 0.66 + Math.random() * 0.25 : 0.06 + Math.random() * 0.28, to });
    };
    if (ch.na === 'open' && Math.random() < dt * 30 * sp) take('na', 0, NA, 1, 1);
    if (ch.k === 'open' && Math.random() < dt * 22 * sp) take('k', 1, K, 0, 1);
    this.pumpT += dt * sp;
    if (this.pumpT > 0.5) {
      this.pumpT = 0;
      if (this.list.some(o => o.k === 'na' && o.side === 1 && !o.tr)) { take('na', 1, PUMP, 0, 1); take('k', 0, PUMP + 0.03, 1, 1); }
    }
    /* draw */
    c.fillStyle = 'rgba(114,236,244,.05)'; c.fillRect(0, 0, w, h * mt);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, h * mb, w, h * (1 - mb));
    c.fillStyle = 'rgba(114,236,244,.18)';
    for (let x = 4; x < w; x += 9) { c.beginPath(); c.arc(x, h * mt + 4, 3, 0, 7); c.arc(x, h * mb - 4, 3, 0, 7); c.fill(); }
    const chanDraw = (cx, open, col, label, state) => {
      const x = cx * w, gap = open ? 9 : 2;
      c.fillStyle = state === 'inact' ? '#7a87c9' : open ? col : '#2b6670';
      c.fillRect(x - 10 - gap / 2, h * mt - 2, 10, h * (mb - mt) + 4); c.fillRect(x + gap / 2, h * mt - 2, 10, h * (mb - mt) + 4);
      c.fillStyle = '#cfe9ee'; c.font = '600 12px "Chakra Petch", sans-serif'; c.textAlign = 'center'; c.fillText(label, x, h * mb + 14);
    };
    chanDraw(NA, ch.na === 'open', '#ff7a59', 'Na⁺ channel', ch.na);
    chanDraw(K, ch.k === 'open', '#ffd23f', 'K⁺ channel', ch.k);
    c.fillStyle = this.pumpT < 0.15 ? '#72ecf4' : '#2b6670'; c.beginPath(); c.arc(PUMP * w + 6, h * 0.5, 11, 0, 7); c.fill();
    c.fillStyle = '#cfe9ee'; c.fillText('Na⁺/K⁺ pump', PUMP * w + 6, h * mb + 14);
    c.textAlign = 'left';
    for (const o of this.list) {
      c.fillStyle = o.k === 'na' ? '#ff7a59' : '#ffd23f';
      c.beginPath(); c.arc(o.x * w, o.y * h, 3.6, 0, 7); c.fill();
    }
    c.font = '12px "IBM Plex Sans", sans-serif'; c.fillStyle = '#94bec6';
    c.fillText('Outside the cell', 6, 12); c.fillText('Inside the cell', 6, h - 8);
    c.fillStyle = '#ff7a59'; c.fillText('● Na⁺', w - 96, 12); c.fillStyle = '#ffd23f'; c.fillText('● K⁺', w - 46, 12);
  }
};
}

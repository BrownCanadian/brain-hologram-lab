/* The 3D hologram brain: procedural anatomy, dissection, pathways, picking, dragging */
{
const BL = window.BL, T = THREE, ss = BL.sstep, N3 = BL.noise;
const B = BL.brain = { parts: [], on: {} };
const st = B.st = {
  cmode: 'holo', sys: 'all', explode: 0, split: 0, cop: 1, slice: 'none', slicePos: 0.5,
  drag: false, labels: true, spin: false, sel: null, selArea: 0, hover: null, iso: null, hidden: new Set(),
  focus: null, hostOnly: null, ghost: null, pathsOn: new Set(), puzzle: null, medial: false
};
const gs = (v, w) => Math.exp(-(v * v) / (w * w));
const LOBES = ['frontal', 'parietal', 'temporal', 'occipital'];
const AREA_IDS = [null, 'pfc', 'ofc', 'motor', 'somato', 'broca', 'wernicke', 'auditory', 'visual', 'ffa',
  'premotor', 'sma', 'dlpfc', 'vlpfc', 'vmpfc', 's2', 'ppc', 'ips', 'tpj', 'a2', 'phc', 'prc', 'v2', 'acc', 'vermis', 'paravermis', 'latcb', 'flocculus'];
const AREA_COL = ['#000000', '#4f8cff', '#8ec5ff', '#ff6b6b', '#ffb84d', '#ff4fa3', '#b56bff', '#ffe066', '#4fe3a8', '#ff8a4c',
  '#c8f560', '#6dffc8', '#5c5cff', '#2fe0ff', '#b08cff', '#ffdca8', '#e2b83c', '#fff2a8', '#ff9de2', '#c9a227', '#61d4ff', '#9cf0c0', '#2bb57f', '#ff5fa0', '#ffd166', '#5ee0c0', '#9b7bff', '#ff8fb1'];
const A = Object.fromEntries(AREA_IDS.map((k, i) => [k, i]));
/* selecting a parent area also lights its sub-areas */
const AREA_GROUP = { pfc: ['pfc', 'dlpfc', 'vlpfc', 'vmpfc'], ppc: ['ppc', 'ips'] };
BL.AREA.cols.value = AREA_COL.map(c => new T.Color(c));
B.AREA_IDS = AREA_IDS;
B.areasOn = new Set();
B.setAreas = (ids = []) => {
  const on = new Set();
  ids.forEach(id => (AREA_GROUP[id] || [id]).forEach(k => { if (A[k]) on.add(k); }));
  B.areasOn = on;
  const v = BL.AREA.on.value; v.fill(0); on.forEach(k => v[A[k]] = 1);
};
const HOLO = '#5ad6e6', FUNC = '#2c6570';
const LOBE_COL = { frontal: '#4f8cff', parietal: '#ffcf4a', temporal: '#4fd18b', occipital: '#ff6b6b', insula: '#ff9f43' };
const COL = {
  thalamus: '#ffd36b', hypothalamus: '#ffae5c', pituitary: '#ff9466', pineal: '#e6e0ff', mammillary: '#ffb3cf',
  hippocampus: '#ff8fb8', amygdala: '#ff5f8f', fornix: '#ffc4dc', cingulate: '#ff9fc3',
  caudate: '#7aa7ff', putamen: '#5b8cff', pallidus: '#b4cbff', accumbens: '#ffa45c', snigra: '#ff7a45', vta: '#ffb05c',
  midbrain: '#6fd6c2', pons: '#62c9b6', medulla: '#58b9a6', reticular: '#d8ff8a', spinal: '#55ad9c', cerebellum: '#c3a0ff',
  callosum: '#eef8ff', ventricles: '#3fa9ff', olfactory: '#ffd86b', optic: '#f0f6ff', raphe: '#b892ff', coeruleus: '#ffd23f', basalis: '#4fe3a8',
  scoll: '#8ff0ff', icoll: '#ffe27a', cochlear: '#ffc46b', stn: '#ff6fd1'
};
const STEMSHELL = new Set(['midbrain', 'pons', 'medulla']);
let scene, camera, controls, root, projector, slicePlane, sliceMesh, labelsEl, tipEl;
const ray = new T.Raycaster(), ndc = new T.Vector2(), tmp = new T.Vector3(), tmp2 = new T.Vector3();
const clipPlane = new T.Plane(new T.Vector3(-1, 0, 0), 0);
const byBase = {}; let pickables = [];

/* ---------- cortex shape ---------- */
const csZ = y => 0.2 - 0.36 * (y / 0.82) + 0.02 * Math.sin(y * 14);
const syY = z => -0.06 + 0.3 * (0.45 - z) / 0.85;
function botY(x, z) {
  const Tz = ss(0.64, 0.42, z) * ss(-0.8, -0.5, z), L = ss(0.17, 0.42, x);
  let b0 = z > 0 ? -0.1 + 0.03 * ss(0.5, 1.0, z) : -0.12 - 0.12 * ss(-0.5, -1.0, z);
  b0 += 0.07 * (1 - L) * ss(0.5, 0.25, z) * ss(-0.6, -0.3, z);
  return b0 + (-0.47 - b0) * Tz * L;
}
function shape(ux, uy, uz) {
  const z = Math.sign(uz) * Math.pow(Math.abs(uz), 0.92) * 1.17 - 0.03;
  const wz = 1 - 0.2 * ss(0.35, 1.15, z) - 0.12 * ss(-0.5, -1.2, z);
  let x = ux >= 0 ? 0.46 + 0.5 * wz * Math.pow(ux, 0.88) : 0.46 - 0.52 * Math.pow(-ux, 0.35);
  x = BL.smax(x, 0.032, 0.06);
  const cy = 0.2;
  let y;
  if (uy >= 0) { const top = 0.63 - 0.06 * ss(0.4, 1.1, z) - 0.05 * ss(-0.6, -1.1, z); y = cy + top * Math.pow(uy, 0.92); }
  else y = cy - (cy - botY(x, z)) * Math.pow(-uy, 0.58);
  return [x, y, z];
}
function disp(x, y, z) {
  const f = 5.4, w = N3(x * 1.6 + 11.3, y * 1.6 + 2.1, z * 1.6 + 7.7) * 0.45;
  const n1 = N3(x * f + w, y * f - w, z * f * 0.7 + w * 0.5), n2 = N3(x * f * 2.2 + 31.1, y * f * 2.2, z * f * 1.7 + 3.3);
  const dc = z - csZ(y), ys = syY(z);
  const nearCS = (x > 0.08 && y > ys - 0.02) ? 1 - ss(0.05, 0.19, Math.abs(dc)) : 0;
  let d = (-0.042 * (1 - ss(0, 0.16, Math.abs(n1))) + 0.006 * ss(0.15, 0.5, Math.abs(n1))) * (1 - nearCS * 0.85);
  d += -0.014 * (1 - ss(0, 0.12, Math.abs(n2))) * (1 - nearCS * 0.6);
  if (x > 0.07) {
    const up = ss(ys - 0.03, ys + 0.06, y);
    d += -0.058 * gs(dc, 0.02) * up - 0.026 * gs(dc - 0.155, 0.018) * up - 0.026 * gs(dc + 0.155, 0.018) * up;
  }
  if (x > 0.45 && z > -0.5 && z < 0.68) {
    const dy = y - ys, fe = ss(-0.5, -0.3, z) * ss(0.68, 0.5, z);
    d += -0.085 * gs(dy, 0.03) * fe * ss(0.45, 0.7, x);
    d += -0.03 * gs(dy + 0.15, 0.02) * fe * ss(0.5, 0.75, x) * ss(0.55, 0.3, z);
  }
  if (x < 0.13) {
    const m = ss(0.13, 0.05, x);
    d += -0.045 * m * gs(y - 0.04, 0.02) * ss(-0.68, -0.85, z);
    d += -0.04 * m * gs(z - (-0.62 - 0.35 * (0.7 - y)), 0.025) * ss(0.0, 0.15, y);
  }
  return d;
}
function lobeOf(x, y, z) {
  if (z < -0.76 + 0.08 * (y - 0.2)) return 3;
  const ys = syY(z);
  if (z < 0.66 && z > -0.82 && ((x > 0.14 && y < ys - (z > 0.35 ? 0.04 : 0)) || (x > 0.07 && y < ys - 0.06 && z < 0.4))) return 2;
  if (z > csZ(y)) return 0;
  return 1;
}
function areaOf(x, y, z, lobe, left) {
  const dc = z - csZ(y), ys = syY(z);
  if (lobe === 0) {
    if (dc >= 0 && dc < 0.15 && x > 0.06 && y > ys) return A.motor;
    if (left && x > 0.55 && z > 0.24 && z < 0.58 && y > ys - 0.02 && y < ys + 0.2) return A.broca;
    if (dc >= 0.15 && dc < 0.33 && y > ys + 0.03) return x < 0.27 ? (y > 0.22 ? A.sma : 0) : A.premotor;
    if (x < 0.14 && z > 0.4 && y < 0.26) return A.vmpfc;
    if (y < 0.0 && z > 0.42) return A.ofc;
    if (z > 0.4 && x > 0.42 && y < 0.2) return A.vlpfc;
    if (z > 0.42 && x > 0.3 && y >= 0.2) return A.dlpfc;
    if (z > 0.45 && y > 0.0) return A.pfc;
    return 0;
  }
  if (lobe === 1) {
    if (dc < 0 && dc > -0.15 && x > 0.06 && y > ys) return (x > 0.5 && y < ys + 0.09) ? A.s2 : A.somato;
    if (x > 0.45 && z < -0.32 && z > -0.78 && y < ys + 0.2) return A.tpj;
    if (dc <= -0.15 && x > 0.12) return (x > 0.6 && x < 0.71 && y > ys + 0.2) ? A.ips : A.ppc;
    return 0;
  }
  if (lobe === 2) {
    const dy = ys - y;
    if (left && x > 0.55 && z < -0.2 && z > -0.62 && dy < 0.17) return A.wernicke;
    if (x > 0.55 && z > -0.22 && z < 0.2 && dy < 0.12) return A.auditory;
    if (x > 0.5 && z > -0.5 && z < 0.42 && dy < 0.21) return A.a2;
    if (y < -0.3 && z < -0.08 && z > -0.62 && x > 0.33 && x < 0.74) return A.ffa;
    if (x < 0.33 && y < -0.12 && z <= -0.06 && z > -0.66) return A.phc;
    if (x < 0.36 && y < -0.12 && z > -0.06) return A.prc;
    return 0;
  }
  return (z < -1.0 || (x < 0.12 && Math.abs(y - 0.04) < 0.12)) ? A.visual : A.v2;
}
function buildHemi(level) {
  const ico = BL.icosphere(level), u = ico.pos, n = u.length / 3, P = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const p = shape(u[i * 3], u[i * 3 + 1], u[i * 3 + 2]); P[i * 3] = p[0]; P[i * 3 + 1] = p[1]; P[i * 3 + 2] = p[2]; }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(new T.BufferAttribute(ico.idx, 1)); g.computeVertexNormals();
  const Nn = g.attributes.normal.array, P0 = P.slice(), cav = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const d = disp(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]);
    P[i * 3] += Nn[i * 3] * d; P[i * 3 + 1] += Nn[i * 3 + 1] * d; P[i * 3 + 2] += Nn[i * 3 + 2] * d;
    cav[i] = BL.clamp(-d / 0.07, 0, 1);
  }
  g.computeVertexNormals();
  return { P, P0, N: g.attributes.normal.array, cav, idx: ico.idx, n };
}
function cortexParts(H, side) {
  const s = side === 'r' ? 1 : -1, n = H.n, idx = H.idx, P0 = H.P0;
  const vl = new Uint8Array(n), va = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = P0[i * 3], y = P0[i * 3 + 1], z = P0[i * 3 + 2]; vl[i] = lobeOf(x, y, z); va[i] = areaOf(x, y, z, vl[i], s < 0); }
  const tl = new Uint8Array(idx.length / 3);
  for (let t = 0; t < tl.length; t++) {
    const a = idx[t * 3], b = idx[t * 3 + 1], c = idx[t * 3 + 2];
    tl[t] = lobeOf((P0[a * 3] + P0[b * 3] + P0[c * 3]) / 3, (P0[a * 3 + 1] + P0[b * 3 + 1] + P0[c * 3 + 1]) / 3, (P0[a * 3 + 2] + P0[b * 3 + 2] + P0[c * 3 + 2]) / 3);
  }
  const out = [];
  LOBES.forEach((lobe, li) => {
    const map = new Int32Array(n).fill(-1), pos = [], nor = [], cav = [], ar = [], ix = [];
    for (let t = 0; t < tl.length; t++) {
      if (tl[t] !== li) continue;
      const tri = s > 0 ? [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]] : [idx[t * 3], idx[t * 3 + 2], idx[t * 3 + 1]];
      for (const v of tri) {
        if (map[v] < 0) {
          map[v] = pos.length / 3;
          pos.push(H.P[v * 3] * s, H.P[v * 3 + 1], H.P[v * 3 + 2]); nor.push(H.N[v * 3] * s, H.N[v * 3 + 1], H.N[v * 3 + 2]);
          cav.push(H.cav[v]); ar.push(va[v]);
        }
        ix.push(map[v]);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('aCav', new T.Float32BufferAttribute(cav, 1)); g.setAttribute('aArea', new T.Float32BufferAttribute(ar, 1));
    g.setIndex(ix);
    out.push({ id: lobe + '-' + side, base: lobe, side, geo: g, cortex: true });
  });
  return out;
}
function cerebellum(level) {
  const ico = BL.icosphere(level), u = ico.pos, n = u.length / 3, P = new Float32Array(n * 3), cav = new Float32Array(n), ar = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const ux = u[i * 3], uy = u[i * 3 + 1], uz = u[i * 3 + 2], ax = Math.abs(ux * 0.6);
    ar[i] = (uz > 0.3 && uy < -0.15 && ax > 0.2 && ax < 0.42) ? A.flocculus : ax < 0.07 ? A.vermis : ax < 0.2 ? A.paravermis : A.latcb;
    let x = ux * 0.6, y = uy * (uy > 0 ? 0.19 : 0.27), z = uz * 0.37;
    z -= 0.16 * gs(x, 0.17) * ss(0.0, 0.5, uz);
    y -= 0.04 * gs(x, 0.2) * (uy < 0 ? 1 : 0);
    const ang = Math.atan2(y, -z), fol = Math.sin(ang * 28 + N3(x * 4, y * 4, z * 4) * 1.6);
    const crease = 1 - ss(0, 0.45, Math.abs(fol)), verm = gs(x, 0.035) * ss(0.1, -0.4, uz);
    const k = 1 - 0.045 * crease - 0.09 * verm;
    P[i * 3] = x * k; P[i * 3 + 1] = y * k - 0.44; P[i * 3 + 2] = z * k - 0.8;
    cav[i] = Math.min(1, crease * 0.9 + verm);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aCav', new T.BufferAttribute(cav, 1)); g.setAttribute('aArea', new T.BufferAttribute(ar, 1));
  g.setIndex(new T.BufferAttribute(ico.idx, 1)); g.computeVertexNormals();
  return g;
}

/* ---------- subcortical anatomy ---------- */
function defs(hi) {
  const D = [], m = p => [-p[0], p[1], p[2]];
  const add = (id, base, side, geo, o = {}) => D.push({ id, base, side, geo, ...o });
  const both = (base, fn, o) => { add(base + '-r', base, 'r', fn(1, p => p), o); add(base + '-l', base, 'l', fn(-1, m), o); };
  const tb = (pts, o) => BL.tube(pts, o);
  both('thalamus', (s) => BL.blob([0.1 * s, 0.08, -0.12], [0.085, 0.08, 0.155], { level: 3, bump: 0.04 }));
  add('hypothalamus', 'hypothalamus', null, BL.blob([0, -0.05, 0.04], [0.07, 0.05, 0.085]));
  add('pituitary', 'pituitary', null, BL.merge([BL.blob([0, -0.21, 0.12], [0.048, 0.034, 0.04]), tb([[0, -0.08, 0.07], [0, -0.14, 0.095], [0, -0.19, 0.115]], { r: () => 0.012, seg: 8, rad: 8 })]));
  add('mammillary', 'mammillary', null, BL.merge([BL.blob([0.024, -0.1, -0.02], [0.022, 0.022, 0.022], { level: 2 }), BL.blob([-0.024, -0.1, -0.02], [0.022, 0.022, 0.022], { level: 2 })]));
  add('pineal', 'pineal', null, BL.blob([0, 0.075, -0.31], [0.024, 0.022, 0.036], { level: 2 }));
  both('caudate', (s, f) => tb([[0.15, 0.12, 0.32], [0.17, 0.2, 0.18], [0.18, 0.24, 0.0], [0.19, 0.21, -0.2], [0.23, 0.12, -0.36], [0.3, -0.02, -0.36], [0.33, -0.12, -0.22]].map(f), { r: t => 0.012 + 0.065 * Math.pow(1 - t, 1.5), seg: 60, rad: 12 }));
  both('putamen', s => BL.blob([0.275 * s, 0.05, 0.06], [0.052, 0.115, 0.18], { rot: [0, 0.12 * s, 0], bump: 0.04 }));
  both('pallidus', s => BL.blob([0.2 * s, 0.035, 0.045], [0.034, 0.08, 0.1]));
  both('accumbens', s => BL.blob([0.1 * s, -0.045, 0.27], [0.048, 0.042, 0.052]));
  both('hippocampus', (s, f) => tb([[0.29, -0.25, 0.08], [0.3, -0.22, -0.05], [0.27, -0.15, -0.2], [0.2, -0.04, -0.32], [0.13, 0.04, -0.36]].map(f), { r: t => 0.024 + 0.04 * (1 - t) + (t < 0.25 ? 0.008 * Math.sin(t * 60) : 0), seg: 60, rad: 12 }));
  both('amygdala', s => BL.blob([0.285 * s, -0.245, 0.19], [0.052, 0.048, 0.058], { bump: 0.08 }));
  both('fornix', (s, f) => tb([[0.13, 0.04, -0.36], [0.09, 0.17, -0.3], [0.05, 0.24, -0.12], [0.035, 0.21, 0.08], [0.03, 0.08, 0.11], [0.025, -0.06, 0.02], [0.022, -0.1, -0.01]].map(f), { r: () => 0.016, seg: 60, rad: 8 }));
  const accTag = g => { const p = g.attributes.position.array, a = new Float32Array(p.length / 3); for (let i = 0; i < a.length; i++) a[i] = p[i * 3 + 2] > 0.06 ? A.acc : 0; g.setAttribute('aArea', new T.BufferAttribute(a, 1)); return g; };
  both('cingulate', (s, f) => accTag(tb([[0.05, 0.1, 0.56], [0.05, 0.3, 0.56], [0.05, 0.48, 0.3], [0.05, 0.53, -0.05], [0.05, 0.46, -0.38], [0.05, 0.28, -0.6], [0.05, 0.08, -0.58]].map(f), { axis: [1, 0, 0], sn: 0.5, r: t => 0.055 * (0.6 + 0.4 * Math.sin(Math.PI * t)), seg: 70, rad: 12 })), { split: true });
  add('callosum', 'callosum', null, tb([[0, 0.06, 0.36], [0, 0.17, 0.46], [0, 0.31, 0.34], [0, 0.37, 0.08], [0, 0.36, -0.18], [0, 0.3, -0.4], [0, 0.2, -0.48]], { axis: [1, 0, 0], sn: 5, r: t => 0.026 + 0.022 * gs(t - 0.12, 0.08) + 0.034 * gs(t - 0.96, 0.09), seg: 70, rad: 14 }));
  const lv = [[0.1, 0.17, 0.36], [0.12, 0.24, 0.18], [0.12, 0.27, -0.05], [0.14, 0.22, -0.28], [0.2, 0.1, -0.42], [0.28, -0.04, -0.38], [0.31, -0.15, -0.2], [0.32, -0.2, 0.0]];
  add('ventricles', 'ventricles', null, BL.merge([tb(lv, { r: t => 0.022 + 0.014 * Math.sin(Math.PI * t), seg: 60, rad: 10 }), tb(lv.map(m), { r: t => 0.022 + 0.014 * Math.sin(Math.PI * t), seg: 60, rad: 10 }),
    BL.blob([0, 0.02, -0.08], [0.012, 0.09, 0.13], { level: 2 }), BL.blob([0, -0.36, -0.3], [0.06, 0.075, 0.032], { level: 2 }), tb([[0, -0.02, -0.2], [0, -0.16, -0.25], [0, -0.3, -0.28]], { r: () => 0.01, seg: 10, rad: 6 })]));
  both('olfactory', (s, f) => tb([[0.075, -0.118, 0.92], [0.085, -0.115, 0.78], [0.1, -0.11, 0.6], [0.11, -0.1, 0.5]].map(f), { r: t => 0.011 + 0.018 * ss(0.35, 0.12, t), seg: 30, rad: 10 }));
  const on = [[0.22, -0.125, 0.74], [0.13, -0.135, 0.45], [0.04, -0.14, 0.22]], ot = [[0.04, -0.135, 0.18], [0.12, -0.11, 0.04], [0.18, -0.05, -0.15]];
  add('optic', 'optic', null, BL.merge([tb(on, { r: () => 0.018, seg: 24, rad: 8 }), tb(on.map(m), { r: () => 0.018, seg: 24, rad: 8 }), BL.blob([0, -0.14, 0.2], [0.07, 0.016, 0.035], { level: 2 }),
    tb(ot, { r: () => 0.015, seg: 24, rad: 8 }), tb(ot.map(m), { r: () => 0.015, seg: 24, rad: 8 })]));
  add('midbrain', 'midbrain', null, tb([[0, 0.03, -0.17], [0, -0.08, -0.19], [0, -0.2, -0.2]], { r: t => 0.125 - 0.012 * t, seg: 16, rad: 20 }));
  both('scoll', s => BL.blob([0.045 * s, -0.02, -0.29], [0.032, 0.03, 0.03], { level: 2 }));
  both('icoll', s => BL.blob([0.045 * s, -0.1, -0.29], [0.03, 0.028, 0.028], { level: 2 }));
  both('cochlear', s => BL.blob([0.098 * s, -0.42, -0.21], [0.022, 0.03, 0.022], { level: 2 }));
  both('stn', s => BL.blob([0.115 * s, -0.055, -0.07], [0.034, 0.017, 0.03], { rot: [0, 0.4 * s, 0], level: 2 }));
  add('pons', 'pons', null, BL.blob([0, -0.32, -0.12], [0.16, 0.125, 0.14], { bump: 0.03, fn: (q) => { if (q.z < 0) q.z *= 0.75; } }));
  add('medulla', 'medulla', null, tb([[0, -0.42, -0.17], [0, -0.56, -0.19], [0, -0.72, -0.22]], { r: t => 0.1 - 0.028 * t, seg: 16, rad: 18 }));
  add('spinal', 'spinal', null, tb([[0, -0.72, -0.22], [0, -0.9, -0.235], [0, -1.12, -0.25]], { r: t => 0.07 - 0.008 * t, seg: 16, rad: 16 }));
  add('reticular', 'reticular', null, tb([[0, -0.02, -0.2], [0, -0.3, -0.2], [0, -0.68, -0.22]], { r: () => 0.035, seg: 20, rad: 10 }));
  both('snigra', s => BL.blob([0.075 * s, -0.1, -0.15], [0.065, 0.022, 0.04], { rot: [0, 0.5 * s, 0], level: 2 }));
  add('vta', 'vta', null, BL.blob([0, -0.1, -0.115], [0.038, 0.024, 0.035], { level: 2 }));
  add('raphe', 'raphe', null, BL.merge([-0.06, -0.16, -0.26, -0.38, -0.5].map(y => BL.blob([0, y, -0.235], [0.018, 0.03, 0.018], { level: 2 }))));
  both('coeruleus', s => BL.blob([0.05 * s, -0.26, -0.25], [0.018, 0.03, 0.018], { level: 2 }));
  both('basalis', s => BL.blob([0.15 * s, -0.085, 0.13], [0.05, 0.02, 0.04], { level: 2 }));
  both('insula', s => BL.blob([0.74 * s, 0.03, 0.04], [0.05, 0.15, 0.26], { rot: [0.32, 0, 0], bump: 0.12, freq: 9 }), { cortex: true, split: true });
  add('cerebellum', 'cerebellum', null, cerebellum(hi ? 5 : 4));
  return D;
}

/* ---------- pathways ---------- */
function pathDefs() {
  const m = p => [-p[0], p[1], p[2]], both = arr => [...arr, ...arr.map(c => ({ ...c, p: c.p.map(m) }))];
  const lift = (a, b, h) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2];
  const VTA = [0.02, -0.1, -0.115], SN = [0.075, -0.1, -0.15];
  const R1 = [0, -0.14, -0.23], R2 = [0, -0.45, -0.23], MFB = [0.05, -0.08, 0.05];
  const LC = [0.05, -0.26, -0.25], DB = [0.08, 0.1, -0.08], NB = [0.15, -0.085, 0.13], NBV = [0.22, 0.1, 0.2];
  const ctx = [[0.45, 0.6, 0.55], [0.55, 0.68, -0.35], [0.78, -0.22, 0.0], [0.36, 0.34, -0.98], [0.62, 0.45, 0.25]];
  const fan = (src, via, targets, h) => targets.map(t => ({ p: [src, via, lift(via, t, h), t] }));
  return {
    dopamine: both([
      { p: [VTA, [0.05, -0.1, 0.05], [0.085, -0.07, 0.19], [0.1, -0.045, 0.27]] },
      { p: [VTA, [0.1, -0.14, 0.0], [0.22, -0.2, 0.12], [0.28, -0.24, 0.19]] },
      { p: [VTA, [0.12, -0.12, -0.05], [0.22, -0.16, -0.08], [0.27, -0.18, -0.1]] },
      { p: [VTA, [0.05, -0.08, 0.1], [0.1, 0.02, 0.4], [0.2, 0.22, 0.68], [0.32, 0.42, 0.86]] },
      { p: [VTA, [0.03, -0.05, 0.12], [0.05, 0.15, 0.42], [0.06, 0.35, 0.58]] },
      { p: [SN, [0.15, -0.04, -0.06], [0.24, 0.03, 0.02], [0.28, 0.07, 0.08]] },
      { p: [SN, [0.13, 0.0, 0.0], [0.16, 0.12, 0.15], [0.16, 0.16, 0.3]] }
    ]).concat([{ p: [[0, -0.04, 0.06], [0, -0.12, 0.09], [0, -0.2, 0.12]] }]),
    serotonin: both([...fan(R1, MFB, [...ctx, [0.1, 0.08, -0.1], [0.27, -0.15, -0.15], [0.28, -0.24, 0.19], [0.27, 0.07, 0.08]], 0.14),
      { p: [R2, [0.15, -0.38, -0.5], [0.35, -0.42, -0.8]] }]).concat([{ p: [R2, [0, -0.7, -0.22], [0, -1.05, -0.25]] }]),
    norepinephrine: both([...fan(LC, DB, [...ctx, [0.27, -0.15, -0.15], [0.28, -0.24, 0.19], [0.03, -0.05, 0.05]], 0.16),
      { p: [LC, [0.1, -0.05, -0.18], [0.1, 0.1, -0.12]] }, { p: [LC, [0.15, -0.3, -0.45], [0.3, -0.4, -0.75]] }, { p: [LC, [0.03, -0.6, -0.22], [0.02, -1.05, -0.25]] }]),
    acetylcholine: both([...fan(NB, NBV, ctx, 0.12), { p: [NB, [0.24, -0.18, 0.17], [0.28, -0.24, 0.19]] },
      { p: [[0.02, 0.05, 0.25], [0.04, 0.2, 0.08], [0.07, 0.22, -0.15], [0.12, 0.1, -0.32], [0.2, -0.02, -0.3], [0.27, -0.15, -0.15]] },
      { p: [[0.07, -0.17, -0.22], [0.09, -0.05, -0.17], [0.1, 0.06, -0.12]] }]),
    visual: (() => {
      const ips = [[0.24, -0.125, 0.75], [0.1, -0.135, 0.4], [0.04, -0.14, 0.21], [0.12, -0.11, 0.05], [0.18, -0.05, -0.15], [0.3, 0.02, -0.4], [0.26, 0.06, -0.78], [0.12, 0.05, -1.06]];
      const con = [[0.2, -0.125, 0.75], [0.08, -0.135, 0.4], [0, -0.14, 0.2], [-0.12, -0.11, 0.05], [-0.18, -0.05, -0.15], [-0.3, 0.02, -0.4], [-0.26, 0.06, -0.78], [-0.12, 0.05, -1.06]];
      const L = '#6fb6ff', R = '#f4fbff';
      return [{ p: ips, c: L }, { p: con, c: R }, { p: ips.map(m), c: R }, { p: con.map(m), c: L }];
    })(),
    motor: both([[-0.25, 0.8, -0.02], [-0.45, 0.7, 0.05], [-0.7, 0.42, 0.12]].map(s => ({ p: [s, [s[0] * 0.55, s[1] * 0.45, 0.0], [-0.2, 0.12, -0.02], [-0.08, -0.08, -0.12], [-0.06, -0.32, -0.08], [-0.04, -0.58, -0.12], [0.0, -0.68, -0.17], [0.04, -0.76, -0.21], [0.045, -1.1, -0.245]] }))),
    ...courseDefs(m, both),
    papez: both([{ closed: true, p: [[0.27, -0.17, -0.12], [0.16, 0.0, -0.34], [0.08, 0.18, -0.28], [0.04, 0.23, -0.1], [0.03, 0.17, 0.08], [0.025, 0.0, 0.06], [0.024, -0.09, -0.01], [0.06, 0.06, -0.03], [0.08, 0.15, -0.04], [0.06, 0.35, 0.0], [0.05, 0.48, -0.05], [0.05, 0.42, -0.4], [0.08, 0.2, -0.55], [0.2, -0.05, -0.4], [0.27, -0.15, -0.22]] }])
  };
}
/* circuits from the PSYC 351D units; cortical ends sit on the real surface of each area */
function courseDefs(m, both) {
  const AP = (id, side = 'r', k = 1.04) => { const p = B.areaPos[id + '|' + side] || [0.5, 0.3, 0]; return [p[0] * k, (p[1] - 0.05) * k + 0.05, p[2] * k]; };
  const sides = fn => [...fn('r', p => p), ...fn('l', m)];
  const G = '#6dff8a', R = '#ff6b6b', W = '#dff6ff', Y = '#ffe27a', P = '#ff5f8f', Bl = '#7fc8ff';
  return {
    touch: sides((sd, f) => [
      { p: [[0.03, -1.1, -0.245], [0.03, -0.8, -0.23], [0, -0.56, -0.2], [-0.04, -0.36, -0.18], [-0.08, -0.12, -0.15], [-0.1, 0.05, -0.14], [-0.26, 0.32, -0.1]].map(f).concat([AP('somato', sd === 'r' ? 'l' : 'r')]) },
      { p: [AP('somato', sd === 'r' ? 'l' : 'r'), AP('s2', sd === 'r' ? 'l' : 'r')] }]),
    hearing: sides((sd, f) => [
      { p: [[0.5, -0.43, -0.18], [0.3, -0.43, -0.2], [0.1, -0.42, -0.21], [0.07, -0.3, -0.25], [0.05, -0.1, -0.29], [0.13, 0.0, -0.22], [0.38, 0.02, -0.08]].map(f).concat([AP('auditory', sd)]) },
      { p: [[0.1, -0.42, -0.21], [0.0, -0.3, -0.26], [-0.05, -0.1, -0.29]].map(f) },
      { p: [AP('auditory', sd), AP('a2', sd)] }]),
    taste: sides((sd, f) => [
      { p: [[0.2, -0.62, 0.06], [0.06, -0.5, -0.16], [0.06, -0.22, -0.15], [0.08, 0.05, -0.08], [0.4, 0.05, 0.03], [0.68, 0.04, 0.06]].map(f) },
      { p: [[0.68, 0.04, 0.06], [0.5, -0.06, 0.4]].map(f).concat([AP('ofc', sd)]) }]),
    smell: sides((sd, f) => [
      { p: [[0.075, -0.118, 0.92], [0.11, -0.1, 0.5], [0.2, -0.19, 0.3], [0.27, -0.23, 0.2]].map(f) },
      { p: [[0.11, -0.1, 0.5], [0.06, -0.08, 0.22], [0.02, -0.05, 0.05]].map(f) },
      { p: [[0.27, -0.23, 0.2], [0.3, -0.14, 0.45]].map(f).concat([AP('ofc', sd)]) }]),
    basal: sides((sd, f) => [
      { c: G, p: [AP('motor', sd), ...[[0.38, 0.32, 0.12], [0.28, 0.07, 0.07], [0.175, 0.035, 0.04], [0.13, 0.06, -0.04], [0.1, 0.09, -0.1]].map(f)] },
      { c: R, p: [AP('premotor', sd), ...[[0.4, 0.3, 0.16], [0.28, 0.06, 0.09], [0.228, 0.03, 0.05], [0.17, -0.04, -0.02], [0.115, -0.055, -0.07], [0.16, 0.0, 0.0], [0.175, 0.03, 0.035]].map(f)] },
      { c: W, p: [...[[0.1, 0.09, -0.1], [0.2, 0.3, -0.02], [0.4, 0.55, 0.02]].map(f), AP('motor', sd)] },
      { c: Y, p: [[0.075, -0.1, -0.15], [0.18, -0.03, -0.05], [0.26, 0.03, 0.04]].map(f) }]),
    stress: [
      { c: '#ffc44d', p: [[0, -0.04, 0.04], [0, -0.12, 0.08], [0, -0.2, 0.12], [0.0, -0.42, 0.18], [0.05, -0.8, 0.12], [0.08, -1.2, 0.0]] },
      { c: R, p: [[0.01, -0.05, 0.02], [0.02, -0.25, -0.15], [0.02, -0.55, -0.2], [0.03, -1.15, -0.25]] },
      { c: Bl, p: [[-0.08, -1.2, 0.05], [-0.07, -0.6, 0.12], [-0.05, -0.2, 0.1], [-0.02, -0.05, 0.04]] },
      { c: Bl, p: [[-0.07, -0.6, 0.12], [-0.2, -0.32, 0.02], [-0.28, -0.2, -0.12]] }],
    fear: sides((sd, f) => [
      { c: P, p: [[0.1, 0.05, -0.1], [0.2, -0.1, 0.05], [0.28, -0.235, 0.18]].map(f) },
      { c: Bl, p: [...[[0.1, 0.05, -0.1], [0.35, 0.22, -0.35]].map(f), AP('v2', sd), ...[[0.5, -0.12, -0.3], [0.3, -0.2, -0.08], [0.285, -0.235, 0.15]].map(f)] },
      { c: Y, p: [[0.27, -0.24, 0.19], [0.12, -0.12, 0.1], [0.02, -0.05, 0.04]].map(f) },
      { c: Y, p: [[0.27, -0.24, 0.19], [0.12, -0.2, -0.05], [0.03, -0.22, -0.2]].map(f) }]),
    attention: [
      ...sides((sd, f) => [{ c: Bl, p: [AP('dlpfc', sd, 1.06), AP('premotor', sd, 1.07), AP('ips', sd, 1.06)] }]),
      { c: '#ff9de2', p: [AP('tpj', 'r', 1.06), AP('a2', 'r', 1.07), AP('vlpfc', 'r', 1.06)] }]
  };
}
const PW = {};
function buildPaths() {
  const D = pathDefs(), grp = new T.Group(); root.add(grp);
  for (const key in D) {
    const col = new T.Color(BL.PATH[key].color), curves = [], lines = new T.Group();
    for (const c of D[key]) {
      const cv = new T.CatmullRomCurve3(c.p.map(p => new T.Vector3(...p)), !!c.closed, 'centripetal');
      const n = 80, s = new Float32Array((n + 1) * 3), len = cv.getLength();
      for (let i = 0; i <= n; i++) { cv.getPointAt(i / n, tmp); s[i * 3] = tmp.x; s[i * 3 + 1] = tmp.y; s[i * 3 + 2] = tmp.z; }
      const cc = c.c ? new T.Color(c.c) : col;
      curves.push({ s, n, len, closed: !!c.closed, col: cc });
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(s, 3));
      const ln = new T.Line(lg, new T.LineBasicMaterial({ color: cc, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthTest: false, depthWrite: false }));
      ln.renderOrder = 20; lines.add(ln);
    }
    const parts = [];
    curves.forEach((c, ci) => { const k = Math.round(6 + c.len * 16); for (let i = 0; i < k; i++) parts.push({ ci, ph: i / k + Math.random() * 0.02, sp: (0.3 + Math.random() * 0.12) / c.len }); });
    const pos = new Float32Array(parts.length * 3), colA = new Float32Array(parts.length * 3), aA = new Float32Array(parts.length);
    parts.forEach((p, i) => { const c = curves[p.ci].col; colA[i * 3] = c.r; colA[i * 3 + 1] = c.g; colA[i * 3 + 2] = c.b; });
    const pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(colA, 3)); pg.setAttribute('aA', new T.BufferAttribute(aA, 1));
    const pts = new T.Points(pg, BL.pointsMat(60)); pts.frustumCulled = false; pts.renderOrder = 21;
    grp.add(lines); grp.add(pts);
    PW[key] = { curves, parts, pts, lines, a: 0, t: 0 };
  }
}
function updatePaths(dt) {
  const fadeDis = 1 - BL.clamp(Math.max(st.explode, st.split) * 4, 0, 1);
  for (const key in PW) {
    const w = PW[key], target = st.pathsOn.has(key) ? fadeDis : 0;
    w.a += (target - w.a) * Math.min(1, dt * 4);
    const vis = w.a > 0.01; w.pts.visible = vis; w.lines.visible = vis;
    if (!vis) continue;
    w.t += dt;
    w.lines.children.forEach(l => l.material.opacity = 0.5 * w.a);
    const P = w.pts.geometry.attributes.position.array, A = w.pts.geometry.attributes.aA.array;
    w.parts.forEach((p, i) => {
      const c = w.curves[p.ci]; let t = (p.ph + w.t * p.sp) % 1;
      const f = t * c.n, k = Math.floor(f), r = f - k, a = k * 3, b = Math.min(k + 1, c.n) * 3;
      P[i * 3] = c.s[a] + (c.s[b] - c.s[a]) * r; P[i * 3 + 1] = c.s[a + 1] + (c.s[b + 1] - c.s[a + 1]) * r; P[i * 3 + 2] = c.s[a + 2] + (c.s[b + 2] - c.s[a + 2]) * r;
      A[i] = w.a * (c.closed ? 1 : Math.min(1, t * 8, (1 - t) * 8));
    });
    w.pts.geometry.attributes.position.needsUpdate = true; w.pts.geometry.attributes.aA.needsUpdate = true;
  }
}

/* ---------- projector base and atmosphere ---------- */
function buildProjector() {
  const g = new T.Group(); g.position.y = -1.3;
  const ringMat = new T.ShaderMaterial({
    uniforms: { uTime: BL.TIME },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; varying vec2 vP;
      void main(){ float r = length(vP), a = atan(vP.y, vP.x);
        float rings = smoothstep(0.012, 0.0, abs(fract(r * 5.0) - 0.5) - 0.47) * 0.5;
        float edge = smoothstep(0.03, 0.0, abs(r - 1.18)) + smoothstep(0.02, 0.0, abs(r - 1.32)) * 0.7;
        float ticks = step(0.5, fract(a * 9.549 + uTime * 0.25)) * smoothstep(0.02, 0.0, abs(r - 1.25));
        float dash = step(0.7, fract(a * 3.0 - uTime * 0.4)) * smoothstep(0.015, 0.0, abs(r - 0.9));
        float glow = smoothstep(1.3, 0.0, r) * 0.18;
        float v = (rings * smoothstep(1.2, 0.2, r) + edge + ticks * 0.8 + dash * 0.7) * 0.55 + glow;
        gl_FragColor = vec4(vec3(0.35, 0.92, 0.98) * v, v); }`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide
  });
  const disc = new T.Mesh(new T.CircleGeometry(1.36, 96), ringMat); disc.rotation.x = -Math.PI / 2; g.add(disc);
  const cone = new T.Mesh(new T.CylinderGeometry(1.55, 1.2, 2.6, 64, 1, true), new T.ShaderMaterial({
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float e = 1.0 - abs(dot(normalize(vN), normalize(vV)));
      float a = pow(1.0 - vUv.y, 1.6) * (0.03 + 0.1 * pow(e, 3.0)); gl_FragColor = vec4(vec3(0.4, 0.95, 1.0) * a, a); }`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide
  }));
  cone.position.y = 1.3; g.add(cone);
  const n = 260, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), aA = new Float32Array(n);
  const r = BL.rng(5);
  for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 1.4; pos[i * 3] = Math.cos(a) * d; pos[i * 3 + 1] = r() * 2.6; pos[i * 3 + 2] = Math.sin(a) * d; col.set([0.45, 0.95, 1], i * 3); aA[i] = 0.15 + r() * 0.35; }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(pos, 3)); dg.setAttribute('color', new T.BufferAttribute(col, 3)); dg.setAttribute('aA', new T.BufferAttribute(aA, 1));
  const dm = BL.pointsMat(7); dm.depthTest = true;
  const dust = new T.Points(dg, dm); g.add(dust); g.userData.dust = dust;
  return g;
}

/* ---------- build ---------- */
B.init = () => {
  scene = new T.Scene(); B.scene = scene;
  camera = new T.PerspectiveCamera(36, 1, 0.05, 60); B.camera = camera;
  camera.position.set(-4.1, 1.1, 2.5);
  const canvas = document.getElementById('gl');
  controls = new T.OrbitControls(camera, canvas);
  controls.addEventListener('start', () => { B.lastView = null; }); B.controls = controls;
  controls.target.set(0, -0.12, 0); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 1.4; controls.maxDistance = 11; controls.rotateSpeed = 0.8; controls.autoRotateSpeed = 0.8;
  scene.add(BL.backdrop());
  root = new T.Group(); scene.add(root);
  projector = buildProjector(); scene.add(projector);
  labelsEl = document.getElementById('labels'); tipEl = document.getElementById('tip');

  const hi = !BL.coarse || Math.min(screen.width, screen.height) > 700;
  const H = buildHemi(hi ? 6 : 5);
  const list = [...cortexParts(H, 'r'), ...cortexParts(H, 'l'), ...defs(hi)];
  /* area label anchors (assembled positions) */
  const areaAnchor = {}, sideOf = (d, x) => d.side || (x < 0 ? 'l' : 'r');
  list.filter(d => d.geo.attributes.aArea).forEach(d => {
    const a = d.geo.attributes.aArea.array, p = d.geo.attributes.position.array;
    for (let i = 0; i < a.length; i++) { const id = a[i] | 0; if (!id) continue; const k = AREA_IDS[id] + '|' + sideOf(d, p[i * 3]), o = areaAnchor[k] || (areaAnchor[k] = { x: 0, y: 0, z: 0, n: 0 }); o.x += p[i * 3]; o.y += p[i * 3 + 1]; o.z += p[i * 3 + 2]; o.n++; }
  });
  /* snap each centroid to the nearest surface vertex of that area, and remember which lobe it sits in */
  const SNAP_BIAS = { vermis: [0, 0.06, -0.4], paravermis: [0, 0.06, -0.4], latcb: [0, 0.06, -0.4] };
  for (const k in areaAnchor) { const o = areaAnchor[k], sb = SNAP_BIAS[k.split('|')[0]] || [0, 0, 0]; o.x = o.x / o.n + sb[0]; o.y = o.y / o.n + sb[1]; o.z = o.z / o.n + sb[2]; o.bd = 1e9; }
  list.filter(d => d.geo.attributes.aArea).forEach(d => {
    const a = d.geo.attributes.aArea.array, p = d.geo.attributes.position.array;
    for (let i = 0; i < a.length; i++) {
      const id = a[i] | 0; if (!id) continue; const o = areaAnchor[AREA_IDS[id] + '|' + sideOf(d, p[i * 3])];
      const dd = (p[i * 3] - o.x) ** 2 + (p[i * 3 + 1] - o.y) ** 2 + (p[i * 3 + 2] - o.z) ** 2;
      if (dd < o.bd) { o.bd = dd; o.sx = p[i * 3]; o.sy = p[i * 3 + 1]; o.sz = p[i * 3 + 2]; o.part = d.id; }
    }
  });
  for (const d of list) {
    const info = BL.S[d.base] || {};
    BL.prep(d.geo);
    const home = BL.center(d.geo);
    const color = d.cortex ? HOLO : (COL[d.base] || '#ffffff');
    const mat = BL.holoMat(color);
    const mesh = new T.Mesh(d.geo, mat);
    mesh.position.copy(home);
    const p = { id: d.id, base: d.base, side: d.side, mesh, mat, home, cortex: !!d.cortex, sys: info.sys || [], cover: info.cover || null,
      color: new T.Color(color), drag: new T.Vector3(), op: 1, hi: 0, flash: 0, radius: d.geo.boundingSphere.radius, ex: new T.Vector3(), sp: new T.Vector3() };
    const s = d.side === 'r' ? 1 : d.side === 'l' ? -1 : 0, c = home.clone();
    if (d.cortex) p.ex.copy(c).sub(tmp.set(0, 0.05, 0)).normalize().multiplyScalar(d.base === 'insula' ? 0.12 : 0.62);
    else if (['midbrain', 'pons', 'medulla', 'spinal', 'reticular', 'snigra', 'vta', 'raphe', 'coeruleus', 'scoll', 'icoll', 'cochlear'].includes(d.base)) p.ex.set(0, -0.42, -0.06).addScaledVector(tmp.set(c.x, c.y + 0.3, c.z + 0.2), 0.35);
    else if (d.base === 'cerebellum') p.ex.set(0, -0.34, -0.56);
    else if (d.base === 'pituitary') p.ex.set(0, -0.32, 0.16);
    else if (d.base === 'optic') p.ex.set(0, -0.26, 0.38);
    else if (d.base === 'olfactory') p.ex.set(s * 0.12, -0.22, 0.5);
    else p.ex.copy(c).sub(tmp.set(0, 0.05, 0)).multiplyScalar(1.3);
    if (d.cortex || d.split) p.sp.set(s * 0.9, 0, 0);
    mesh.userData.part = p; mesh.renderOrder = d.cortex ? 2 : 1;
    root.add(mesh); B.parts.push(p);
    (byBase[d.base] || (byBase[d.base] = [])).push(p);
  }
  B.byBase = byBase;
  B.areaAnchor = {};
  B.areaPos = {};
  for (const k in areaAnchor) { const o = areaAnchor[k]; const part = B.parts.find(p => p.id === o.part); B.areaAnchor[k] = { part, off: new T.Vector3(o.sx, o.sy, o.sz).sub(part.home) }; B.areaPos[k] = [o.sx, o.sy, o.sz]; }
  pickables = B.parts.map(p => p.mesh);
  buildPaths();
  /* slice plane visual */
  sliceMesh = new T.Mesh(new T.PlaneGeometry(3.2, 3.2), new T.ShaderMaterial({
    uniforms: { uTime: BL.TIME },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; varying vec2 vUv; void main(){ vec2 g = abs(fract(vUv * 24.0) - 0.5); float l = smoothstep(0.47, 0.5, max(g.x, g.y));
      float e = smoothstep(0.5, 0.46, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5))); float a = (0.04 + l * 0.1) * e + (1.0 - e) * 0.0;
      float b = smoothstep(0.495, 0.48, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5))) - smoothstep(0.48, 0.465, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
      a += b * 0.5; gl_FragColor = vec4(vec3(0.45, 0.95, 1.0) * a, a); }`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide
  }));
  sliceMesh.visible = false; sliceMesh.renderOrder = 30; scene.add(sliceMesh);
  applyColors();
  bindPointer(canvas);
  B.resize(BL.core.w, BL.core.h);
  BL.core.mods.brain = B;
};

/* ---------- appearance ---------- */
function applyColors() {
  const m = st.cmode;
  BL.AREA.mode.value = m === 'func' ? 1 : 0;
  for (const p of B.parts) {
    let c = COL[p.base] || '#ffffff', holo = 0.25, rim = 0.75, scan = 0.6;
    if (p.cortex) {
      c = m === 'lobes' ? LOBE_COL[p.base] : m === 'func' ? FUNC : HOLO;
      holo = m === 'holo' ? 1 : 0; rim = m === 'holo' ? 0.9 : 0.55; scan = m === 'holo' ? 1 : 0.35;
    }
    if (p.base === 'cerebellum') rim = 0.35;
    p.color.set(c); p.mat.uniforms.uColor.value.copy(p.color);
    p.mat.uniforms.uHolo.value = holo; p.mat.uniforms.uRim.value = rim; p.mat.uniforms.uScan.value = BL.reduced ? 0 : scan;
  }
}
function targetOpacity(p) {
  if (st.hidden.has(p.base)) return 0;
  if (st.medial && p.side === 'r' && (p.cortex || p.base === 'cingulate')) return 0;
  if (st.puzzle) return 1;
  let o = p.cortex ? st.cop : 1;
  if (p.cortex && st.cmode === 'holo') o *= 0.92;
  if (st.ghost === 'cortex' && p.cortex) o = Math.min(o, 0.14);
  if (st.ghost === 'stem') { if (STEMSHELL.has(p.base)) o = Math.min(o, 0.16); if (p.cortex) o = Math.min(o, 0.14); }
  if (st.sys !== 'all' && !p.sys.includes(st.sys)) o = Math.min(o, p.cortex ? 0.07 : 0.06);
  if (st.iso && p.base !== st.iso) o = Math.min(o, 0.05);
  if (st.focus && !st.focus.has(p.base)) o = Math.min(o, p.cortex ? 0.1 : 0.14);
  if (st.pathsOn.size && p.cortex && !(st.focus && st.focus.has(p.base))) o = Math.min(o, 0.2);
  if (p.cortex && st.hostOnly && st.hostOnly.has(p.base)) o = Math.min(o, 0.5);
  return o;
}

/* ---------- per-frame ---------- */
let lastLabel = 0, hoverT = 0;
B.update = dt => {
  controls.autoRotate = st.spin && !BL.reduced && !dragging;
  controls.update();
  const k = 1 - Math.exp(-dt * 9), ko = 1 - Math.exp(-dt * 7);
  for (const p of B.parts) {
    if (!(dragging && dragging.part === p)) {
      tmp.copy(p.home).addScaledVector(p.ex, st.explode).addScaledVector(p.sp, st.split).add(p.drag);
      p.mesh.position.lerp(tmp, k);
    }
    const to = targetOpacity(p);
    p.op += (to - p.op) * ko;
    const sel = st.sel === p.base && !st.selArea, hov = st.hover === p.base;
    const ht = sel ? 1 : (st.hostOnly && st.hostOnly.has(p.base)) ? 0 : (st.focus && st.focus.has(p.base)) ? (p.cortex ? 0.18 : 0.6) : hov ? 0.4 : 0;
    p.hi += (ht - p.hi) * ko;
    p.flash = Math.max(0, p.flash - dt * 1.5);
    const u = p.mat.uniforms;
    u.uOpacity.value = p.op; u.uHi.value = p.hi; u.uFlash.value = p.flash * 0.6;
    const vis = p.op > 0.012 || p.hi > 0.05;
    p.mesh.visible = vis;
    p.mat.depthWrite = p.op > 0.55;
  }
  if (projector) { projector.userData.dust.rotation.y += dt * 0.05; }
  if (ghostG) ghostG.visible = !!st.puzzle && st.puzzle.placed < st.puzzle.total;
  updatePaths(dt);
  if (sliceMesh.visible) sliceMesh.material.uniforms.uTime = BL.TIME;
  lastLabel += dt;
  updateLabels();
};

/* ---------- labels ---------- */
const pool = [];
function labelEl(i) {
  if (!pool[i]) { const d = document.createElement('div'); d.className = 'lb'; d.innerHTML = '<span></span><i></i>'; labelsEl.appendChild(d); pool[i] = d; }
  return pool[i];
}
function updateLabels() {
  let used = 0;
  if (st.labels && BL.core.active === B) {
    const W = BL.core.w, Hh = BL.core.h, cand = [], fo = st.focus ? [...st.focus] : [];
    const cortexShown = B.parts.some(p => p.cortex && p.op > 0.55);
    const stemShown = B.parts.some(p => STEMSHELL.has(p.base) && p.op > 0.55);
    for (const base in byBase) {
      const ps = byBase[base];
      let best = null, bd = 1e9;
      for (const p of ps) { if (p.op < 0.35 && p.hi < 0.3) continue; const d = p.mesh.position.distanceToSquared(camera.position); if (d < bd) { bd = d; best = p; } }
      if (!best) continue;
      const info = BL.S[base];
      if (!info) continue;
      const lit = st.focus && st.focus.has(base) && !best.cortex;
      if (best.cover === 'cortex' && cortexShown && st.sel !== base && !lit) continue;
      if (best.cover === 'stem' && (stemShown || cortexShown) && st.sel !== base) continue;
      if (['raphe', 'coeruleus', 'reticular', 'vta', 'mammillary', 'pineal', 'basalis', 'stn', 'scoll', 'icoll', 'cochlear'].includes(base) && st.sel !== base && st.sys === 'all' && !(st.focus && st.focus.has(base))) continue;
      if (st.cmode === 'func' && best.cortex && base !== 'insula') continue;
      if (st.sel && AREA_HOST[st.sel] === base) continue;
      if (st.hostOnly && st.hostOnly.has(base) && st.sel !== base) continue;
      cand.push({ name: info.name, pos: best.mesh.position, sel: st.sel === base, d: bd, prio: st.sel === base ? 0 : (st.focus && st.focus.has(base)) ? 1 + fo.indexOf(base) * 0.01 : 2 });
    }
    if (st.cmode === 'func' || B.areasOn.size) {
      for (const k in B.areaAnchor) {
        const [id, side] = k.split('|'), a = B.areaAnchor[k], lit = B.areasOn.has(id);
        if ((st.cmode !== 'func' || st.onlyLit) && !lit) continue;
        if (a.part.op < (lit ? 0.05 : 0.3)) continue;
        if (!BL.S[id]) continue;
        const pos = tmp2.copy(a.part.mesh.position).add(a.off).clone();
        const host = AREA_HOST[id];
        if (host === 'cingulate' && cortexShown && !st.medial && st.split < 0.5 && st.ghost !== 'cortex' && st.sel !== id) continue;
        if (host !== 'cingulate' && st.sel !== id) {
          /* skip labels on the far side of an opaque surface */
          const c = host === 'cerebellum' ? tmp.set(0, -0.44, -0.8) : tmp.set(side === 'l' ? -0.46 : 0.46, 0.15, -0.05);
          c.add(a.part.mesh.position).sub(a.part.home);
          const nx = pos.x - c.x, ny = pos.y - c.y, nz = pos.z - c.z, vx = camera.position.x - pos.x, vy = camera.position.y - pos.y, vz = camera.position.z - pos.z;
          if (nx * vx + ny * vy + nz * vz < 0 && a.part.op > 0.55) continue;
        }
        cand.push({ name: BL.S[id].name, pos, sel: st.sel === id, d: pos.distanceToSquared(camera.position), prio: st.sel === id ? 0 : lit ? 1 : 2, side });
      }
    }
    cand.sort((a, b) => a.prio - b.prio || a.d - b.d);
    const placed = [];
    const named = new Set();
    for (const c of cand) {
      if (used >= 18) break;
      if (named.has(c.name)) continue;
      tmp.copy(c.pos).project(camera);
      if (tmp.z > 1 || Math.abs(tmp.x) > 1.05 || Math.abs(tmp.y) > 1.05) continue;
      const x = (tmp.x + 1) / 2 * W, ay = (1 - tmp.y) / 2 * Hh;
      const w = c.name.length * 7.4 + 18, h = 24, lx = Math.max(4, Math.min(W - w - 4, x - w / 2));
      const hit = r => placed.some(q => r.x < q.x + q.w + 4 && r.x + r.w + 4 > q.x && r.y < q.y + q.h + 2 && r.y + r.h + 2 > q.y);
      /* above the point first; important labels may drop below it instead of vanishing */
      const spots = [['up', { x: lx, y: ay - 14 - h, w, h }]];
      if (c.prio < 2) spots.push(['dn', { x: lx, y: ay + 14, w, h }], ['lf', { x: x - 14 - w, y: ay - h / 2, w, h }], ['rt', { x: x + 14, y: ay - h / 2, w, h }]);
      const spot = spots.find(([, q]) => q.x >= 4 && q.x + q.w <= W - 4 && q.y >= 0 && q.y + q.h <= Hh && !hit(q)) || (c.prio < 2 ? null : spots[0]);
      if (!spot || hit(spot[1])) continue;
      const [side, r] = spot;
      placed.push(r); named.add(c.name);
      const el = labelEl(used++);
      el.firstChild.textContent = c.name;
      el.classList.toggle('sel', !!c.sel);
      ['dn', 'lf', 'rt'].forEach(k => el.classList.toggle(k, side === k));
      el.lastChild.style.left = side === 'up' || side === 'dn' ? Math.max(6, Math.min(w - 6, x - r.x)) + 'px' : '';
      el.style.transform = `translate(${lx | 0}px,${r.y | 0}px)`;
      el.style.display = '';
    }
  }
  for (let i = used; i < pool.length; i++) pool[i].style.display = 'none';
}

/* ---------- picking and dragging ---------- */
function setNDC(e) { const r = e.target.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
function pick(e) {
  setNDC(e); ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(pickables, false);
  for (const h of hits) {
    const p = h.object.userData.part;
    if (!h.object.visible || p.op < 0.3) continue;
    if (st.slice !== 'none' && clipPlane.distanceToPoint(h.point) < 0) continue;
    let area = 0;
    if (h.face && h.object.geometry.attributes.aArea) { const a = h.object.geometry.attributes.aArea; area = Math.round(a.getX(h.face.a)); }
    return { part: p, area, point: h.point };
  }
  return null;
}
B.pick = pick;
let dragging = null, down = null;
function bindPointer(cv) {
  cv.addEventListener('pointerdown', e => {
    if (BL.core.active !== B) return;
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (st.drag || st.puzzle) {
      const h = pick(e);
      if (h) {
        const p = h.part, n = camera.getWorldDirection(new T.Vector3());
        dragging = { part: p, plane: new T.Plane().setFromNormalAndCoplanarPoint(n, p.mesh.position.clone()), off: h.point.clone().sub(p.mesh.position) };
        controls.enabled = false; cv.setPointerCapture(e.pointerId);
        B.on.hover && B.on.hover(null);
      }
    }
  });
  cv.addEventListener('pointermove', e => {
    if (BL.core.active !== B) return;
    if (dragging) {
      setNDC(e); ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(dragging.plane, tmp)) {
        const p = dragging.part; tmp.sub(dragging.off); p.mesh.position.copy(tmp);
        p.drag.copy(tmp).sub(tmp2.copy(p.home).addScaledVector(p.ex, st.explode).addScaledVector(p.sp, st.split));
      }
      return;
    }
    if (e.pointerType === 'mouse' && !down) {
      const now = performance.now(); if (now - hoverT < 50) return; hoverT = now;
      const h = pick(e);
      const base = h ? (st.cmode === 'func' && h.area ? AREA_IDS[h.area] : h.part.base) : null;
      st.hover = h ? h.part.base : null;
      cv.style.cursor = h ? (st.drag || st.puzzle ? 'grab' : 'pointer') : '';
      if (h && BL.S[base]) {
        tipEl.hidden = false;
        const r = cv.getBoundingClientRect();
        tipEl.innerHTML = BL.esc(BL.S[base].name) + '<small>' + (st.drag || st.puzzle ? 'Drag to move' : 'Click for details') + '</small>';
        tipEl.style.left = Math.min(e.clientX - r.left + 14, r.width - 220) + 'px'; tipEl.style.top = (e.clientY - r.top + 14) + 'px';
      } else tipEl.hidden = true;
    }
  });
  const up = e => {
    if (BL.core.active !== B) { down = null; return; }
    if (dragging) {
      const p = dragging.part; dragging = null; controls.enabled = true;
      if (st.puzzle && st.puzzle.list.includes(p) && !p.placed && p.drag.length() < 0.24) { p.drag.set(0, 0, 0); p.placed = true; p.flash = 1; st.puzzle.placed++; B.on.puzzle && B.on.puzzle(st.puzzle); }
      down = null; return;
    }
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7 && performance.now() - down.t < 600) {
      const h = pick(e);
      if (B.on.pick && B.on.pick(h)) { down = null; return; }
      if (h) {
        const areaId = h.area ? AREA_IDS[h.area] : null;
        const id = (st.cmode === 'func' && areaId) ? areaId : h.part.base;
        B.on.select && B.on.select(id, 'click');
      } else if (!st.drag) B.on.select && B.on.select(null, 'click');
    }
    down = null;
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', () => { down = null; if (dragging) { dragging = null; controls.enabled = true; } });
  cv.addEventListener('pointerleave', () => { st.hover = null; tipEl.hidden = true; });
}

/* ---------- public API ---------- */
B.resize = (w, h) => {
  if (!camera) return;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const bd = scene.children[0]; if (bd && bd.material.uniforms.uAsp) bd.material.uniforms.uAsp.value = w / h;
  if (B.lastView && !st.puzzle) B.view(B.lastView, 0.01);
};
B.fit = () => Math.max(1, 1.0 / Math.max(0.3, camera.aspect));
let tween = null;
function flyTo(pos, target, dur = 0.9) {
  B.lastView = null;
  const p0 = camera.position.clone(), t0 = controls.target.clone(), start = performance.now();
  if (tween) cancelAnimationFrame(tween);
  const step = () => {
    const k = Math.min(1, (performance.now() - start) / (dur * 1000)), e = BL.reduced ? 1 : 1 - Math.pow(1 - k, 3);
    camera.position.lerpVectors(p0, pos, e); controls.target.lerpVectors(t0, target, e);
    if (k < 1) tween = requestAnimationFrame(step); else tween = null;
  };
  step();
}
const VIEWS = { left: [-4.9, 0.5, 0.9], right: [4.9, 0.5, 0.9], front: [0, 0.35, 5.0], back: [0, 0.5, -5.0], top: [0.01, 5.1, 0.25], bottom: [0, -4.7, 1.0], medial: [4.7, 0.35, 0.4], start: [-4.1, 1.1, 2.5] };
B.view = (name, dur, k = 1) => {
  st.medial = name === 'medial';
  const v = VIEWS[name] || VIEWS.start, f = B.fit() * k;
  flyTo(new T.Vector3(v[0] * f, v[1] * f, v[2] * f), new T.Vector3(0, -0.12, 0), dur);
  B.lastView = VIEWS[name] ? name : 'start';
};
B.setMode = m => { st.cmode = m; applyColors(); };
B.focusOn = base => {
  const ps = byBase[base]; if (!ps) return;
  const c = new T.Vector3(); ps.forEach(p => c.add(tmp.copy(p.home).addScaledVector(p.ex, st.explode).addScaledVector(p.sp, st.split).add(p.drag))); c.divideScalar(ps.length);
  const dir = camera.position.clone().sub(controls.target).normalize(), dist = Math.max(2.6, Math.min(camera.position.distanceTo(controls.target), 4.2)) * B.fit();
  flyTo(c.clone().addScaledVector(dir, dist), c);
};
B.select = (id, opts = {}) => {
  const info = id && BL.S[id];
  st.sel = id; st.selArea = 0; st.ghost = null;
  if (!opts.keepAreas) B.setAreas([]);
  if (!info) return;
  if (info.kind === 'area') {
    st.selArea = A[id] || 0; B.setAreas([...(opts.keepAreas ? B.areasOn : []), id]);
    const host = byBase[info.lobe] && byBase[info.lobe][0];
    if (host && host.cover === 'cortex' && !st.puzzle) { if (opts.fly) { B.view('medial'); return; } if (st.cop > 0.3 && st.split < 0.5) st.ghost = 'cortex'; }
    if (opts.fly) flyArea(id); return;
  }
  const p = byBase[id] && byBase[id][0];
  if (p && p.cover === 'cortex' && st.cop > 0.3 && !st.puzzle && st.split < 0.5 && id !== 'insula') st.ghost = 'cortex';
  if (p && p.cover === 'stem' && !st.puzzle) st.ghost = 'stem';
  if (id === 'insula' && st.explode < 0.5 && opts.fly) B.on.explode && B.on.explode(0.75);
  if (opts.fly) B.focusOn(id);
};
const AREA_HOST = { acc: 'cingulate', vermis: 'cerebellum', paravermis: 'cerebellum', latcb: 'cerebellum', flocculus: 'cerebellum' };
B.AREA_HOST = AREA_HOST;
function flyArea(id) {
  const a = B.areaAnchor[id + '|l'] || B.areaAnchor[id + '|r']; if (!a) return;
  if (AREA_HOST[id] === 'cerebellum') { const f = B.fit(); flyTo(new T.Vector3(-2.2 * f, (id === 'flocculus' ? -2.4 : 0.6) * f, (id === 'flocculus' ? 1.4 : -3.6) * f), new T.Vector3(0, -0.4, -0.6)); return; }
  const c = a.part.mesh.position.clone().add(a.off), out = c.clone().sub(tmp.set(0, -0.1, 0)).normalize();
  flyTo(c.clone().addScaledVector(out, 3.6 * B.fit()), new T.Vector3(c.x * 0.4, -0.1, c.z * 0.4));
}
B.setSlice = (axis, pos) => {
  st.slice = axis; st.slicePos = pos;
  const on = axis !== 'none';
  for (const p of B.parts) { p.mat.clippingPlanes = on ? [clipPlane] : []; p.mat.uniforms.uCut.value = on ? 1 : 0; p.mat.needsUpdate = true; }
  sliceMesh.visible = on;
  if (!on) return;
  const R = { x: [-1.05, 1.05], y: [-1.15, 0.9], z: [-1.25, 1.25] }[axis], v = R[0] + (R[1] - R[0]) * pos;
  sliceMesh.rotation.set(0, 0, 0); sliceMesh.position.set(0, -0.12, 0);
  if (axis === 'x') { clipPlane.normal.set(-1, 0, 0); sliceMesh.rotation.y = Math.PI / 2; sliceMesh.position.x = v; }
  if (axis === 'y') { clipPlane.normal.set(0, -1, 0); sliceMesh.rotation.x = Math.PI / 2; sliceMesh.position.y = v; }
  if (axis === 'z') { clipPlane.normal.set(0, 0, -1); sliceMesh.position.z = v; }
  clipPlane.constant = v;
};
B.sliceView = axis => { const f = B.fit(); const v = { x: [4.6, 0.6, 1.2], y: [0.6, 5.0, 1.4], z: [1.2, 0.6, 4.8] }[axis]; if (v) flyTo(new T.Vector3(v[0] * f, v[1] * f, v[2] * f), new T.Vector3(0, -0.12, 0)); };
B.flash = base => (byBase[base] || []).forEach(p => p.flash = 1);
const PUZ = new Set(['frontal', 'parietal', 'temporal', 'occipital', 'cerebellum', 'callosum', 'thalamus', 'caudate', 'hippocampus']);
let ghostG = null;
function buildGhost() {
  ghostG = new T.Group(); ghostG.visible = false; root.add(ghostG);
  for (const p of B.parts) {
    if (!PUZ.has(p.base)) continue;
    const m = new T.Mesh(p.mesh.geometry, new T.MeshBasicMaterial({ color: p.cortex ? '#3fb8c8' : '#9ff6ff', wireframe: !p.cortex, transparent: true, opacity: p.cortex ? 0.05 : 0.14, depthWrite: false, blending: T.AdditiveBlending }));
    m.position.copy(p.home); m.renderOrder = 5; m.raycast = () => {}; ghostG.add(m);
  }
}
B.puzzleStart = () => {
  if (!ghostG) buildGhost();
  const r = BL.rng((Date.now() & 0xffff) + 1), list = B.parts.filter(p => PUZ.has(p.base));
  st.explode = 0; st.split = 0; st.iso = null; st.focus = null; st.hostOnly = null; st.hidden.clear(); st.medial = false;
  list.forEach((p, i) => {
    const a = (i / list.length) * Math.PI * 2 + r() * 0.3, d = (p.cortex ? 1.9 : 1.5) + r() * 0.2;
    const target = new T.Vector3(Math.cos(a) * d, -0.35 + r() * 0.9, Math.sin(a) * d * 0.75);
    p.drag.copy(target).sub(p.home); p.placed = false;
  });
  st.puzzle = { total: list.length, placed: 0, t0: performance.now(), list };
  B.view('start');
  const f = B.fit(); flyTo(new T.Vector3(-3.8 * f, 7.0 * f, 5.0 * f), new T.Vector3(0, -0.2, 0));
  return st.puzzle;
};
B.puzzleEnd = () => { st.puzzle = null; B.parts.forEach(p => { p.drag.set(0, 0, 0); p.placed = false; }); };
B.resetParts = () => B.parts.forEach(p => p.drag.set(0, 0, 0));
B.setGlowScan = () => applyColors();
}

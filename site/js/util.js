/* Shared helpers: noise, geometry builders, shaders */
{
const BL = window.BL;

BL.rng = seed => { let s = (seed >>> 0) || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };

/* Improved Perlin noise, range about -1..1 */
const P = new Uint8Array(512);
{ const r = BL.rng(11), p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const fade = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (t, a, b) => a + t * (b - a);
const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
BL.noise = (x, y, z) => {
  let X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  x -= X; y -= Y; z -= Z; X &= 255; Y &= 255; Z &= 255;
  const u = fade(x), v = fade(y), w = fade(z);
  const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
  return lerp(w, lerp(v, lerp(u, grad(P[AA], x, y, z), grad(P[BA], x - 1, y, z)), lerp(u, grad(P[AB], x, y - 1, z), grad(P[BB], x - 1, y - 1, z))),
    lerp(v, lerp(u, grad(P[AA + 1], x, y, z - 1), grad(P[BA + 1], x - 1, y, z - 1)), lerp(u, grad(P[AB + 1], x, y - 1, z - 1), grad(P[BB + 1], x - 1, y - 1, z - 1))));
};
BL.sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
BL.smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
BL.clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* Indexed icosphere: returns unit positions (Float32Array) and index */
BL.icosphere = level => {
  const t = (1 + Math.sqrt(5)) / 2, v = [];
  const add = (x, y, z) => { const l = Math.hypot(x, y, z); v.push(x / l, y / l, z / l); return v.length / 3 - 1; };
  [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].forEach(p => add(...p));
  let f = [0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
  for (let l = 0; l < level; l++) {
    const cache = new Map(), nf = [];
    const mid = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; let m = cache.get(k);
      if (m === undefined) { m = add((v[a*3]+v[b*3])/2, (v[a*3+1]+v[b*3+1])/2, (v[a*3+2]+v[b*3+2])/2); cache.set(k, m); } return m; };
    for (let i = 0; i < f.length; i += 3) { const a = f[i], b = f[i+1], c = f[i+2], ab = mid(a,b), bc = mid(b,c), ca = mid(c,a);
      nf.push(a,ab,ca, b,bc,ab, c,ca,bc, ab,bc,ca); }
    f = nf;
  }
  return { pos: new Float32Array(v), idx: new Uint32Array(f) };
};

/* Ellipsoid blob: center, radii, optional bump amount and rotation (Euler array) */
BL.blob = (c, r, opt = {}) => {
  const ico = BL.icosphere(opt.level ?? 3), p = ico.pos, n = p.length / 3, out = new Float32Array(p.length);
  const bump = opt.bump || 0, f = opt.freq || 6, e = new THREE.Euler(...(opt.rot || [0,0,0])), q = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    let x = p[i*3], y = p[i*3+1], z = p[i*3+2];
    const k = 1 + bump * BL.noise(x * f + 3.1, y * f + 1.7, z * f + 5.3);
    q.set(x * r[0] * k, y * r[1] * k, z * r[2] * k);
    if (opt.fn) opt.fn(q, x, y, z);
    q.applyEuler(e);
    out[i*3] = q.x + c[0]; out[i*3+1] = q.y + c[1]; out[i*3+2] = q.z + c[2];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(out, 3));
  g.setIndex(new THREE.BufferAttribute(ico.idx, 1));
  g.computeVertexNormals();
  return g;
};

/* Tube with variable radius. pts: array of [x,y,z]. opt: seg, rad, r(t), axis (fixes the normal), sn/sb (scale along normal/binormal), cap */
BL.tube = (pts, opt = {}) => {
  const curve = pts.getPointAt ? pts : new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const S = opt.seg || 48, R = opt.rad || 10, rf = opt.r || (() => 0.03), sn = opt.sn || 1, sb = opt.sb || 1;
  const pos = [], aT = [], idx = [];
  const T = new THREE.Vector3(), N = new THREE.Vector3(), Bn = new THREE.Vector3(), P0 = new THREE.Vector3();
  let fr = null;
  if (!opt.axis) fr = curve.computeFrenetFrames(S, false);
  const ax = opt.axis ? new THREE.Vector3(...opt.axis).normalize() : null;
  for (let i = 0; i <= S; i++) {
    const t = i / S; curve.getPointAt(t, P0);
    if (ax) { curve.getTangentAt(t, T); N.copy(ax).addScaledVector(T, -ax.dot(T)).normalize(); Bn.crossVectors(T, N); }
    else { N.copy(fr.normals[i]); Bn.copy(fr.binormals[i]); }
    const r = rf(t);
    for (let j = 0; j < R; j++) {
      const a = j / R * Math.PI * 2, cs = Math.cos(a) * r * sn, sn2 = Math.sin(a) * r * sb;
      pos.push(P0.x + N.x * cs + Bn.x * sn2, P0.y + N.y * cs + Bn.y * sn2, P0.z + N.z * cs + Bn.z * sn2); aT.push(t);
    }
  }
  for (let i = 0; i < S; i++) for (let j = 0; j < R; j++) {
    const a = i * R + j, b = i * R + (j + 1) % R, c = a + R, d = b + R; idx.push(a, c, b, b, c, d);
  }
  if (opt.cap !== false) for (const end of [0, 1]) {
    curve.getPointAt(end, P0); const ci = pos.length / 3; pos.push(P0.x, P0.y, P0.z); aT.push(end);
    const base = end ? S * R : 0;
    for (let j = 0; j < R; j++) { const a = base + j, b = base + (j + 1) % R; end ? idx.push(ci, a, b) : idx.push(ci, b, a); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1));
  g.setIndex(idx); g.computeVertexNormals();
  /* make sure triangles face outward */
  const k = Math.floor(S / 2) * R, pa = g.attributes.position, na = g.attributes.normal;
  curve.getPointAt(Math.floor(S / 2) / S, P0);
  if ((pa.getX(k) - P0.x) * na.getX(k) + (pa.getY(k) - P0.y) * na.getY(k) + (pa.getZ(k) - P0.z) * na.getZ(k) < 0) {
    for (let i = 0; i < idx.length; i += 3) { const t2 = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t2; }
    g.setIndex(idx); g.computeVertexNormals();
  }
  g.userData.curve = curve;
  return g;
};

/* Merge indexed geometries sharing the same attribute names */
BL.merge = list => {
  const names = Object.keys(list[0].attributes), out = {}, idx = [];
  names.forEach(n => out[n] = []);
  let off = 0;
  for (const g of list) {
    names.forEach(n => { const a = g.attributes[n]; if (a) out[n].push(...a.array); else out[n].push(...new Float32Array(g.attributes.position.count * list[0].attributes[n].itemSize)); });
    const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + off);
    off += g.attributes.position.count;
  }
  const m = new THREE.BufferGeometry();
  names.forEach(n => m.setAttribute(n, new THREE.Float32BufferAttribute(out[n], list[0].attributes[n].itemSize)));
  m.setIndex(idx);
  return m;
};

/* Make sure every geometry carries the attributes the hologram shader reads */
BL.prep = (g, extra = ['aCav', 'aArea']) => {
  const n = g.attributes.position.count;
  extra.forEach(a => { if (!g.attributes[a]) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n), 1)); });
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
};

/* Center geometry on its bounding-box center so meshes sort, explode and drag around their middle */
BL.center = g => { g.computeBoundingBox(); const c = new THREE.Vector3(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z); g.computeBoundingSphere(); return c; };

/* Hologram material shared by all brain parts */
BL.AREA_N = 28;
BL.AREA = { mode: { value: 0 }, on: { value: new Array(BL.AREA_N).fill(0) }, cols: { value: [] } };
BL.TIME = { value: 0 };
const VS = `
uniform vec3 uAreaCols[28];
uniform float uAreaOn[28];
uniform float uAreaMode;
attribute float aCav; attribute float aArea;
varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vCav; varying vec3 vAC; varying float vAM; varying float vAS;
#include <clipping_planes_pars_vertex>
void main(){
  int id = int(aArea + 0.5);
  vec3 ac = vec3(0.0); float on = 0.0;
  for (int i = 1; i < 28; i++) { if (i == id) { ac = uAreaCols[i]; on = uAreaOn[i]; } }
  vAC = ac; vAM = id > 0 ? uAreaMode : 0.0; vAS = on;
  vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  vN = normalize(normalMatrix * normal); vV = -mvPosition.xyz; vCav = aCav;
  gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
}`;
const FS = `
uniform vec3 uColor, uRimCol, uHiCol; uniform float uOpacity, uRim, uHi, uTime, uScan, uCut, uHolo, uFlash;
varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vCav; varying vec3 vAC; varying float vAM; varying float vAS;
#include <clipping_planes_pars_fragment>
void main(){
  #include <clipping_planes_fragment>
  vec3 base = mix(uColor, vAC, vAM);
  float pulse = 0.78 + 0.22 * sin(uTime * 4.0);
  if (!gl_FrontFacing) {
    if (uCut < 0.5) discard;
    float g = max(step(0.94, fract(vW.x * 12.0)), max(step(0.94, fract(vW.y * 12.0)), step(0.94, fract(vW.z * 12.0))));
    vec3 cc = mix(base * 0.75 + 0.12, uHiCol, max(uHi, vAS) * 0.5 * pulse) + g * 0.06;
    gl_FragColor = vec4(cc, max(uOpacity, uHi * 0.9));
    return;
  }
  vec3 N = normalize(vN), V = normalize(vV);
  float lam = max(dot(N, normalize(vec3(0.35, 0.75, 0.55))), 0.0);
  float hemi = 0.5 + 0.5 * N.y;
  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.2);
  float cav = 1.0 - vCav * 0.72;
  vec3 col = base * (0.16 + 0.62 * lam + 0.26 * hemi) * cav * mix(1.0, 0.45, uHolo);
  col += uRimCol * fr * uRim;
  float lines = smoothstep(0.86, 1.0, sin(vW.y * 95.0 - uTime * 1.6));
  float sweep = exp(-pow((vW.y - (mod(uTime * 0.32, 3.2) - 1.45)) * 7.0, 2.0));
  col += uRimCol * (lines * 0.12 + sweep * 0.35) * uScan;
  col = mix(col, uHiCol * (0.55 + 0.6 * lam) * cav, uHi * mix(0.5, 0.75, uHolo) * pulse) + uHiCol * fr * uHi * 1.1;
  col = mix(col, mix(uHiCol, vAC * 1.3, vAM) * (0.6 + 0.6 * lam) * cav, vAS * 0.6 * pulse);
  col += vec3(uFlash);
  float a = uOpacity * mix(1.0, 0.32 + 0.68 * fr + 0.2 * lam, uHolo);
  a = max(a, max(uHi, vAS) * 0.85 * step(0.04, uOpacity));
  gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
}`;
BL.holoMat = (color, o = {}) => new THREE.ShaderMaterial({
  uniforms: {
    uTime: BL.TIME, uColor: { value: new THREE.Color(color) }, uRimCol: { value: new THREE.Color(o.rim || '#8ff4ff') },
    uHiCol: { value: new THREE.Color('#ff8a66') }, uOpacity: { value: 1 }, uRim: { value: o.rimK ?? 0.75 }, uHi: { value: 0 },
    uScan: { value: 1 }, uCut: { value: 0 }, uHolo: { value: 0 }, uFlash: { value: 0 },
    uAreaMode: BL.AREA.mode, uAreaOn: BL.AREA.on, uAreaCols: BL.AREA.cols
  },
  vertexShader: VS, fragmentShader: FS, transparent: true, side: THREE.DoubleSide, clipping: true
});

/* Soft glowing points (particles) */
BL.pointsMat = (size = 18) => new THREE.ShaderMaterial({
  uniforms: { uSize: { value: size * Math.min(window.devicePixelRatio || 1, 2) } },
  vertexShader: `attribute vec3 color; attribute float aA; varying vec3 vC; varying float vA; uniform float uSize;
    void main(){ vC = color; vA = aA; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize * aA / -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d); if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.0, r); gl_FragColor = vec4(vC * (0.6 + 1.2 * a * a), a * vA); }`,
  transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending
});

/* Full-screen background gradient drawn inside the scene so bloom stays correct */
BL.backdrop = (inner = '#0b3a46', outer = '#020b0e') => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uA: { value: new THREE.Color(inner) }, uB: { value: new THREE.Color(outer) }, uAsp: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`,
    fragmentShader: `uniform vec3 uA, uB; uniform float uAsp; varying vec2 vUv;
      void main(){ vec2 p = vUv - vec2(0.5, 0.52); p.x *= uAsp; float r = length(p);
      vec3 c = mix(uA, uB, smoothstep(0.0, 0.85, r));
      float g = step(0.985, fract((vUv.x * uAsp) * 28.0)) + step(0.985, fract(vUv.y * 28.0));
      c += vec3(0.25, 0.8, 0.85) * g * 0.025 * (1.0 - smoothstep(0.2, 0.9, r));
      gl_FragColor = vec4(c, 1.0); }`,
    depthWrite: false, depthTest: false
  }));
  m.frustumCulled = false; m.renderOrder = -100;
  return m;
};

BL.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
BL.store = {
  get(k, d) { try { const v = localStorage.getItem('bhl-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('bhl-' + k, JSON.stringify(v)); } catch (e) {} }
};
BL.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
BL.coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
}

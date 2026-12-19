/* Synapse lab: 2D simulation of chemical transmission and drug actions */
{
const BL = window.BL;
const Sy = BL.synapse = {};
const S = Sy.s = { nt: 'dopamine', drugs: new Set(), auto: 0, autoT: 0, apT: -99, t: 0, labels: true, ves: [], mols: [], ions: [], ripples: [], recs: [], enz: [], psp: 0, hist: [], st: { rel: 0, reup: 0, enz: 0, diff: 0 }, autoBound: 0, store: 40, recyc: 0, step: 0 };
let cv, c, W = 1, H = 1, dpr = 1, raf = 0, last = 0, k = 1, L = {}, statT = 0;
const R = () => Math.random();
const fx = () => { const o = {}; S.drugs.forEach(id => { const f = BL.DRUG[id].fx; for (const key in f) o[key] = Math.max(o[key] || 0, f[key]); }); return o; };

function layout() {
  const r = cv.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  k = BL.clamp(Math.min(W, H * 1.2) / 560, 0.7, 1.5);
  L = { yPre: H * 0.42, yPost: H * 0.58, xl: W * 0.17, xr: W * 0.83,
    docks: [0.37, 0.48, 0.59, 0.7].map(x => x * W), ca: [0.425, 0.535, 0.645].map(x => x * W), trans: [0.25, 0.77].map(x => x * W), auto: 0.31 * W,
    recs: [0.3, 0.38, 0.46, 0.54, 0.62, 0.7].map(x => x * W), mao: { x: 0.25 * W, y: H * 0.2 } };
  if (!S.recs.length || S.recs.length !== 6) S.recs = L.recs.map(() => ({ s: 'free', t: 0, by: null }));
  S.ves.forEach(v => { v.x = BL.clamp(v.x, 0.3 * W, 0.72 * W); v.y = BL.clamp(v.y, 0.12 * H, L.yPre - 0.06 * H); });
}
function vesicleR() { return 15 * k; }
function newVesicle(load) { return { x: (0.3 + R() * 0.42) * W, y: (0.12 + R() * 0.2) * H, vx: 0, vy: 0, load, s: 'pool', dock: -1, t: 0 }; }
Sy.reset = () => {
  S.mols = []; S.ions = []; S.ripples = []; S.psp = 0; S.hist = []; S.apT = -99; S.autoBound = 0; S.store = 40; S.recyc = 0;
  S.st = { rel: 0, reup: 0, enz: 0, diff: 0 };
  S.ves = []; for (let i = 0; i < 10; i++) S.ves.push(newVesicle(8));
  for (let i = 0; i < 4; i++) Object.assign(S.ves[i], { s: 'dock', dock: i, tried: true });
  S.recs = (L.recs || [0, 0, 0, 0, 0, 0]).map(() => ({ s: 'free', t: 0, by: null }));
  S.enz = BL.NT[S.nt].clear === 'enzyme' ? [0.33, 0.5, 0.67].map(x => ({ x: x * W, y: 0, ph: R() * 6 })) : [];
};
Sy.setNT = id => { S.nt = id; S.drugs.clear(); Sy.reset(); };
Sy.toggleDrug = id => { S.drugs.has(id) ? S.drugs.delete(id) : S.drugs.add(id); };
Sy.fire = () => { if (S.t - S.apT > 0.35) S.apT = S.t; };

Sy.init = () => {
  cv = document.getElementById('syn'); c = cv.getContext('2d');
  layout(); Sy.reset();
  BL.core.mods.synapse = { resize: () => { if (cv.offsetParent) layout(); } };
};
Sy.start = () => { if (raf) return; layout(); last = performance.now(); const loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; tick(dt); draw(); }; raf = requestAnimationFrame(loop); };
Sy.stop = () => { cancelAnimationFrame(raf); raf = 0; };

/* ---------- simulation ---------- */
function tick(dt) {
  S.t += dt;
  const nt = BL.NT[S.nt], f = fx(), maxLoad = Math.round(8 * Math.max(f.load || 1, 1)), D = 60 * k;
  if (S.auto > 0) { S.autoT += dt; if (S.autoT > 1 / S.auto) { S.autoT = 0; Sy.fire(); } }
  const ap = S.t - S.apT;
  /* calcium */
  if (ap > 0.25 && ap < 0.55 && R() < dt * 40) { const x = L.ca[Math.floor(R() * 3)]; S.ions.push({ x, y: L.yPre + 4, vx: (R() - 0.5) * 20, vy: -70 * k, life: 0.8, col: '#fff6c8', r: 2.2 * k }); }
  /* autoreceptor */
  S.autoBound = Math.max(0, S.autoBound - dt);
  /* vesicles */
  const freeDock = [0, 1, 2, 3].filter(d => !S.ves.some(v => v.dock === d));
  for (const v of S.ves) {
    if (v.s === 'pool') {
      v.load = Math.min(maxLoad, v.load + dt * 2.2 * (f.precursor ? 2 : 1) + (S.recyc > 0 ? (S.recyc -= dt * 3, dt * 3) : 0));
      v.vx += (R() - 0.5) * 30 * dt; v.vy += (R() - 0.5) * 30 * dt; v.vx *= 0.96; v.vy *= 0.96; v.x += v.vx * dt; v.y += v.vy * dt;
      v.x = BL.clamp(v.x, 0.3 * W, 0.72 * W); v.y = BL.clamp(v.y, 0.12 * H, L.yPre - 0.09 * H);
      if (v.load >= maxLoad * 0.6 && freeDock.length) { v.dock = freeDock.shift(); v.s = 'move'; }
    } else if (v.s === 'move') {
      const tx = L.docks[v.dock], ty = L.yPre - vesicleR() - 3;
      v.x += (tx - v.x) * Math.min(1, dt * 3); v.y += (ty - v.y) * Math.min(1, dt * 3);
      v.load = Math.min(maxLoad, v.load + dt * 2);
      if (Math.hypot(tx - v.x, ty - v.y) < 1.5) v.s = 'dock';
    } else if (v.s === 'dock') {
      v.x = L.docks[v.dock]; v.y = L.yPre - vesicleR() - 3;
      if (ap >= 0.45 && ap < 1 && !v.tried) {
        v.tried = true;
        if (!f.noRelease && R() < 0.85 * (S.autoBound > 0 ? 0.55 : 1)) { v.s = 'fuse'; v.t = 0; }
      }
      if (ap < 0.45) v.tried = false;
    } else if (v.s === 'fuse') {
      v.t += dt;
      if (v.t > 0.18 && !v.released) {
        v.released = true;
        const n = Math.round(v.load);
        for (let i = 0; i < n; i++) S.mols.push({ x: v.x + (R() - 0.5) * 10 * k, y: L.yPre + 3, vx: (R() - 0.5) * 50 * k, vy: (60 + R() * 70) * k, s: 'free', t: 0, drug: false });
        S.st.rel += n; v.load = 0;
      }
      if (v.t > 0.9) Object.assign(v, newVesicle(0), { released: false, tried: false });
    }
  }
  /* reverse transport (amphetamine, MDMA) */
  S.store = Math.min(40, S.store + dt * 2.5);
  if (f.reverse && R() < dt * 5 * f.reverse && S.store > 1) {
    const x = L.trans[Math.floor(R() * 2)]; S.store -= 1;
    S.mols.push({ x, y: L.yPre + 4, vx: (R() - 0.5) * 30 * k, vy: 50 * k, s: 'free', t: 0, drug: false }); S.st.rel++;
  }
  /* agonist drug molecules */
  if (f.agonist && R() < dt * 2.2 * f.agonist && S.mols.filter(m => m.drug).length < 10) {
    const left = R() < 0.5; S.mols.push({ x: left ? L.xl + 6 : L.xr - 6, y: L.yPre + (L.yPost - L.yPre) * (0.3 + R() * 0.5), vx: (left ? 1 : -1) * 60 * k, vy: 0, s: 'free', t: 0, drug: true });
  }
  /* receptors */
  const nBlock = Math.round(6 * (f.antag || 0)), order = [1, 4, 2, 5, 0, 3];
  S.recs.forEach((r, i) => {
    r.blocked = order.indexOf(i) < nBlock;
    if (r.s !== 'free') { r.t -= dt; if (r.t <= 0) { const m = r.mol; if (m) { m.s = 'free'; m.back = true; m.vy = -90 * k; m.y = L.yPost - 10 * k; } r.s = 'free'; r.mol = null; } }
  });
  /* molecules */
  const pamK = 1 + (f.pam || 0) * 0.9;
  for (const m of S.mols) {
    m.t += dt;
    if (m.s === 'free') {
      /* time-based Brownian motion, plus a short drift across the cleft right after release */
      const damp = Math.exp(-dt / 0.35), sd = D * Math.sqrt(dt) * 3.46, drift = !m.drug && !m.back && m.t < 1.3 ? 62 * k : 0;
      m.vx *= damp; m.vy *= damp;
      m.x += m.vx * dt + (R() - 0.5) * sd; m.y += (m.vy + drift) * dt + (R() - 0.5) * sd;
      const yt = L.yPre + 3, yb = L.yPost - 3;
      if (m.y < yt) { m.y = yt; m.vy = Math.abs(m.vy); }
      if (m.y > yb) { m.y = yb; m.vy = -Math.abs(m.vy); }
      if (m.x < L.xl || m.x > L.xr) { m.s = 'gone'; m.t = 0; if (!m.drug) S.st.diff++; continue; }
      if (m.y > L.yPost - 16 * k) {
        for (let i = 0; i < 6; i++) { const r = S.recs[i]; if (r.s !== 'free' || r.blocked) continue;
          if (Math.abs(m.x - L.recs[i]) < 11 * k && R() < 0.3) { r.s = m.drug ? 'drug' : 'nt'; r.t = (m.drug ? 0.9 : 0.42) * (m.drug ? 1 : pamK); r.mol = m; m.s = 'bound'; m.x = L.recs[i]; m.y = L.yPost - 7 * k; break; } }
        if (m.s !== 'free') continue;
      }
      if (m.drug) { if (m.t > 8) m.s = 'gone'; continue; }
      if (m.y < L.yPre + 18 * k) {
        if (nt.clear === 'reuptake') for (const tx of L.trans) if (Math.abs(m.x - tx) < 20 * k && R() < 0.5 * (1 - (f.block || 0))) { m.s = 'up'; m.t = 0; m.x0 = tx; S.st.reup++; break; }
        if (m.s === 'free' && nt.mono && S.autoBound <= 0 && Math.abs(m.x - L.auto) < 11 * k && R() < 0.15) { S.autoBound = 0.8; m.s = 'gone'; m.t = 0.3; }
      }
      if (m.s === 'free' && S.enz.length) for (const e of S.enz) if (Math.hypot(m.x - e.x, m.y - e.y) < 15 * k && R() < 0.5 * (1 - (f.noEnzyme || 0))) { m.s = 'deg'; m.t = 0; S.st.enz++; S.recyc += 0.5; break; }
    } else if (m.s === 'up') {
      m.y -= 70 * k * dt; m.x = m.x0;
      if (m.t > 0.7) { m.s = 'dead'; if (!nt.mono || f.noMao || R() > 0.4) S.recyc += 1; }
    }
  }
  S.mols = S.mols.filter(m => m.s !== 'dead' && !((m.s === 'gone' || m.s === 'deg') && m.t > 0.6));
  /* enzymes drift */
  S.enz.forEach(e => { e.ph += dt * 0.6; e.y = L.yPre + (L.yPost - L.yPre) * (0.5 + 0.22 * Math.sin(e.ph)); });
  /* response */
  let active = 0; S.recs.forEach(r => { if (r.s !== 'free') active++; });
  const gain = 1 + (f.pam || 0);
  S.psp += dt * (nt.eff * active * gain * 9 - S.psp / 0.2);
  S.psp = BL.clamp(S.psp, -24, 24);
  S.hist.push(S.psp); if (S.hist.length > 360) S.hist.shift();
  S.recs.forEach((r, i) => {
    if (r.s === 'free') return;
    if (nt.iono) { if (R() < dt * 14 * gain) S.ions.push({ x: L.recs[i] + (R() - 0.5) * 4, y: L.yPost + 4, vx: (R() - 0.5) * 18, vy: 55 * k, life: 1, col: nt.eff > 0 ? '#ff7a59' : '#6fb6ff', r: 2.4 * k }); }
    else if (R() < dt * 3) S.ripples.push({ x: L.recs[i], y: L.yPost + 10 * k, t: 0 });
  });
  for (const o of S.ions) { o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt; }
  S.ions = S.ions.filter(o => o.life > 0);
  S.ripples.forEach(r => r.t += dt); S.ripples = S.ripples.filter(r => r.t < 1);
  /* step tracker */
  const inCleft = S.mols.filter(m => !m.drug && (m.s === 'free' || m.s === 'bound')).length;
  let step = 0;
  if (ap < 0.3) step = 1; else if (ap < 0.5) step = 2; else if (ap < 0.75) step = 3;
  else if (active > 0) step = Math.abs(S.psp) > 2 ? 5 : 4; else if (inCleft > 0) step = 6;
  if (step !== S.step) { S.step = step; Sy.onStep && Sy.onStep(step); }
  statT += dt;
  if (statT > 0.2) { statT = 0; Sy.onStats && Sy.onStats({ cleft: inCleft, active, psp: S.psp, ...S.st }); }
}

/* ---------- drawing ---------- */
function terminal() {
  const y = L.yPre;
  c.beginPath(); c.moveTo(W * 0.4, -10); c.bezierCurveTo(W * 0.38, H * 0.1, W * 0.14, H * 0.12, W * 0.14, H * 0.27);
  c.quadraticCurveTo(W * 0.14, y, W * 0.24, y); c.lineTo(W * 0.76, y); c.quadraticCurveTo(W * 0.86, y, W * 0.86, H * 0.27);
  c.bezierCurveTo(W * 0.86, H * 0.12, W * 0.62, H * 0.1, W * 0.6, -10); c.closePath();
}
function post() {
  const y = L.yPost;
  c.beginPath(); c.moveTo(W * 0.37, H + 10); c.bezierCurveTo(W * 0.37, H * 0.8, W * 0.13, y + H * 0.16, W * 0.13, y + H * 0.06);
  c.quadraticCurveTo(W * 0.13, y, W * 0.23, y); c.lineTo(W * 0.77, y); c.quadraticCurveTo(W * 0.87, y, W * 0.87, y + H * 0.06);
  c.bezierCurveTo(W * 0.87, y + H * 0.16, W * 0.63, H * 0.8, W * 0.63, H + 10); c.closePath();
}
function glowStroke(col, w) { c.strokeStyle = col; c.globalAlpha = 0.18; c.lineWidth = w * 5; c.stroke(); c.globalAlpha = 1; c.lineWidth = w; c.stroke(); }
function label(txt, ax, ay, tx, ty, align) {
  c.font = `500 ${Math.round(12.5 * Math.min(k, 1.15))}px "IBM Plex Sans", sans-serif`; c.textAlign = align; c.textBaseline = 'middle';
  const w = c.measureText(txt).width, bx = align === 'left' ? tx - 4 : align === 'right' ? tx - w - 4 : tx - w / 2 - 4;
  if (ax != null) { c.strokeStyle = 'rgba(148,190,198,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(ax, ay); c.lineTo(align === 'left' ? bx + w + 8 : align === 'right' ? bx : tx, ty); c.stroke(); c.fillStyle = 'rgba(148,190,198,.9)'; c.beginPath(); c.arc(ax, ay, 2, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(2,18,24,.82)'; c.fillRect(bx, ty - 10, w + 8, 20);
  c.fillStyle = '#dff7fb'; c.fillText(txt, tx, ty);
}
function draw() {
  const nt = BL.NT[S.nt], f = fx(), col = nt.color, ap = S.t - S.apT;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * 0.75);
  bg.addColorStop(0, '#0b3440'); bg.addColorStop(1, '#020b0e'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(114,236,244,.035)'; c.lineWidth = 1;
  for (let x = 0; x < W; x += 28) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 28) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  /* cleft glow */
  const cg = c.createLinearGradient(0, L.yPre, 0, L.yPost); cg.addColorStop(0, 'rgba(114,236,244,0)'); cg.addColorStop(0.5, 'rgba(114,236,244,.05)'); cg.addColorStop(1, 'rgba(114,236,244,0)');
  c.fillStyle = cg; c.fillRect(L.xl, L.yPre, L.xr - L.xl, L.yPost - L.yPre);
  /* presynaptic terminal */
  terminal();
  const tg = c.createLinearGradient(0, 0, 0, L.yPre); tg.addColorStop(0, 'rgba(60,190,210,.08)'); tg.addColorStop(1, 'rgba(80,220,235,.2)');
  c.fillStyle = tg; c.fill();
  let sc = '#72ecf4';
  if (ap < 0.45) { const g = c.createLinearGradient(0, 0, 0, L.yPre + 10), p = BL.clamp(ap / 0.35, 0, 1); g.addColorStop(0, '#72ecf4'); g.addColorStop(Math.max(0, p - 0.12), '#72ecf4'); g.addColorStop(p, '#fff3c4'); g.addColorStop(Math.min(1, p + 0.12), '#72ecf4'); g.addColorStop(1, '#72ecf4'); sc = g; }
  terminal(); glowStroke(sc, 1.8 * k);
  /* MAO */
  if (nt.mono) {
    const m = L.mao; c.save(); c.translate(m.x, m.y);
    c.beginPath(); c.ellipse(0, 0, 32 * k, 13 * k, -0.2, 0, 7); c.fillStyle = f.noMao ? 'rgba(120,130,140,.25)' : 'rgba(255,170,90,.18)'; c.fill();
    c.strokeStyle = f.noMao ? '#7d8a92' : '#ffb86b'; c.lineWidth = 1.4; c.stroke();
    c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 10 * k, -8 * k); c.quadraticCurveTo(i * 10 * k + 5 * k, 0, i * 10 * k, 8 * k); } c.stroke();
    if (f.noMao) { c.strokeStyle = '#ff6170'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -10); c.lineTo(10, 10); c.moveTo(10, -10); c.lineTo(-10, 10); c.stroke(); }
    c.restore();
  }
  /* vesicles */
  const vr = vesicleR();
  for (const v of S.ves) {
    let r = vr, x = v.x, y = v.y, a = 1;
    if (v.s === 'fuse') { const p = BL.clamp(v.t / 0.25, 0, 1); y = v.y + p * (vr + 2); r = vr * (1 - p * 0.8); a = 1 - BL.clamp((v.t - 0.18) / 0.4, 0, 1); }
    if (a <= 0) continue;
    c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgba(4,30,38,.9)'; c.fill(); c.strokeStyle = '#9ff6ff'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = col; const n = Math.round(v.load);
    for (let i = 0; i < n; i++) { const an = i * 2.4, rr = r * 0.55 * Math.sqrt((i + 0.5) / Math.max(n, 1)); c.beginPath(); c.arc(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 2.3 * k, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  /* membrane proteins (pre) */
  const caOpen = ap > 0.25 && ap < 0.6;
  for (const x of L.ca) {
    const gp = caOpen ? 5 * k : 1.5;
    c.fillStyle = caOpen ? '#fff0a8' : '#3a8c96';
    c.fillRect(x - 7 * k - gp / 2, L.yPre - 8 * k, 7 * k, 16 * k); c.fillRect(x + gp / 2, L.yPre - 8 * k, 7 * k, 16 * k);
  }
  for (const x of L.trans) {
    if (nt.clear !== 'reuptake') break;
    const blocked = (f.block || 0) > 0.5, rev = f.reverse;
    c.fillStyle = blocked ? '#55636b' : '#ffb86b';
    c.beginPath(); c.roundRect ? c.roundRect(x - 10 * k, L.yPre - 9 * k, 20 * k, 18 * k, 5 * k) : c.rect(x - 10 * k, L.yPre - 9 * k, 20 * k, 18 * k); c.fill();
    c.fillStyle = '#04161c'; c.fillRect(x - 2 * k, L.yPre - 9 * k, 4 * k, 18 * k);
    if (blocked) { c.fillStyle = '#e8eef0'; c.beginPath(); c.moveTo(x, L.yPre + 6 * k); c.lineTo(x + 6 * k, L.yPre + 12 * k); c.lineTo(x, L.yPre + 18 * k); c.lineTo(x - 6 * k, L.yPre + 12 * k); c.fill(); }
    if (rev) { c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 14 * k, L.yPre - 6 * k); c.lineTo(x + 14 * k, L.yPre + 12 * k); c.lineTo(x + 10 * k, L.yPre + 8 * k); c.moveTo(x + 14 * k, L.yPre + 12 * k); c.lineTo(x + 18 * k, L.yPre + 8 * k); c.stroke(); }
  }
  if (nt.mono) {
    const x = L.auto; c.strokeStyle = S.autoBound > 0 ? col : '#7fd3dc'; c.lineWidth = 3 * k;
    c.beginPath(); c.moveTo(x - 7 * k, L.yPre); c.lineTo(x - 7 * k, L.yPre + 9 * k); c.moveTo(x + 7 * k, L.yPre); c.lineTo(x + 7 * k, L.yPre + 9 * k); c.stroke();
    if (S.autoBound > 0) { c.fillStyle = col; c.beginPath(); c.arc(x, L.yPre + 6 * k, 3.5 * k, 0, 7); c.fill(); }
  }
  /* postsynaptic */
  post(); const pg = c.createLinearGradient(0, L.yPost, 0, H); pg.addColorStop(0, 'rgba(60,170,220,.2)'); pg.addColorStop(1, 'rgba(40,120,170,.06)');
  c.fillStyle = pg; c.fill(); post(); glowStroke(Math.abs(S.psp) > 2 ? (S.psp > 0 ? '#ffb39d' : '#a9c8ff') : '#5fc4e8', 1.8 * k);
  S.recs.forEach((r, i) => {
    const x = L.recs[i], y = L.yPost, on = r.s !== 'free';
    c.strokeStyle = r.blocked ? '#68767e' : on ? col : '#8fe0f0'; c.lineWidth = 4 * k; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 8 * k, y - 10 * k); c.lineTo(x - 8 * k, y + 10 * k); c.moveTo(x + 8 * k, y - 10 * k); c.lineTo(x + 8 * k, y + 10 * k); c.stroke(); c.lineCap = 'butt';
    if (on) { c.globalAlpha = 0.25; c.fillStyle = col; c.beginPath(); c.arc(x, y, 16 * k, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (r.blocked) { c.fillStyle = '#c7d0d4'; c.fillRect(x - 5 * k, y - 9 * k, 10 * k, 10 * k); c.fillStyle = '#04161c'; c.font = `700 ${Math.round(9 * k)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('×', x, y - 4 * k); }
    if (f.pam) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 12 * k, y + 8 * k, 3 * k, 0, 7); c.fill(); }
  });
  /* ripples (metabotropic second messengers) */
  for (const r of S.ripples) { c.strokeStyle = col; c.globalAlpha = (1 - r.t) * 0.6; c.lineWidth = 1.5; c.beginPath(); c.arc(r.x, r.y + r.t * 20 * k, 4 * k + r.t * 22 * k, 0, 7); c.stroke(); }
  c.globalAlpha = 1;
  /* enzymes */
  for (const e of S.enz) {
    const off = f.noEnzyme > 0.5; c.fillStyle = off ? '#5f6b72' : '#ffb86b';
    c.beginPath(); c.moveTo(e.x, e.y); c.arc(e.x, e.y, 10 * k, 0.5 + Math.sin(S.t * 6 + e.ph) * 0.25, 2 * Math.PI - 0.5 - Math.sin(S.t * 6 + e.ph) * 0.25); c.closePath(); c.fill();
    if (off) { c.fillStyle = '#e8eef0'; c.fillRect(e.x + 2 * k, e.y - 3 * k, 6 * k, 6 * k); }
  }
  /* molecules */
  c.globalCompositeOperation = 'lighter';
  for (const m of S.mols) {
    let a = 1; if (m.s === 'gone' || m.s === 'deg') a = 1 - m.t / 0.6; if (m.s === 'up') a = 1 - m.t / 0.7;
    if (a <= 0) continue;
    if (m.drug) { c.fillStyle = `rgba(240,248,255,${a})`; c.beginPath(); c.moveTo(m.x, m.y - 5 * k); c.lineTo(m.x + 5 * k, m.y); c.lineTo(m.x, m.y + 5 * k); c.lineTo(m.x - 5 * k, m.y); c.fill(); continue; }
    if (m.s === 'deg') { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(m.x - m.t * 10, m.y, 1.8 * k, 0, 7); c.arc(m.x + m.t * 10, m.y + m.t * 4, 1.6 * k, 0, 7); c.fill(); c.globalAlpha = 1; continue; }
    c.globalAlpha = a * 0.35; c.fillStyle = col; c.beginPath(); c.arc(m.x, m.y, 6 * k, 0, 7); c.fill();
    c.globalAlpha = a; c.beginPath(); c.arc(m.x, m.y, 3 * k, 0, 7); c.fill();
  }
  for (const o of S.ions) { c.globalAlpha = Math.min(1, o.life * 2); c.fillStyle = o.col; c.beginPath(); c.arc(o.x, o.y, o.r, 0, 7); c.fill(); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  /* release blocked marker */
  if (f.noRelease) L.docks.forEach(x => { c.strokeStyle = '#ff6170'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 5, L.yPre - 5); c.lineTo(x + 5, L.yPre + 5); c.moveTo(x + 5, L.yPre - 5); c.lineTo(x - 5, L.yPre + 5); c.stroke(); });
  /* labels */
  c.font = `600 ${Math.round(17 * Math.min(k, 1.2))}px "Chakra Petch", sans-serif`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = col;
  c.fillText(nt.name + ' synapse', 14, 12);
  if (S.labels) {
    const lx = 10, rx = W - 10, pool = S.ves.find(v => v.s === 'pool') || S.ves[0];
    label('Presynaptic terminal', null, null, W / 2, H * 0.07, 'center');
    label('Synaptic vesicle', pool.x + vr, pool.y, rx, H * 0.2, 'right');
    label('Ca²⁺ channel', L.ca[2] + 7 * k, L.yPre - 6 * k, rx, L.yPre - 24 * k, 'right');
    label('Synaptic cleft', L.xr - 10, (L.yPre + L.yPost) / 2, rx, (L.yPre + L.yPost) / 2, 'right');
    label(nt.iono ? 'Receptor (ion channel)' : 'Receptor (G-protein linked)', L.recs[5] + 8 * k, L.yPost + 8 * k, rx, L.yPost + 30 * k, 'right');
    if (nt.clear === 'reuptake') label('Reuptake transporter', L.trans[0] - 10 * k, L.yPre, lx, L.yPre - 26 * k, 'left');
    if (nt.mono) { label('Autoreceptor', L.auto, L.yPre + 9 * k, lx, L.yPre + 22 * k, 'left'); label('MAO enzyme', L.mao.x - 30 * k, L.mao.y, lx, L.mao.y - 30 * k, 'left'); }
    if (S.enz.length) label(nt.enzyme + ' (breaks it down)', S.enz[0].x - 10 * k, S.enz[0].y, lx, (L.yPre + L.yPost) / 2 + 2, 'left');
    label('Postsynaptic neuron', null, null, W * 0.5, H * 0.95, 'center');
  }
  /* PSP graph */
  const gx = W - Math.min(230, W * 0.34) - 10, gw = W - 10 - gx, gy = H * 0.74, gh = Math.min(110, H * 0.2);
  c.fillStyle = 'rgba(2,16,21,.85)'; c.fillRect(gx, gy, gw, gh); c.strokeStyle = 'rgba(126,233,240,.3)'; c.lineWidth = 1; c.strokeRect(gx, gy, gw, gh);
  const mid = gy + gh * 0.55;
  c.strokeStyle = 'rgba(148,190,198,.35)'; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(gx, mid); c.lineTo(gx + gw, mid); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.strokeStyle = nt.eff > 0 ? '#ff9b80' : '#8fb8ff'; c.lineWidth = 2;
  S.hist.forEach((v, i) => { const x = gx + i / 360 * gw, y = mid - v / 24 * gh * 0.45; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
  c.font = `500 ${Math.round(12 * Math.min(k, 1.1))}px "IBM Plex Sans", sans-serif`; c.fillStyle = '#cfe9ee'; c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText(nt.eff > 0 ? 'Postsynaptic response (EPSP ↑)' : 'Postsynaptic response (IPSP ↓)', gx + 6, gy + 4);
}
}

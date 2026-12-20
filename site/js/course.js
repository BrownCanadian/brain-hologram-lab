/* PSYC 351D tab: unit picker, notes, key studies with schematic result charts, testable figures, and brain presets */
{
const BL = window.BL, $ = id => document.getElementById(id), D = BL.C351, esc = BL.esc;
const units = D.units, U = id => units.find(u => u.id === id) || units[0];
const C = BL.course = { unit: U(BL.store.get('c351-unit', 'u21')).id, cur: null, prev: null };
const read = new Set(BL.store.get('c351-read', []));
const app = () => BL.app, brain = () => BL.brain;

/* ---------- schematic charts (SVG) ---------- */
const S1 = '#338ced', S2 = '#e76624', RING = '#061c24', GRID = 'rgba(126,233,240,.14)';
const lvl = v => v > 0.66 ? 'high' : v > 0.4 ? 'medium' : 'low';
const wrap = (t, n = 13) => { if (t.length <= n) return [t]; const i = t.lastIndexOf(' ', Math.ceil(t.length / 2) + 3); return i > 0 ? [t.slice(0, i), t.slice(i + 1)] : [t]; };
function barPath(x, y, w, h) { const r = Math.min(4, w / 2, h); return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`; }
function chart(c) {
  const W = 300, L = 14, multi = c.k === 'gbar' || (c.k === 'line' && c.series.length > 1);
  let legend = false, R = 12;
  if (c.k === 'line' && c.series.length > 1) {
    const ends = c.series.map(s => s.v[s.v.length - 1]);
    legend = ends.some((e, i) => ends.some((f, j) => i !== j && Math.abs(e - f) < 0.16));
    if (!legend) R = 12 + Math.max(...c.series.map(s => s.n.length)) * 6.4;
  }
  if (c.k === 'gbar') legend = true;
  const T = legend ? 44 : 26, H = legend ? 186 : 168;
  const B = H - 34, pw = W - L - R, ph = B - T, Y = v => B - v * ph;
  const series = c.k === 'gbar' ? c.series : c.k === 'line' ? c.series.map(s => s.n) : [];
  let g = `<text x="0" y="12" class="cy">${esc(c.y)} ↑</text>`;
  if (legend) { let lx = 0; g += series.map((n, i) => { const t = `<g transform="translate(${lx},22)"><rect width="10" height="10" rx="2" fill="${i ? S2 : S1}"/><text x="15" y="9" class="cl">${esc(n)}</text></g>`; lx += 30 + n.length * 6.6; return t; }).join(''); }
  g += `<line x1="${L}" x2="${L + pw}" y1="${Y(0.5)}" y2="${Y(0.5)}" stroke="${GRID}"/><line x1="${L}" x2="${L + pw}" y1="${Y(1)}" y2="${Y(1)}" stroke="${GRID}"/>`;
  g += `<line x1="${L}" x2="${L}" y1="${T - 4}" y2="${B}" class="ax"/><line x1="${L}" x2="${L + pw}" y1="${B}" y2="${B}" class="ax"/>`;
  const aria = [];
  if (c.k === 'bar') {
    const n = c.bars.length, slot = pw / n, w = Math.min(46, slot * 0.58);
    c.bars.forEach(([lab, v], i) => {
      const x = L + slot * i + (slot - w) / 2, y = Y(v);
      aria.push(`${lab}: ${lvl(v)}`);
      g += `<g class="mk"><title>${esc(lab)}: ${lvl(v)} (schematic)</title><rect x="${x - 6}" y="${T}" width="${w + 12}" height="${B - T}" fill="transparent"/><path d="${barPath(x, y, w, B - y)}" fill="${S1}"/></g>`;
      wrap(lab).forEach((ln, k) => g += `<text x="${x + w / 2}" y="${B + 14 + k * 12}" class="cx">${esc(ln)}</text>`);
    });
  } else if (c.k === 'gbar') {
    const n = c.groups.length, m = c.series.length, slot = pw / n, w = Math.min(30, (slot * 0.7 - 2 * (m - 1)) / m);
    c.groups.forEach((gr, i) => {
      const x0 = L + slot * i + (slot - (w * m + 2 * (m - 1))) / 2;
      c.v[i].forEach((v, j) => {
        const x = x0 + j * (w + 2), y = Y(v);
        aria.push(`${gr}, ${c.series[j]}: ${lvl(v)}`);
        g += `<g class="mk"><title>${esc(gr)} · ${esc(c.series[j])}: ${lvl(v)} (schematic)</title><rect x="${x - 2}" y="${T}" width="${w + 4}" height="${B - T}" fill="transparent"/><path d="${barPath(x, y, w, B - y)}" fill="${j ? S2 : S1}"/></g>`;
      });
      wrap(gr, 18).forEach((ln, k) => g += `<text x="${L + slot * i + slot / 2}" y="${B + 14 + k * 12}" class="cx">${esc(ln)}</text>`);
    });
  } else {
    const n = c.xt.length, X = i => L + 8 + (pw - 16) * (n === 1 ? 0.5 : i / (n - 1));
    c.xt.forEach((t, i) => { if (t) g += `<text x="${X(i)}" y="${B + 14}" class="cx">${esc(t)}</text>`; });
    if (c.x) g += `<text x="${L + pw / 2}" y="${B + 29}" class="cx cxl">${esc(c.x)} →</text>`;
    c.series.forEach((s, j) => {
      const col = j ? S2 : S1, pts = s.v.map((v, i) => [X(i), Y(v)]);
      g += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`;
      pts.forEach((p, i) => g += `<g class="mk"><title>${esc(s.n)}${c.xt[i] ? ' at ' + esc(c.xt[i]) : ''}: ${lvl(s.v[i])} (schematic)</title><circle cx="${p[0]}" cy="${p[1]}" r="11" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${col}" stroke="${RING}" stroke-width="2"/></g>`);
      if (multi && !legend) { const e = pts[pts.length - 1]; g += `<text x="${e[0] + 9}" y="${e[1] + 4}" class="cl">${esc(s.n)}</text>`; }
      aria.push(`${s.n}: ${s.v.map(lvl).join(', ')}`);
    });
  }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.y + '. ' + aria.join('; '))}">${g}</svg>`;
}
const figHTML = (list, note) => `<figure class="kfigure">${list.map(chart).join('')}<figcaption>${note ? esc(note) + ' ' : ''}<span>Schematic: shows the pattern of the result, not the real numbers.</span></figcaption></figure>`;

/* ---------- LTP step-through (slide 40) ---------- */
const LTP = [
  ['Normal transmission', 'A little glutamate opens AMPA receptors and some Na⁺ flows in: a small EPSP. NMDA receptors stay plugged by Mg²⁺, so nothing passes through them.'],
  ['Strong stimulation', 'Lots of glutamate opens many AMPA receptors. Once the cell depolarizes to about −35 mV, the Mg²⁺ plug is pushed out of the NMDA channel.'],
  ['Calcium switches on change', 'Glutamate now opens NMDA receptors and Ca²⁺ floods in. Calcium triggers enzymes that add AMPA receptors and make them more sensitive. A retrograde messenger (a diffusible gas such as nitric oxide) travels back to the presynaptic cell.'],
  ['Potentiated synapse', 'More glutamate is released and there are more AMPA receptors, so the same input now gives a bigger EPSP. With time, synapses can also enlarge or multiply.']];
function ltpSVG(s) {
  const amp = s === 3 ? [70, 102, 198, 230] : [92, 208], glu = s === 0 ? 4 : 12, rnd = BL.rng(7 + s);
  let g = `<path d="M60 0H240V46Q240 74 212 74H88Q60 74 60 46Z" class="lpre"/><path d="M44 190V132Q44 112 66 112H234Q256 112 256 132V190" class="lpost"/>`;
  const ves = s === 3 ? [[96, 36], [128, 50], [162, 34], [196, 50], [214, 26]] : [[108, 38], [150, 30], [192, 40]];
  ves.forEach(([x, y]) => g += `<circle cx="${x}" cy="${y}" r="10" class="lves"/><circle cx="${x - 3}" cy="${y - 2}" r="2" class="lglu"/><circle cx="${x + 3}" cy="${y + 2}" r="2" class="lglu"/>`);
  for (let i = 0; i < glu; i++) g += `<circle cx="${(84 + rnd() * 132).toFixed(1)}" cy="${(80 + rnd() * 24).toFixed(1)}" r="2.6" class="lglu"/>`;
  amp.forEach(x => g += `<rect x="${x - 7}" y="104" width="14" height="22" rx="3" class="lampa"/>`);
  g += `<rect x="141" y="104" width="18" height="24" rx="3" class="lnmda"/><rect x="148" y="104" width="4" height="24" fill="#0a1c22"/>`;
  if (s === 0) g += `<circle cx="150" cy="108" r="5" class="lmg"/>`;
  if (s === 1) g += `<circle cx="170" cy="94" r="5" class="lmg"/><path d="M154 104L165 97" class="larr"/><text x="178" y="92" class="lt">Mg²⁺ out</text>`;
  const na = s === 0 ? [92] : amp;
  na.forEach(x => g += `<path d="M${x} 128V${s === 0 ? 140 : 150}" class="larr na"/>`);
  g += `<text x="${na[0] - 6}" y="${s === 0 ? 152 : 162}" class="lt na">Na⁺</text>`;
  if (s >= 2) g += `<path d="M150 130V156" class="larr ca"/><text x="138" y="170" class="lt ca">Ca²⁺</text>`;
  if (s === 2) g += `<rect x="191" y="150" width="14" height="20" rx="3" class="lampa ghost"/><path d="M198 148V132" class="larr"/><path d="M118 140C108 110 112 86 118 62" class="larr no" stroke-dasharray="4 3"/><text x="99" y="88" class="lt no halo" text-anchor="end">NO (retrograde)</text>`;
  g += `<text x="250" y="186" class="lt r">${['small EPSP', 'reaches −35 mV', 'Ca²⁺ enters', 'bigger EPSP'][s]}</text>`;
  return `<svg viewBox="0 0 300 190" role="img" aria-label="${esc(LTP[s][0] + ': ' + LTP[s][1])}">${g}</svg>`;
}
function ltpHTML(s = 0) {
  return `<div class="seg kltpseg">${LTP.map((x, i) => `<button data-kltp="${i}" class="${i === s ? 'on' : ''}">${i + 1}</button>`).join('')}</div>
    <h4 style="margin-top:10px">${i18(s)}</h4>${ltpSVG(s)}<p>${LTP[s][1]}</p>
    <p class="hint klegend"><i style="background:#6dff8a"></i>AMPA <i style="background:#b08cff"></i>NMDA <i style="background:#9fb3b8"></i>Mg²⁺ <i style="background:#ffcf4a"></i>glutamate</p>`;
}
const i18 = s => `Step ${s + 1}: ${LTP[s][0]}`;
function hydrate(root) {
  root.querySelectorAll('.kfig[data-fig]').forEach(el => { el.innerHTML = figHTML(D.figs[el.dataset.fig]); });
  root.querySelectorAll('.kltp').forEach(el => { el.innerHTML = ltpHTML(0); });
}

/* ---------- brain presets ---------- */
const COVER_VIEW = new Set(['medial']);
function show(p) {
  const B = brain(); if (!B || !p) return;
  const S = BL.S, st = B.st, hi = (p.hi || []).filter(h => S[h]);
  const parts = hi.filter(h => S[h].kind !== 'area'), areas = hi.filter(h => S[h].kind === 'area');
  B.select(null);
  Object.assign(st, { sel: null, iso: null, ghost: null, split: 0, explode: p.explode || 0, cop: 1, drag: false });
  st.hidden.clear();
  st.focus = new Set([...parts, ...areas.map(a => S[a].lobe)]);
  st.hostOnly = new Set(areas.map(a => S[a].lobe).filter(l => !parts.includes(l)));
  st.pathsOn = new Set(p.paths || []);
  B.setMode(p.mode || 'holo');
  const deep = parts.some(h => S[h].cover === 'cortex' || S[h].cover === 'stem');
  if (deep && areas.some(a => !B.AREA_HOST[a]) && !COVER_VIEW.has(p.view)) st.cop = 0.5;
  if (parts.some(h => S[h].cover === 'stem')) st.ghost = 'stem';
  if (p.view) B.view(p.view, undefined, p.zoom || 1); else if (parts[0]) B.focusOn(parts[0]); else B.view('left');
  B.setAreas(areas); st.onlyLit = areas.length > 0;
  hi.forEach(h => BL.app.markExplored && BL.app.markExplored(h));
}
C.show = show;

/* ---------- left panel ---------- */
const keyOf = (u, id) => u + ':' + id;
function renderLeft() {
  const u = U(C.unit), done = u.topics.filter(t => read.has(keyOf(u.id, t.id))).length;
  const best = BL.store.get('best-c351:' + u.id, null);
  const item = (kind, id, t, s, extra = '') => `<button class="kit ${C.cur && C.cur.kind === kind && C.cur.id === id ? 'on' : ''}" data-k${kind}="${keyOf(u.id, id)}"><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span>${extra}</button>`;
  $('course').innerHTML = `<h2>${D.course}</h2>
    <p class="lead">Notes, key studies, testable figures and quizzes for each unit. Everything you open lights up on the brain.</p>
    <div class="seg kunits" role="tablist">${units.map(x => `<button data-kunit="${x.id}" class="${x.id === u.id ? 'on' : ''}" role="tab" aria-selected="${x.id === u.id}">${x.code}</button>`).join('')}</div>
    <h3 class="kname">Unit ${u.code}: ${esc(u.name)}</h3>
    <p class="sub">${esc(u.blurb)}</p>
    <div class="prog"><div style="width:${done / u.topics.length * 100}%"></div></div>
    <p class="sub">Read ${done} of ${u.topics.length} topics</p>
    <section class="grp"><h3>Notes</h3><div class="plist">${u.topics.map(t => item('topic', t.id, t.t, t.s, read.has(keyOf(u.id, t.id)) ? '<span class="ck">✓</span>' : '')).join('')}</div></section>
    <section class="grp"><h3>Key studies</h3><div class="plist">${u.studies.map(s => item('study', s.id, s.who, s.t)).join('')}</div></section>
    <section class="grp"><h3>Testable figures</h3><div class="plist">${u.figs.map((f, i) => item('fig', String(i), f.t, '')).join('')}</div>
      <p class="hint">Every figure showing a study’s results is testable too: each study card has a schematic of its result.</p></section>
    <section class="grp"><h3>Practise</h3><div class="btns">
      <button class="big ex" data-kquiz="${u.id}">Unit ${u.code} quiz</button><button data-kquiz="all">All units mixed</button></div>
      <p class="sub">10 questions: concepts plus find-it-on-the-brain.${best != null ? ` Best for this unit: ${best} of 10.` : ''}</p></section>`;
}

/* ---------- right panel ---------- */
const kick = (u, what) => `<div class="kick"><span class="tag">${D.course} · Unit ${u.code}</span><span class="tag">${what}</span></div>`;
const showBtns = list => list && list.length ? `<div class="acts">${list.map((p, i) => `<button data-kshow="${i}">${esc(p.l || 'Show on the brain')}</button>`).join('')}</div>` : '';
function put(html) {
  const el = $('kinfo'); el.innerHTML = html; hydrate(el);
  el.scrollTop = 0; $('right').scrollTop = 0;
  BL.app.scrollToRight && BL.app.scrollToRight();
}
function welcome() {
  const u = U(C.unit);
  C.cur = null; C.shows = [];
  const S = BL.S, parts = u.loc.filter(id => S[id]);
  const paths = [...new Set(u.topics.flatMap(t => (t.show || []).flatMap(p => p.paths || [])))];
  put(`<div class="info welcome">${kick(u, 'Overview')}<h2>${esc(u.name)}</h2><p class="role">${esc(u.blurb)}</p>
    <h4>In this unit</h4><ol>${u.topics.map(t => `<li><button class="lnk" data-ktopic="${keyOf(u.id, t.id)}">${esc(t.t)}</button></li>`).join('')}</ol>
    <h4>Key structures</h4><div>${parts.map(id => `<button class="chip" data-go="${id}">${esc(S[id].name)}</button>`).join('')}</div>
    ${paths.length ? `<h4>Circuits to watch</h4><div>${paths.map(k => `<button class="chip" data-kpath="${k}"><span class="dot" style="color:${BL.PATH[k].color}"></span>${esc(BL.PATH[k].name)}</button>`).join('')}</div>` : ''}
    <p class="hint">These notes are a study aid written for this site, organized around the unit’s slides. Check details against your own course materials.</p></div>`);
  const B = brain(); if (B) { show({ hi: parts, mode: 'func', view: 'left' }); }
  renderLeft();
}
function openTopic(uid, tid) {
  const u = U(uid), t = u.topics.find(x => x.id === tid); if (!t) return welcome();
  C.unit = u.id; BL.store.set('c351-unit', u.id);
  C.cur = { kind: 'topic', id: t.id }; C.shows = t.show || [];
  read.add(keyOf(u.id, t.id)); BL.store.set('c351-read', [...read]);
  const i = u.topics.indexOf(t), prev = u.topics[i - 1], next = u.topics[i + 1];
  const studies = u.studies.filter(s => s.topic === t.id);
  const figs = u.figs.map((f, k) => [f, k]).filter(([f]) => f.topic === t.id);
  put(`<div class="info">${kick(u, 'Notes')}<h2>${esc(t.t)}</h2>${showBtns(C.shows)}
    ${t.body}
    ${studies.length ? `<h4>Key ${studies.length > 1 ? 'studies' : 'study'}</h4><div class="plist">${studies.map(s => `<button data-kstudy="${keyOf(u.id, s.id)}"><span>${esc(s.who)}<small>${esc(s.t)}</small></span></button>`).join('')}</div>` : ''}
    ${figs.length ? `<h4>Testable ${figs.length > 1 ? 'figures' : 'figure'}</h4><div class="plist">${figs.map(([f, k]) => `<button data-kfig="${keyOf(u.id, k)}"><span>${esc(f.t)}</span></button>`).join('')}</div>` : ''}
    <div class="knav">${prev ? `<button data-ktopic="${keyOf(u.id, prev.id)}">← ${esc(prev.t)}</button>` : '<span></span>'}${next ? `<button data-ktopic="${keyOf(u.id, next.id)}">${esc(next.t)} →</button>` : ''}</div></div>`);
  if (C.shows[0]) show(C.shows[0]); else clearBrain();
  renderLeft();
}
function openStudy(uid, sid) {
  const u = U(uid), s = u.studies.find(x => x.id === sid); if (!s) return welcome();
  C.unit = u.id; C.cur = { kind: 'study', id: s.id }; C.shows = s.show ? [{ l: 'Show the brain areas', ...s.show }] : [];
  const t = u.topics.find(x => x.id === s.topic);
  put(`<div class="info">${kick(u, 'Key study')}<h2>${esc(s.who)}</h2><div class="aka">${esc(s.t)}</div>${showBtns(C.shows)}
    <h4>Research question</h4><p>${esc(s.q)}</p>
    <h4>Method</h4><p>${esc(s.method)}</p>
    <div class="kivdv"><div><h4>Independent variable</h4><p>${esc(s.iv)}</p></div><div><h4>Dependent variable</h4><p>${esc(s.dv)}</p></div></div>
    <h4>Results</h4><ul>${s.res.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    ${s.fig ? `<h4>Results figure</h4>${figHTML(s.fig, s.figNote)}` : ''}
    <div class="box tip"><h4>Conclusion</h4><p>${esc(s.concl)}</p></div>
    ${t ? `<p style="margin-top:12px"><button class="chip" data-ktopic="${keyOf(u.id, t.id)}">← Notes: ${esc(t.t)}</button></p>` : ''}</div>`);
  if (C.shows[0]) show(C.shows[0]); else clearBrain();
  renderLeft();
}
function openFig(uid, k) {
  const u = U(uid), f = u.figs[+k]; if (!f) return welcome();
  C.unit = u.id; C.cur = { kind: 'fig', id: String(k) }; C.shows = f.show ? [f.show] : [];
  const t = f.topic && u.topics.find(x => x.id === f.topic);
  put(`<div class="info">${kick(u, 'Testable figure')}<h2>${esc(f.t)}</h2>${showBtns(C.shows)}${f.body}
    <p class="hint">Described in words for this site; the original images are in your lecture slides.</p>
    ${t ? `<p><button class="chip" data-ktopic="${keyOf(u.id, t.id)}">Open the notes: ${esc(t.t)}</button></p>` : ''}</div>`);
  if (C.shows[0]) show(C.shows[0]); else clearBrain();
  renderLeft();
}
function clearBrain() {
  const B = brain(); if (!B) return;
  B.select(null); B.st.focus = null; B.st.hostOnly = null; B.st.pathsOn.clear(); B.setAreas([]); B.st.ghost = null; B.st.cop = 1; B.st.explode = 0; B.st.onlyLit = false;
}
C.reopen = () => { const c = C.cur; if (!c) return welcome(); ({ topic: openTopic, study: openStudy, fig: openFig })[c.kind](C.unit, c.id); };
C.structure = html => { $('kinfo').innerHTML = `<button class="chip" data-kback="1">← Back to the notes</button>` + html; $('kinfo').scrollTop = 0; $('right').scrollTop = 0; };

/* ---------- quiz list for the shared quiz engine ---------- */
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
C.quizList = uid => {
  const pool = uid === 'all' ? units : [U(uid)], S = BL.S;
  const mc = shuffle(pool.flatMap(u => u.quiz.map(([q, opts, a, why, show]) => ({ type: 'mcq', q, opts, a, why, show: show && S[show] ? show : null, unit: u.code }))));
  const loc = shuffle([...new Set(pool.flatMap(u => u.loc))].filter(id => S[id])).map(id => ({ type: 'loc', id, q: `Find the ${S[id].name.replace(/^(.)/, m => m.toLowerCase())}` }));
  return shuffle([...mc.slice(0, 7), ...loc.slice(0, 3)]);
};
C.unitName = uid => uid === 'all' ? 'PSYC 351D, all units' : `Unit ${U(uid).code}: ${U(uid).name}`;

/* ---------- search (used by the Explore search box) ---------- */
const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
let index = null;
C.search = q => {
  if (!index) index = units.flatMap(u => [...u.topics.map(t => ({ k: 'topic', key: keyOf(u.id, t.id), t: t.t, sub: `PSYC 351D · Unit ${u.code} notes`, txt: plain(t.body) })),
    ...u.studies.map(s => ({ k: 'study', key: keyOf(u.id, s.id), t: s.who, sub: `PSYC 351D · Unit ${u.code} study: ${s.t}`, txt: (s.t + ' ' + s.q + ' ' + s.method + ' ' + s.concl).toLowerCase() }))]);
  return index.filter(x => x.t.toLowerCase().includes(q) || x.txt.includes(q))
    .map(x => ({ sc: x.t.toLowerCase().includes(q) ? 85 : 22 + Math.min(x.txt.split(q).length - 1, 5) * 2, html: `<button data-k${x.k}="${x.key}">${esc(x.t)}<small>${esc(x.sub)}</small></button>` }));
};

/* ---------- view lifecycle ---------- */
C.enter = () => {
  const B = brain(); if (B) C.prev = { mode: B.st.cmode };
  if (C.cur) C.reopen(); else welcome();
};
C.leave = () => {
  const B = brain(); if (!B) return;
  clearBrain(); B.st.medial = false;
  B.st.explode = +$('explode').value / 100; B.st.cop = +$('cop').value / 100;
  if (C.prev) B.setMode(C.prev.mode);
};

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset, go = (fn, key) => {
    const [u, id] = key.split(':'); $('qres').innerHTML = '';
    if (BL.app.view !== 'course') { location.hash = '#course'; setTimeout(() => fn(u, id), 40); } else fn(u, id);
  };
  if (d.kunit) { C.unit = d.kunit; BL.store.set('c351-unit', d.kunit); welcome(); return; }
  if (d.ktopic) return go(openTopic, d.ktopic);
  if (d.kstudy) return go(openStudy, d.kstudy);
  if (d.kfig) return go(openFig, d.kfig);
  if (d.kshow != null) { show(C.shows[+d.kshow]); t.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === t)); return; }
  if (d.kback) { C.reopen(); return; }
  if (d.kpath) { const B = brain(); if (!B) return; const on = !B.st.pathsOn.has(d.kpath); on ? B.st.pathsOn.add(d.kpath) : B.st.pathsOn.delete(d.kpath); t.classList.toggle('on', on); return; }
  if (d.kltp != null) { const box = t.closest('.kltp'); if (box) box.innerHTML = ltpHTML(+d.kltp); return; }
  if (d.kquiz) { const mode = 'c351:' + d.kquiz; location.hash = '#quiz'; setTimeout(() => BL.app.quizStart(mode), 40); }
});
}

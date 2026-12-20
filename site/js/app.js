/* App shell: routing, panels, search, info cards, quiz, cases */
{
const BL = window.BL, $ = id => document.getElementById(id), S = BL.S;
const app = BL.app = { view: 'explore' };
const explored = new Set(BL.store.get('explored', []).filter(id => S[id]));
const narrow = () => window.matchMedia('(max-width:1099px)').matches;
const msg = t => { const m = $('loadmsg'); if (m) m.textContent = t; };
let B, N, Sy, caseOn = null, hot = {};

/* ---------- Mac app download (from the latest GitHub Release) ---------- */
const RELEASE = 'https://github.com/BrownCanadian/brain-hologram-lab/releases/latest/download/';
function setupMac() {
  if (/Electron/.test(navigator.userAgent) || !$('macD')) return; // already inside the Mac app
  $('dlArm').href = RELEASE + 'Brain-Hologram-Lab-arm64.dmg';
  $('dlIntel').href = RELEASE + 'Brain-Hologram-Lab-x64.dmg';
  $('macB').hidden = false;
  app.macOK = !BL.coarse || /Macintosh/.test(navigator.userAgent);
  $('macD').addEventListener('click', e => { if (e.target === $('macD')) $('macD').close(); });
}
function openMac() { const d = $('macD'); d.showModal ? d.showModal() : d.setAttribute('open', ''); }

/* ---------- helpers ---------- */
const chipNT = n => `<button class="chip" data-nt="${n}"><span class="dot" style="color:${BL.NT[n].color}"></span>${BL.NT[n].name}</button>`;
const chipGo = id => S[id] ? `<button class="chip" data-go="${id}">${S[id].name}</button>` : '';
const chipPath = p => `<button class="chip" data-path="${p}"><span class="dot" style="color:${BL.PATH[p].color}"></span>Show the ${BL.PATH[p].name.toLowerCase()}</button>`;
function markExplored(id) {
  if (!S[id] || explored.has(id)) return;
  explored.add(id); BL.store.set('explored', [...explored]); renderProgress(); renderIndex();
}
function renderProgress() {
  const n = explored.size, t = BL.IDS.length;
  $('progbar').style.width = (n / t * 100) + '%';
  $('progtxt').textContent = `Explored ${n} of ${t}` + (n === t ? ' — every structure!' : '');
}
function scrollToRight() {
  if (!narrow()) return;
  const r = $('right').getBoundingClientRect(), stageB = $('stage').getBoundingClientRect().bottom;
  if (r.top < stageB - 4 || r.top > window.innerHeight - 120) window.scrollBy({ top: r.top - stageB - 8, behavior: BL.reduced ? 'auto' : 'smooth' });
}

/* ---------- info cards ---------- */
function infoHTML(id) {
  const s = S[id], B = BL.brain;
  const tags = s.sys.map(k => `<span class="tag">${BL.SYS[k].name}</span>`).join('') + (s.kind === 'area' ? `<span class="tag">Part of the ${S[s.lobe].name.toLowerCase()}</span>` : '');
  const side = s.side === 'l' ? '<p class="hint">Shown on the left hemisphere, where it is in most people.</p>' : '';
  const acts = s.kind === 'area'
    ? `<button data-act="focus">Fly to it</button><button data-act="lobe">Open the ${S[s.lobe].name.toLowerCase()}</button>`
    : `<button data-act="focus">Fly to it</button><button data-act="iso">${B.st.iso === id ? 'Show everything' : 'Isolate'}</button><button data-act="hide">Hide</button>`;
  return `<div class="info" data-id="${id}">
    <div class="kick">${tags}</div>
    <h2>${s.name}</h2>${s.aka ? `<div class="aka">${s.aka}</div>` : ''}
    <p class="role">${s.role}</p>${side}
    <div class="acts">${acts}</div>
    <h4>Where it is</h4><p>${s.where}</p>
    <h4>What it does</h4><ul>${s.does.map(d => `<li>${d}</li>`).join('')}</ul>
    <h4>If it’s damaged</h4><p>${s.damage}</p>
    <h4>Linked disorders</h4><ul>${s.disorders.map(d => `<li>${d}</li>`).join('')}</ul>
    <div class="box"><h4 style="margin-top:0">Classic study</h4><p>${s.study}</p></div>
    ${s.nts.length ? `<h4>Chemistry</h4><div>${s.nts.map(chipNT).join('')}</div><p class="hint">Opens that transmitter in the Synapse lab.</p>` : ''}
    ${(s.paths || []).length ? `<h4>See it in action</h4><div>${s.paths.map(chipPath).join('')}</div>` : ''}
    <h4>Connected to</h4><div>${s.links.map(chipGo).join('')}</div>
    <div class="box tip"><h4>Exam tip</h4><p>${s.tip}</p></div>
  </div>`;
}
function welcomeHTML() {
  return `<div class="info welcome">
    <h2>Pick a structure to dissect</h2>
    <p class="role">Click any glowing part of the hologram, or search for one by name or function.</p>
    <ol>
      <li>Drag to rotate. Scroll or pinch to zoom. Right-drag or two fingers to pan.</li>
      <li>Use Explode, Split hemispheres and Slice to look inside.</li>
      <li>Switch on a chemical pathway to watch dopamine or serotonin flow.</li>
      <li>Turn on Move parts, or try the Rebuild challenge.</li>
    </ol>
    <h4>Good places to start</h4>
    <div>${['hippocampus', 'amygdala', 'pfc', 'vta', 'thalamus', 'cerebellum', 'broca', 'callosum'].map(chipGo).join('')}</div>
    <h4>Watch chemistry flow</h4>
    <div>${['dopamine', 'serotonin', 'visual', 'motor'].map(chipPath).join('')}</div>
    ${app.macOK ? '<h4>Take it offline</h4><div><button class="chip" data-mac="1">Get the Mac app</button></div>' : ''}
  </div>`;
}
function pathHTML(key) {
  const p = BL.PATH[key];
  return `<div class="info">
    <div class="kick"><span class="tag">Pathway</span></div>
    <h2><span class="dot" style="color:${p.color};display:inline-block;margin-right:10px;vertical-align:middle"></span>${p.name}${p.nt ? ' pathways' : ''}</h2>
    <p class="role">${p.text}</p>
    <ul>${p.tracts.map(t => `<li><b>${t[0]}:</b> ${t[1]}</li>`).join('')}</ul>
    <h4>Starts in</h4><div>${p.src.map(chipGo).join('')}</div>
    ${p.nt ? `<h4>At the synapse</h4><div>${chipNT(p.nt)}</div>` : ''}
    <p class="hint">The cortex turns see-through while a pathway is on. Particles show the direction signals travel.</p>
  </div>`;
}
function renderInfo(id) {
  const el = $('info');
  el.innerHTML = id && S[id] ? infoHTML(id) : welcomeHTML();
  el.scrollTop = 0; $('right').scrollTop = 0;
}

/* ---------- selection ---------- */
function select(id, how) {
  B.st.iso = B.st.iso && B.st.iso !== id ? null : B.st.iso;
  if (!id) { B.select(null); if (app.view === 'explore') renderInfo(null); hud(); return; }
  B.select(id, { fly: how !== 'click' });
  markExplored(id);
  if (app.view === 'cases') { $('cinfo').innerHTML = `<button class="chip" data-back="1">← Back to the case</button>` + infoHTML(id); }
  else if (app.view === 'course') BL.course.structure(infoHTML(id));
  else renderInfo(id);
  if (how !== 'click' || narrow()) scrollToRight();
  hud();
}
app.select = select;
app.markExplored = markExplored;
app.scrollToRight = scrollToRight;

/* ---------- index and search ---------- */
function renderIndex() {
  const g = {};
  BL.IDS.forEach(id => (g[S[id].sys[0]] || (g[S[id].sys[0]] = [])).push(id));
  const open = [...document.querySelectorAll('#index details[open]')].map(d => d.dataset.k);
  $('index').innerHTML = Object.keys(BL.SYS).filter(k => g[k]).map(k => `<details data-k="${k}" ${open.includes(k) || (!open.length && k === 'cortex') ? 'open' : ''}><summary>${BL.SYS[k].full}</summary>
    ${g[k].map(id => `<button class="it" data-go="${id}">${S[id].name}${explored.has(id) ? '<span class="ck">✓ seen</span>' : ''}</button>`).join('')}</details>`).join('');
}
function search(q) {
  q = q.trim().toLowerCase();
  const out = $('qres');
  if (q.length < 2) { out.innerHTML = ''; return; }
  const res = [];
  for (const id of BL.IDS) {
    const s = S[id], name = (s.name + ' ' + (s.aka || '')).toLowerCase();
    const body = [s.role, s.where, ...s.does, ...s.disorders, s.study, s.tip, ...s.nts].join(' ').toLowerCase();
    const hits = body.split(q).length - 1;
    let sc = name.startsWith(q) ? 100 : name.includes(q) ? 80 : hits ? 30 + Math.min(hits, 6) * 4 + (s.role.toLowerCase().includes(q) ? 12 : 0) : 0;
    if (sc) res.push({ sc, html: `<button data-go="${id}">${s.name}<small>${s.role}</small></button>` });
  }
  for (const k in BL.NT) if (BL.NT[k].name.toLowerCase().includes(q) || BL.NT[k].abbr.toLowerCase() === q) {
    res.push({ sc: 95, html: `<button data-nt="${k}">${BL.NT[k].name} at the synapse<small>Open the Synapse lab</small></button>` });
    if (BL.PATH[k]) res.push({ sc: 96, html: `<button data-path="${k}">${BL.PATH[k].name} pathways<small>Watch it flow through the brain</small></button>` });
  }
  if (BL.course) res.push(...BL.course.search(q));
  for (const c of BL.CASES) if ((c.name + ' ' + c.text).toLowerCase().includes(q)) res.push({ sc: c.name.toLowerCase().includes(q) ? 90 : 20, html: `<button data-case="${c.id}">${c.name}<small>Case file · ${c.sub}</small></button>` });
  res.sort((a, b) => b.sc - a.sc);
  out.innerHTML = res.slice(0, 8).map(r => r.html).join('') || '<button disabled>No matches yet<small>Try a function like “fear” or “movement”</small></button>';
}

/* ---------- explore controls ---------- */
function renderSys() {
  const st = B.st;
  $('sysf').innerHTML = [['all', 'Everything'], ...Object.entries(BL.SYS).map(([k, v]) => [k, v.name])].map(([k, n]) => `<button data-sys="${k}" class="${st.sys === k ? 'on' : ''}">${n}</button>`).join('') +
    (st.sys !== 'all' ? `<p class="sub" style="width:100%">${BL.SYS[st.sys].blurb}</p>` : '');
}
function renderPaths() {
  $('paths').innerHTML = Object.entries(BL.PATH).map(([k, p]) => `<button data-path="${k}" class="${B.st.pathsOn.has(k) ? 'on' : ''}"><span class="dot" style="color:${p.color}"></span><span>${p.name}<small>${p.short}</small></span></button>`).join('');
}
function togglePath(k, force) {
  const st = B.st, on = force ?? !st.pathsOn.has(k);
  if (on) { st.pathsOn.add(k); if (st.explode || st.split) { st.explode = 0; st.split = 0; $('explode').value = 0; $('split').value = 0; } if (app.view === 'explore') { $('info').innerHTML = pathHTML(k); scrollToRight(); } }
  else st.pathsOn.delete(k);
  renderPaths(); hud();
}
function setSeg(id, attr, val) { document.querySelectorAll(`#${id} button`).forEach(b => b.classList.toggle('on', b.dataset[attr] === String(val))); }
function hud() {
  const st = B.st, h = [];
  if (app.view === 'explore' || app.view === 'cases') {
    if (st.puzzle) {
      const p = st.puzzle, done = p.placed >= p.total;
      h.push(`<div class="pill ${done ? 'ok' : ''}">${done ? `Rebuilt in ${Math.round((performance.now() - p.t0) / 1000)} s. Nice work.` : `Drag each part home: ${p.placed} of ${p.total} placed`}<button data-hud="endpuzzle">${done ? 'Done' : 'Give up'}</button></div>`);
      if (!done && p.placed === 0) h.push(`<div class="pill">Tip: place deep parts before the lobes</div>`);
    } else if (st.drag) h.push(`<div class="pill">Move mode: drag any part<button data-hud="snap">Snap back</button><button data-hud="nodrag">Done</button></div>`);
    if (st.iso) h.push(`<div class="pill">Isolated: ${S[st.iso].name}<button data-hud="noiso">Show everything</button></div>`);
    if (st.hidden.size) h.push(`<div class="pill">${st.hidden.size} hidden<button data-hud="unhide">Show</button></div>`);
    if (st.medial) h.push(`<div class="pill">Right hemisphere hidden to show the midline<button data-hud="nomedial">Show it</button></div>`);
  }
  $('hud').innerHTML = h.join('');
}
app.hud = hud;
function resetAll() {
  const st = B.st;
  B.puzzleEnd(); B.resetParts();
  Object.assign(st, { sys: 'all', explode: 0, split: 0, cop: 1, drag: false, iso: null, focus: null, ghost: null, medial: false, sel: null });
  st.hidden.clear(); st.pathsOn.clear();
  B.setSlice('none', 0.5); $('slicew').hidden = true; setSeg('slice', 's', 'none');
  ['explode', 'split'].forEach(i => $(i).value = 0); $('cop').value = 100;
  $('dragT').classList.remove('on');
  B.setMode('holo'); setSeg('cmode', 'm', 'holo');
  B.select(null); renderSys(); renderPaths(); renderInfo(null); B.view('start'); hud();
}

/* ---------- neuron view ---------- */
function neuronInfo(id) {
  const p = id && BL.NPART[id];
  $('ninfo').innerHTML = p ? `<div class="info"><h3>${p.name}</h3><p>${p.text}</p>${id === 'terminal' || id === 'next' ? '<button class="chip" data-href="#synapse">Open the Synapse lab</button>' : ''}</div>`
    : `<div class="info"><h3>Parts of a neuron</h3><p class="hint">Click any part of the neuron to learn what it does.</p></div>`;
}
function neuronStats() {
  const s = N.sim, ch = N.chan();
  $('nStats').innerHTML = `<div class="stat"><b>${Math.round(s.V)} mV</b><span>Membrane potential</span></div><div class="stat"><b>${s.count}</b><span>Action potentials fired</span></div>
    <div class="stat"><b>${N.rate()} Hz</b><span>Firing rate (simulated)</span></div><div class="stat"><b>${s.myelin ? 'Up to 120' : 'About 1'} m/s</b><span>Conduction speed</span></div>`;
  const lab = { open: 'open', closed: 'closed', inact: 'inactivated' };
  $('chan').innerHTML = `<span class="${ch.na === 'open' ? 'open' : ch.na === 'inact' ? 'inact' : ''}">Na⁺ channels: ${lab[ch.na]}</span><span class="${ch.k === 'open' ? 'open' : ''}">K⁺ channels: ${lab[ch.k]}</span><span>Na⁺/K⁺ pump: working</span>`;
}

/* ---------- synapse view ---------- */
function renderNT() {
  const s = Sy.s, nt = BL.NT[s.nt];
  $('ntPick').innerHTML = Object.entries(BL.NT).map(([k, v]) => `<button data-ntpick="${k}" class="${k === s.nt ? 'on' : ''}"><span class="dot" style="color:${v.color};display:inline-block;margin-right:6px"></span>${v.name}</button>`).join('');
  $('drugPick').innerHTML = nt.drugs.map(d => { const x = BL.DRUG[d]; return `<button data-drug="${d}" class="${s.drugs.has(d) ? 'on' : ''}"><span>${x.name}<small>${x.cls}</small></span></button>`; }).join('');
  const drugs = [...s.drugs].map(d => BL.DRUG[d]);
  $('sinfo').innerHTML = `<div class="info">
    <div class="kick"><span class="tag">${nt.eff > 0 ? 'Mostly excitatory' : 'Mostly inhibitory'}</span><span class="tag">${nt.iono ? 'Ion-channel receptors' : 'G-protein receptors'}</span></div>
    <h2><span class="dot" style="color:${nt.color};display:inline-block;margin-right:10px;vertical-align:middle"></span>${nt.name}</h2>
    <p class="role">${nt.type}</p>
    <h4>Steps of transmission</h4>
    <ol class="steps" id="steps">${BL.SYNSTEPS.map((t, i) => `<li data-s="${i + 1}" class="${s.step === i + 1 ? 'on' : ''}">${t}</li>`).join('')}</ol>
    ${drugs.map(d => `<div class="box drugcard"><h4 style="margin-top:0;color:var(--acc)">${d.name}: ${d.cls.toLowerCase()}</h4><p>${d.how}</p><p class="hint">${d.use}</p></div>`).join('')}
    <h4>What it does</h4><ul>${nt.does.map(d => `<li>${d}</li>`).join('')}</ul>
    <h4>Too little</h4><p>${nt.low}</p>
    <h4>Too much</h4><p>${nt.high}</p>
    <h4>How it is cleared</h4><p>${nt.clearText}</p>
    <h4>Made from</h4><p>${nt.made}</p>
    <h4>Where it comes from</h4><p>${nt.src}</p>
    <h4>Receptors</h4><p>${nt.receptors}</p>
    ${BL.PATH[s.nt] ? `<div>${chipPath(s.nt)}</div>` : ''}
    <div class="box tip"><h4>Agonist or antagonist?</h4><p>Agonists boost a transmitter’s effect (mimicking it, releasing more, or blocking its removal). Antagonists reduce it (blocking receptors or release). Try a drug and watch the cleft and the response trace change.</p></div>
  </div>`;
}
function synStats(s) {
  const nt = BL.NT[Sy.s.nt], up = nt.clear === 'reuptake';
  $('sStats').innerHTML = `<div class="stat"><b>${s.cleft}</b><span>Molecules in the cleft</span></div><div class="stat"><b>${s.active} of 6</b><span>Receptors bound</span></div>
    <div class="stat"><b>${s.psp > 0.05 ? '+' : ''}${s.psp.toFixed(1)}</b><span>Response (${nt.eff > 0 ? 'EPSP' : 'IPSP'} size)</span></div><div class="stat"><b>${s.rel}</b><span>Released so far</span></div>
    <div class="stat"><b>${up ? s.reup : s.enz}</b><span>${up ? 'Taken back up' : 'Broken down by enzyme'}</span></div><div class="stat"><b>${s.diff}</b><span>Diffused away</span></div>`;
}
function openNT(k) { Sy.setNT(k); renderNT(); location.hash = '#synapse'; }

/* ---------- quiz ---------- */
const Q = { list: [], i: 0, score: 0, tries: 0, done: false, miss: [], mode: 'mixed' };
const quizLabels = on => { B.st.labels = on && $('labelsT').classList.contains('on'); };
const quizSide = () => `<div class="info welcome"><h2>How the quiz works</h2><p class="role">Answer on the left. After each answer, the structure lights up here with its full profile.</p><ul><li>Find-it questions: click the structure on the hologram. You get two tries.</li><li>Labels are hidden until you answer.</li><li>Drag to rotate if a structure is hidden behind another.</li></ul></div>`;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function quizMenu() {
  B.on.pick = null; B.st.focus = null; B.st.ghost = null; quizLabels(true);
  const best = BL.store.get('best', null);
  $('quiz').innerHTML = `<h2>Test yourself</h2><p class="lead">Ten questions per round. Find structures on the hologram or answer concept questions on neurons, transmitters, drugs and famous cases.</p>
    <div class="plist">
      <button data-qmode="mixed" class="big"><span>Mixed round<small>Half find-it-in-3D, half concepts</small></span></button>
      <button data-qmode="locate" class="big"><span>Find it in 3D<small>Click the right structure on the brain</small></span></button>
      <button data-qmode="mcq" class="big"><span>Concepts<small>Functions, action potentials, drugs, cases</small></span></button>
    </div>${best != null ? `<p class="sub">Your best round: ${best} of 10</p>` : ''}
    <h3 style="margin-top:22px">${BL.C351.course} units</h3>
    <div class="btns sm">${BL.C351.units.map(u => `<button data-qmode="c351:${u.id}">${u.code}</button>`).join('')}<button data-qmode="c351:all">All</button></div>
    <p class="sub">Concept questions from your unit notes, plus find-it-on-the-brain.</p>`;
  $('info').innerHTML = quizSide();
}
const bestKey = () => Q.mode.startsWith('c351:') ? 'best-' + Q.mode : 'best';
function quizStart(mode) {
  Q.mode = mode; Q.i = 0; Q.score = 0; Q.miss = []; Q.done = false;
  const loc = shuffle(BL.LOCATE.slice()).map(([id, q]) => ({ type: 'loc', id, q }));
  const mc = shuffle(BL.MCQ.slice()).map(([q, opts, a, why, show]) => ({ type: 'mcq', q, opts, a, why, show }));
  Q.list = mode.startsWith('c351:') ? BL.course.quizList(mode.slice(5)) : mode === 'locate' ? loc.slice(0, 10) : mode === 'mcq' ? mc.slice(0, 10) : shuffle([...loc.slice(0, 5), ...mc.slice(0, 5)]);
  quizShow();
}
function quizShow() {
  const q = Q.list[Q.i], st = B.st; Q.tries = 0; Q.answered = false;
  st.sel = null; st.focus = null; st.ghost = null; st.iso = null; B.select(null);
  B.setAreas([]); quizLabels(q.type !== 'loc');
  const head = `<div class="qmeta"><span>${Q.mode.startsWith('c351:') ? BL.course.unitName(Q.mode.slice(5)) + ' · ' : ''}Question ${Q.i + 1} of ${Q.list.length}</span><span>Score ${Q.score}</span></div>`;
  if (q.type === 'loc') {
    const s = S[q.id], deep = s.cover === 'cortex' || s.cover === 'stem';
    st.explode = 0; st.split = 0; st.cop = deep ? 0.15 : 1; $('cop').value = Math.round(st.cop * 100); $('explode').value = 0; $('split').value = 0;
    st.sys = 'all'; st.pathsOn.clear(); B.setMode('holo'); setSeg('cmode', 'm', 'holo');
    if (s.cover === 'stem') st.ghost = 'stem';
    if (q.id === 'cingulate' || B.AREA_HOST[q.id] === 'cingulate') { st.split = 0.8; st.cop = 1; }
    $('quiz').innerHTML = `<div class="qcard">${head}<div class="locate">${q.q}</div><p class="hint">Click it on the hologram. ${deep ? 'The cortex has been made see-through for you.' : ''} ${q.id === 'cingulate' || q.id === 'acc' ? 'The hemispheres have been pulled apart.' : ''}</p><div id="qfb"></div><div class="btns"><button data-q="skip">Show me</button></div></div>`;
    B.on.pick = h => {
      if (Q.answered || !h) return !!h;
      const got = h.area && B.AREA_IDS[h.area] === q.id ? q.id : h.part.base;
      if (got === q.id || (S[q.id].kind === 'area' && h.area && B.AREA_IDS[h.area] === q.id)) { quizAnswer(true); }
      else {
        Q.tries++;
        const name = h.area && S[B.AREA_IDS[h.area]] && S[q.id].kind === 'area' ? S[B.AREA_IDS[h.area]].name : (S[h.part.base] ? S[h.part.base].name : 'that');
        if (Q.tries >= 2) quizAnswer(false, `That’s the ${name}. Here is the right one.`);
        else $('qfb').innerHTML = `<div class="fb bad">That’s the ${name}. Try once more.</div>`;
      }
      return true;
    };
  } else {
    B.on.pick = () => false;
    $('quiz').innerHTML = `<div class="qcard">${head}<h2>${q.q}</h2><div class="qopts">${q.opts.map((o, i) => `<button data-opt="${i}">${o}</button>`).join('')}</div><div id="qfb"></div></div>`;
  }
  $('info').innerHTML = quizSide();
}
function quizAnswer(ok, note) {
  const q = Q.list[Q.i]; Q.answered = true; quizLabels(true);
  if (ok) Q.score++; else Q.miss.push(q);
  const id = q.type === 'loc' ? q.id : q.show;
  let fb = '';
  if (q.type === 'loc') fb = ok ? `<div class="fb good">Correct: ${S[q.id].name}.</div>` : `<div class="fb bad">${note || 'Here it is.'}</div>`;
  else {
    document.querySelectorAll('[data-opt]').forEach(b => { const i = +b.dataset.opt; b.disabled = true; if (i === q.a) b.classList.add('right'); });
    fb = `<div class="fb ${ok ? 'good' : 'bad'}">${ok ? 'Correct.' : 'Not quite.'} ${q.why}</div>`;
  }
  $('qfb').innerHTML = fb;
  const btns = $('quiz').querySelector('.btns'); if (btns) btns.remove();
  $('qfb').insertAdjacentHTML('afterend', `<div class="btns"><button data-q="next" class="big ex">${Q.i + 1 < Q.list.length ? 'Next question' : 'See my score'}</button></div>`);
  if (id) { B.select(id, { fly: true }); B.flash(id); markExplored(id); renderInfo(id); }
  else if (Q.mode.startsWith('c351:')) $('info').innerHTML = `<div class="info"><div class="kick"><span class="tag">${BL.C351.course} · Unit ${q.unit}</span></div><h2>Why</h2><p class="role">${q.why}</p><div><button class="chip" data-href="#course">Open the unit notes</button></div></div>`;
  else $('info').innerHTML = `<div class="info"><h2>Neuron and synapse</h2><p class="role">${q.why}</p><div><button class="chip" data-href="#neuron">Open the Neuron lab</button><button class="chip" data-href="#synapse">Open the Synapse lab</button></div></div>`;
  scrollToRight();
}
app.quizStart = quizStart;
function quizEnd() {
  B.on.pick = null; B.st.cop = 1; $('cop').value = 100; B.st.ghost = null; B.st.split = 0; quizLabels(true);
  const best = Math.max(BL.store.get(bestKey(), 0) || 0, Q.score); BL.store.set(bestKey(), best);
  const verdict = Q.score >= 9 ? 'Exam ready.' : Q.score >= 7 ? 'Solid. Review the misses below.' : Q.score >= 5 ? 'Getting there.' : 'Worth another lap through Explore.';
  $('quiz').innerHTML = `<div class="qcard"><div class="score">${Q.score}/10</div><p class="role">${verdict}</p><p class="sub">Best round: ${best} of 10</p>
    ${Q.miss.length ? `<h4>Review these</h4><ul>${Q.miss.map(m => `<li>${m.type === 'loc' ? m.q : m.q} <b>${m.type === 'loc' ? S[m.id].name : m.opts[m.a]}</b></li>`).join('')}</ul>` : ''}
    <div class="btns"><button data-qmode="${Q.mode}" class="big ex">Play again</button><button data-q="menu">Change mode</button>${Q.mode.startsWith('c351:') ? '<button data-href="#course">Back to the notes</button>' : ''}</div></div>`;
}

/* ---------- cases ---------- */
function renderCases() {
  $('caseList').innerHTML = BL.CASES.map(c => `<button class="case ${caseOn === c.id ? 'on' : ''}" data-case="${c.id}"><b>${c.name}</b><small>${c.sub}</small></button>`).join('');
}
function openCase(id) {
  const c = BL.CASES.find(x => x.id === id); if (!c) return;
  caseOn = id; const st = B.st;
  st.focus = new Set([...c.hi, ...c.hi.filter(h => S[h].kind === 'area').map(h => S[h].lobe)]); st.pathsOn = new Set(c.paths || []); st.sel = null; st.iso = null; st.ghost = null; st.explode = 0; st.split = 0; st.cop = 1; B.select(null);
  B.setAreas(c.hi.filter(h => S[h].kind === 'area'));
  B.setMode('holo'); setSeg('cmode', 'm', 'holo');
  $('cinfo').innerHTML = `<div class="info"><div class="kick"><span class="tag">${c.sub}</span></div><h2>${c.name}</h2><p class="role">${c.text}</p>
    <div class="box tip"><h4>Takeaway</h4><p>${c.take}</p></div>
    <h4>Lit up on the brain</h4><div>${c.hi.map(chipGo).join('')}</div>
    ${c.nts ? `<h4>Chemistry</h4><div>${c.nts.map(chipNT).join('')}</div>` : ''}
    ${(c.paths || []).length ? `<p class="hint">Pathway shown: ${c.paths.map(p => BL.PATH[p].name.toLowerCase()).join(', ')}.</p>` : ''}</div>`;
  renderCases();
  const first = c.hi[0];
  if (S[first].kind === 'area') { B.view(S[first].side === 'l' || c.id === 'gage' ? 'left' : 'right'); }
  else B.focusOn(first);
  B.st.focus.forEach(h => markExplored(h));
  scrollToRight();
}
function caseWelcome() {
  $('cinfo').innerHTML = `<div class="info welcome"><h2>Brains that changed psychology</h2><p class="role">Each case lights up the structures involved. Click a lit structure for its full profile.</p><p class="hint">Start with H.M. or Phineas Gage: they are on almost every intro exam.</p></div>`;
}

/* ---------- routing ---------- */
const VIEWS = ['explore', 'neuron', 'synapse', 'quiz', 'cases', 'course'];
let statTimer = 0;
function setView(v) {
  if (!VIEWS.includes(v)) v = 'explore';
  const prev = app.view; app.view = v;
  document.body.dataset.view = v;
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  document.querySelectorAll('.pv').forEach(p => p.hidden = !p.dataset.v.split(' ').includes(v));
  $('tip').hidden = true;
  document.querySelectorAll('#labels .lb').forEach(l => l.style.display = 'none');
  if (!B) return;
  if (prev === 'cases' && v !== 'cases') { B.st.focus = null; B.st.pathsOn.clear(); renderPaths(); caseOn = null; B.setAreas([]); }
  if (prev === 'course' && v !== 'course') BL.course.leave();
  if (prev === 'quiz' && v !== 'quiz') { B.on.pick = null; B.st.cop = +$('cop').value / 100; B.st.ghost = null; quizLabels(true); }
  if (v !== 'explore' && (B.st.puzzle || B.st.drag)) { if (B.st.puzzle) { B.puzzleEnd(); B.view('start'); } B.st.drag = false; $('dragT').classList.remove('on'); }
  clearInterval(statTimer);
  if (v === 'synapse') { BL.core.use(null); renderNT(); Sy.start(); }
  else { Sy.stop(); }
  if (v === 'neuron') { BL.core.use('neuron'); neuronStats(); statTimer = setInterval(neuronStats, 200); }
  if (['explore', 'quiz', 'cases', 'course'].includes(v)) BL.core.use('brain');
  if (v === 'explore') { renderInfo(B.st.sel); }
  if (v === 'quiz') quizMenu();
  if (v === 'cases') { renderCases(); caseWelcome(); }
  if (v === 'course' && prev !== 'course') BL.course.enter();
  hud();
  requestAnimationFrame(() => BL.core.resize());
  hot.view = v;
}
window.addEventListener('hashchange', () => setView(location.hash.slice(1)));

/* ---------- events ---------- */
function bind() {
  document.addEventListener('click', e => {
    const t = e.target.closest('button,[data-href]'); if (!t) return;
    const d = t.dataset;
    if (d.href) { location.hash = d.href; return; }
    if (d.mac || t.id === 'macB') { openMac(); return; }
    if (d.macclose) { $('macD').close(); return; }
    if (d.go) { if (!['explore', 'cases', 'quiz', 'course'].includes(app.view)) location.hash = '#explore'; $('qres').innerHTML = ''; select(d.go, 'list'); return; }
    if (d.nt) { $('qres').innerHTML = ''; openNT(d.nt); return; }
    if (d.path) { $('qres').innerHTML = ''; if (app.view !== 'explore') location.hash = '#explore'; togglePath(d.path, true); return; }
    if (d.case) { $('qres').innerHTML = ''; if (app.view !== 'cases') location.hash = '#cases'; setTimeout(() => openCase(d.case), 30); return; }
    if (d.back) { openCase(caseOn); return; }
    if (d.sys) { B.st.sys = d.sys; renderSys(); return; }
    if (d.m) { B.setMode(d.m); setSeg('cmode', 'm', d.m); return; }
    if (d.s) {
      setSeg('slice', 's', d.s); $('slicew').hidden = d.s === 'none';
      B.setSlice(d.s, +$('slicepos').value / 100); if (d.s !== 'none') B.sliceView(d.s); return;
    }
    if (d.cam) { B.view(d.cam); hud(); return; }
    if (d.act) {
      const id = t.closest('.info').dataset.id;
      if (d.act === 'focus') { S[id].kind === 'area' ? B.select(id, { fly: true }) : B.focusOn(id); }
      if (d.act === 'iso') { B.st.iso = B.st.iso === id ? null : id; t.textContent = B.st.iso ? 'Show everything' : 'Isolate'; }
      if (d.act === 'hide') { B.st.hidden.add(id); B.st.sel = null; renderInfo(null); }
      if (d.act === 'lobe') select(S[id].lobe, 'list');
      hud(); return;
    }
    if (d.hud) {
      const st = B.st;
      if (d.hud === 'snap') B.resetParts();
      if (d.hud === 'nodrag') { st.drag = false; $('dragT').classList.remove('on'); }
      if (d.hud === 'noiso') st.iso = null;
      if (d.hud === 'unhide') st.hidden.clear();
      if (d.hud === 'nomedial') st.medial = false;
      if (d.hud === 'endpuzzle') { B.puzzleEnd(); st.drag = false; $('dragT').classList.remove('on'); B.view('start'); }
      hud(); if (app.view === 'explore') renderInfo(st.sel); return;
    }
    if (d.ntpick) { Sy.setNT(d.ntpick); renderNT(); return; }
    if (d.drug) { Sy.toggleDrug(d.drug); renderNT(); return; }
    if (d.r != null && t.closest('#sAuto')) { Sy.s.auto = +d.r; setSeg('sAuto', 'r', d.r); return; }
    if (d.my != null) { N.sim.myelin = d.my === '1'; setSeg('nMy', 'my', d.my); return; }
    if (d.qmode) { quizStart(d.qmode); return; }
    if (d.opt != null) { if (Q.answered) return; const q = Q.list[Q.i], ok = +d.opt === q.a; if (!ok) t.classList.add('wrong'); quizAnswer(ok); return; }
    if (d.q === 'next') { Q.i++; Q.i < Q.list.length ? quizShow() : quizEnd(); return; }
    if (d.q === 'skip') { quizAnswer(false, `Here is the ${S[Q.list[Q.i].id].name}.`); return; }
    if (d.q === 'menu') { quizMenu(); return; }
    switch (t.id) {
      case 'dragT': B.st.drag = !B.st.drag; t.classList.toggle('on', B.st.drag); if (B.st.drag && B.st.cop < 0.5) { B.st.cop = 1; $('cop').value = 100; } hud(); break;
      case 'puzzleB': B.puzzleStart(); B.st.sel = null; renderInfo(null); hud(); break;
      case 'labelsT': B.st.labels = !B.st.labels; t.classList.toggle('on', B.st.labels); break;
      case 'spinT': B.st.spin = !B.st.spin; t.classList.toggle('on', B.st.spin); break;
      case 'glowT': BL.core.glow = !BL.core.glow; t.classList.toggle('on', BL.core.glow); break;
      case 'resetB': resetAll(); break;
      case 'nEx': N.input(8); break;
      case 'nIn': N.input(-6); break;
      case 'nSt': N.input(26); break;
      case 'nLab': N.labels = !N.labels; t.classList.toggle('on', N.labels); break;
      case 'toSyn': location.hash = '#synapse'; break;
      case 'sFire': Sy.fire(); break;
      case 'sLab': Sy.s.labels = !Sy.s.labels; t.classList.toggle('on', Sy.s.labels); break;
      case 'sReset': Sy.reset(); break;
    }
  });
  $('explode').addEventListener('input', e => B.st.explode = e.target.value / 100);
  $('split').addEventListener('input', e => B.st.split = e.target.value / 100);
  $('cop').addEventListener('input', e => { B.st.cop = e.target.value / 100; B.st.ghost = null; });
  $('slicepos').addEventListener('input', e => B.setSlice(B.st.slice, e.target.value / 100));
  $('nDrive').addEventListener('input', e => N.sim.drive = +e.target.value);
  $('nSpeed').addEventListener('input', e => N.sim.speed = +e.target.value);
  const q = $('q');
  q.addEventListener('input', () => search(q.value));
  q.addEventListener('keydown', e => {
    const items = [...$('qres').querySelectorAll('button:not([disabled])')];
    if (!items.length) return;
    let i = items.findIndex(b => b.classList.contains('on'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items.forEach(b => b.classList.remove('on')); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items[i].classList.add('on'); }
    if (e.key === 'Enter') { e.preventDefault(); (items[i] || items[0]).click(); q.blur(); }
    if (e.key === 'Escape') $('qres').innerHTML = '';
  });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.srch')) $('qres').innerHTML = ''; });
  $('ideas').innerHTML = BL.IDEAS.map(([t, p], i) => `<details ${i === 2 ? 'open' : ''}><summary>${t}</summary><p>${p}</p></details>`).join('');
}

/* ---------- boot ---------- */
function start(data) {
  hot = data || {};
  if (typeof THREE === 'undefined' || !THREE.OrbitControls || !THREE.EffectComposer) { msg('Couldn’t load the 3D engine. Check your connection and reload the page.'); return; }
  bind(); setupMac();
  if (!BL.core.init()) {
    msg('This device can’t show WebGL 3D. The Synapse lab still works.');
    Sy = BL.synapse; Sy.init(); setTimeout(() => { $('loader').classList.add('done'); location.hash = '#synapse'; setView('synapse'); }, 1200);
    return;
  }
  $('glowT').classList.toggle('on', BL.core.glow);
  msg('Folding the cortex…');
  setTimeout(() => {
    B = BL.brain; B.init(); B.view('start', 0.01);
    B.on.select = (id, how) => { if (app.view === 'quiz' && !Q.answered) return; select(id, how); };
    B.on.puzzle = () => hud();
    B.on.explode = v => { B.st.explode = v; $('explode').value = Math.round(v * 100); };
    msg('Growing a neuron…');
    setTimeout(() => {
      N = BL.neuron; N.init(); N.onSelect = id => neuronInfo(id); neuronInfo(null);
      Sy = BL.synapse; Sy.init();
      Sy.onStep = n => document.querySelectorAll('#steps li').forEach(li => li.classList.toggle('on', +li.dataset.s === n));
      Sy.onStats = synStats; synStats({ cleft: 0, active: 0, psp: 0, rel: 0, reup: 0, enz: 0, diff: 0 });
      if (hot.nt && BL.NT[hot.nt]) Sy.setNT(hot.nt);
      renderSys(); renderPaths(); renderIndex(); renderProgress();
      if (BL.reduced) { B.st.spin = false; $('spinT').classList.remove('on'); }
      setView(location.hash.slice(1) || hot.view || 'explore');
      if (hot.sel && S[hot.sel] && app.view === 'explore') select(hot.sel, 'list');
      $('loader').classList.add('done');
      window.claude?.hot?.snapshot?.(() => ({ view: app.view, sel: B.st.sel, nt: Sy.s.nt }));
    }, 30);
  }, 30);
}
Object.defineProperty(app, 'ready', { value: true });
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}

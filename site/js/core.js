/* Renderer, bloom, resize and the animation loop shared by the 3D views */
{
const BL = window.BL;
const C = BL.core = { mods: {}, active: null, glow: !BL.coarse, w: 1, h: 1, ok: false };

C.init = () => {
  const canvas = document.getElementById('gl');
  try {
    C.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return false; }
  const r = C.renderer;
  C.pr = Math.min(window.devicePixelRatio || 1, BL.coarse ? 2 : 1.75);
  r.setPixelRatio(C.pr);
  r.localClippingEnabled = true;
  r.setClearColor(0x03141a, 1);
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: r.capabilities.isWebGL2 ? 4 : 0 });
  C.composer = new THREE.EffectComposer(r, rt);
  C.rp = new THREE.RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  C.bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.45, 0.7);
  C.composer.addPass(C.rp); C.composer.addPass(C.bloom);
  const stage = document.getElementById('stage');
  const ro = new ResizeObserver(() => C.resize());
  ro.observe(stage);
  C.resize();
  C.ok = true;
  C.clock = new THREE.Clock();
  requestAnimationFrame(C.loop);
  return true;
};

C.resize = () => {
  const st = document.getElementById('stage'), w = Math.max(1, st.clientWidth), h = Math.max(1, st.clientHeight);
  C.w = w; C.h = h;
  if (!C.renderer) return;
  C.renderer.setSize(w, h, false);
  C.composer.setPixelRatio(C.pr);
  C.composer.setSize(w, h);
  C.bloom.resolution.set(w, h);
  Object.values(C.mods).forEach(m => m.resize && m.resize(w, h));
};

C.use = name => {
  Object.entries(C.mods).forEach(([k, m]) => { if (m.controls) m.controls.enabled = k === name; });
  C.active = C.mods[name] || null;
};

C.loop = () => {
  requestAnimationFrame(C.loop);
  const dt = Math.min(C.clock.getDelta(), 0.05);
  if (!BL.reduced) BL.TIME.value += dt;
  const m = C.active;
  if (!m || !m.scene || document.hidden) return;
  m.update && m.update(dt);
  if (C.glow) { C.rp.scene = m.scene; C.rp.camera = m.camera; C.composer.render(dt); }
  else C.renderer.render(m.scene, m.camera);
};
}

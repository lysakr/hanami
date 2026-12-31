// =========================================================================
// 3. WEB AUDIO SYNTH (Pentatonic Chimes, Temple Bell, Lantern & Water SFX)
// =========================================================================
export const SoundFX = (function() {
  let ctx = null, enabled = false, timer = null;
  const SCALE = [293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99];
  function init() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }
  function tone(f, dur = 0.7, vol = 0.045, type = 'sine') {
    if (!enabled || !ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function playBell() {
    if (!enabled) return; init();
    tone(220, 2.2, 0.08, 'sine');
    tone(440, 1.8, 0.04, 'triangle');
    tone(659.25, 1.1, 0.03, 'sine');
  }
  function playSpark() { if (!enabled) return; init(); tone(880, 0.25, 0.04, 'triangle'); }
  function playWater() { if (!enabled) return; init(); tone(523.25, 0.35, 0.035, 'sine'); setTimeout(() => tone(659.25, 0.3, 0.025, 'sine'), 80); }
  function playWind() {
    if (!enabled) return; init();
    [523.25, 587.33, 659.25, 783.99].forEach((f, i) => setTimeout(() => tone(f, 0.55, 0.03, 'sine'), i * 55));
  }
  function playReveal(entering) {
    if (!enabled) return; init();
    (entering ? [392, 523.25, 659.25, 783.99] : [659.25, 523.25, 392]).forEach((f, i) => setTimeout(() => tone(f, 0.42, 0.045, 'triangle'), i * 55));
  }
  function toggle() {
    enabled = !enabled;
    if (enabled) {
      init(); playReveal(true);
      if (!timer) timer = setInterval(() => { if (enabled) tone(SCALE[Math.floor(Math.random() * SCALE.length)], 1.4, 0.02); }, 2600);
    }
    return enabled;
  }
  return { toggle, playReveal, playBell, playSpark, playWater, playWind };
})();

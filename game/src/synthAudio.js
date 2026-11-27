// synthAudio.js — procedural Web Audio. No sound files, no network:
// every effect is an oscillator or a noise burst shaped in code. The
// context is created on the first user gesture; shot mode never starts
// it, so screenshots stay silent.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let ambientNodes = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo = null, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      const t0 = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch (e) { /* silent */ }
  }

  function noise(dur, vol, lowpass = 1200) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      const t0 = ac.currentTime;
      const len = Math.floor(ac.sampleRate * dur);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass;
      const gain = ac.createGain();
      gain.gain.value = vol;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start(t0);
    } catch (e) { /* silent */ }
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    jump() { tone(280, 0.16, 'sine', 0.16, 520); },
    grapple() { tone(520, 0.09, 'triangle', 0.14, 760); },
    release() { tone(660, 0.12, 'sine', 0.12, 880); },
    yank() { noise(0.12, 0.2, 900); tone(180, 0.14, 'square', 0.10, 90); },
    bonk() { tone(140, 0.22, 'sine', 0.30, 60); noise(0.18, 0.25, 500); },
    hurt() { tone(220, 0.3, 'sawtooth', 0.18, 70); },
    pickup() { tone(880, 0.1, 'sine', 0.14, 1320); },
    vault() { tone(660, 0.08, 'triangle', 0.12, 990); tone(990, 0.1, 'triangle', 0.10, 1320, 0.07); },
    telegraph() { tone(180, 0.4, 'square', 0.08, 180); },
    swipe() { noise(0.2, 0.16, 2400); },
    escape() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.16, null, i * 0.13));
    },
    caught() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.12, null, i * 0.16)); },
    startAmbient() {
      if (ambientNodes || muted) return;
      const ac = ensure();
      if (!ac) return;
      try {
        const osc = ac.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = 55;
        const gain = ac.createGain();
        gain.gain.value = 0.03;
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start();
        ambientNodes = { osc, gain };
      } catch (e) { /* silent */ }
    },
    stopAmbient() {
      if (!ambientNodes) return;
      try { ambientNodes.osc.stop(); } catch (e) { /* silent */ }
      ambientNodes = null;
    },
  };
}

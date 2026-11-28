// All sound is synthesised with WebAudio oscillators and filtered noise: the game
// ships no audio files, so it plays identically offline. Sounds start on the first
// user gesture, as browsers require, and M mutes the whole flock of them.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freqFrom, freqTo, seconds, type, volume, delay = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  function noise(seconds, volume, delay = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(start);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(320, 660, 0.12, 'square', 0.05);
    },
    gobble() {
      tone(210, 140, 0.09, 'sawtooth', 0.07);
      tone(260, 150, 0.09, 'sawtooth', 0.07, 0.1);
      tone(190, 120, 0.12, 'sawtooth', 0.07, 0.2);
    },
    pickup(golden) {
      tone(golden ? 880 : 620, golden ? 1320 : 880, 0.1, 'sine', 0.08);
    },
    dash() {
      noise(0.16, 0.05);
    },
    throwKnife() {
      noise(0.2, 0.09);
      tone(1400, 300, 0.18, 'sine', 0.03);
    },
    hit() {
      tone(300, 70, 0.28, 'sawtooth', 0.12);
      noise(0.2, 0.08);
    },
    oven() {
      tone(90, 50, 0.35, 'sawtooth', 0.12);
      noise(0.3, 0.06);
    },
    spotted() {
      tone(520, 520, 0.08, 'square', 0.07);
      tone(520, 520, 0.08, 'square', 0.07, 0.12);
    },
    win() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((freq, i) => tone(freq, freq, 0.16, 'triangle', 0.09, i * 0.13));
    },
    lose() {
      const notes = [392, 330, 262, 196];
      notes.forEach((freq, i) => tone(freq, freq, 0.2, 'triangle', 0.09, i * 0.16));
    },
  };
}

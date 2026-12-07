// Wren & the Last Light: the sound. Every sound is a few oscillators in
// WebAudio — a click, a pickup chime, the crank's ratchet, a success
// arpeggio and the Meridian's horn — so the game ships no audio files.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, at, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + at + dur);
    gain.gain.setValueAtTime(0.0001, ac.currentTime + at);
    gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    click() {
      tone(660, 0, 0.06, 'triangle', 0.08);
    },
    pickup() {
      tone(523.25, 0, 0.1, 'sine', 0.12);
      tone(783.99, 0.07, 0.14, 'sine', 0.12);
    },
    talk() {
      tone(392, 0, 0.08, 'sine', 0.07);
      tone(440, 0.08, 0.08, 'sine', 0.07);
    },
    wrong() {
      tone(220, 0, 0.12, 'sawtooth', 0.05, 180);
    },
    crank() {
      for (let i = 0; i < 5; i += 1) tone(180 + i * 40, i * 0.07, 0.05, 'square', 0.05);
    },
    light() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.35, 'sine', 0.12));
    },
    horn() {
      tone(110, 0, 1.4, 'sine', 0.16, 108);
      tone(164.81, 0.1, 1.3, 'sine', 0.1, 163);
    },
  };
}

// Synthesised sound effects (WebAudio, no audio files): a hammer ring when a word
// is forged, a dull thud for a miss, a click for a tile. Muted with M.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      try {
        context = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, seconds, type, gain) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + seconds);
  }

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    click() {
      tone(660, 0.06, 'sine', 0.08);
    },
    forge() {
      tone(523, 0.12, 'triangle', 0.14);
      tone(784, 0.18, 'triangle', 0.12);
      tone(1047, 0.22, 'sine', 0.08);
    },
    miss() {
      tone(160, 0.18, 'sawtooth', 0.07);
    },
    over() {
      tone(392, 0.25, 'triangle', 0.12);
      tone(311, 0.35, 'triangle', 0.12);
      tone(262, 0.5, 'sine', 0.1);
    },
  };
}

/* ==========================================================================
   SLOT & ROLL — Tactile Studio Web Audio Synthesizer (v2.0.0)
   Warm wooden dice clacks, brass lock latches, card shimmers & round chimes
   ========================================================================== */

window.SR_AUDIO = (function () {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function withRunning(fn) {
    const audio = ensureContext();
    if (!audio) return;
    if (audio.state === 'suspended' || audio.state === 'interrupted') {
      audio
        .resume()
        .then(() => {
          if (audio.state === 'running') fn(audio);
        })
        .catch(() => {});
      return;
    }
    if (audio.state === 'running') fn(audio);
  }

  function scheduleTone(audio, freq, duration, type, volume, delay, endFreq) {
    try {
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {}
  }

  return {
    setEnabled(val) {
      enabled = !!val;
    },
    isEnabled() {
      return enabled;
    },
    unlock() {
      withRunning(() => {});
    },
    // Warm wooden/ivory dice rattle (staggered soft percussive taps)
    diceRoll(taps = 4) {
      withRunning((audio) => {
        const count = Math.max(2, Math.min(6, taps));
        const freqs = [310, 390, 275, 440, 345, 510];
        for (let i = 0; i < count; i++) {
          const delay = i * 0.048 + Math.random() * 0.015;
          const f = freqs[i % freqs.length] + (Math.random() * 28 - 14);
          scheduleTone(audio, f, 0.055, 'triangle', 0.065, delay, f * 0.72);
        }
        // Subtle settled landing note
        scheduleTone(audio, 528, 0.14, 'sine', 0.045, count * 0.05 + 0.03);
      });
    },
    // Crisp brushed-brass slot lock click
    lockToggle(locked) {
      withRunning((audio) => {
        scheduleTone(audio, locked ? 620 : 410, 0.08, 'triangle', 0.05, 0, locked ? 740 : 320);
      });
    },
    // Soft harmonic shimmer for Twist Card or Triple Focus draw
    cardFlip() {
      withRunning((audio) => {
        scheduleTone(audio, 392, 0.22, 'sine', 0.055, 0);
        scheduleTone(audio, 523.25, 0.28, 'sine', 0.05, 0.065);
      });
    },
    // Warm Rhodes-like triad chime on Round Timer completion
    timerComplete() {
      withRunning((audio) => {
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          scheduleTone(audio, freq, 0.48, 'sine', 0.09, i * 0.11);
        });
      });
    },
    stopAll() {
      if (ctx) {
        try {
          ctx.suspend().catch(() => {});
        } catch (_) {}
      }
    }
  };
})();

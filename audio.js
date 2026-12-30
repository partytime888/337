(function () {
  const G = (window.Game337 = window.Game337 || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this.beatTimer = null;
      this.beatIndex = 0;
      this.musicActive = false;
      this.bpm = 118;
      this.fever = false;
      this.onBeatCb = null;
      this.unlocked = false;

      // Proactively unlock Web Audio on first user gesture (crucial for iOS Safari / WKWebView!)
      const unlockHandler = () => {
        this.ensure();
        if (this.ctx && this.ctx.state === 'running') {
          this.unlocked = true;
          ['touchstart', 'touchend', 'pointerdown', 'click', 'keydown'].forEach((ev) => {
            window.removeEventListener(ev, unlockHandler, true);
          });
        }
      };
      ['touchstart', 'touchend', 'pointerdown', 'click', 'keydown'].forEach((ev) => {
        window.addEventListener(ev, unlockHandler, { capture: true, passive: true });
      });
    }

    ensure() {
      // Allow Web Audio to play on iOS 17+ even when hardware silent switch is ON
      try {
        if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
          navigator.audioSession.type = 'playback';
        }
      } catch (_) {}

      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.68;
        this.master.connect(this.ctx.destination);
      }

      if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
        this.ctx.resume().catch(() => {});
      }

      // 1-sample silent buffer kick to reliably unlock iOS Web Audio inside a gesture
      if (!this.unlocked) {
        try {
          const buf = this.ctx.createBuffer(1, 1, this.ctx.sampleRate || 44100);
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          src.connect(this.ctx.destination);
          src.start(0);
          if (this.ctx.state === 'running') this.unlocked = true;
        } catch (_) {}
      }
      return true;
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.68, this.ctx.currentTime, 0.02);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    /* -------- Adaptive Cheerful KTV-Swing Synth Beat -------- */
    startMusic(bpm = 118, fever = false) {
      this.bpm = bpm;
      this.fever = fever;
      this.ensure();
      if (this.musicActive) {
        this.restartScheduler();
        return;
      }
      this.musicActive = true;
      this.beatIndex = 0;
      // Instant cheerful kickoff ping so user hears sound immediately!
      if (!this.muted && this.ctx && this.ctx.state === 'running') {
        this.playBeatStep(this.beatIndex++);
      }
      this.restartScheduler();
    }

    setMusicMood(bpm, fever) {
      const changed = Math.abs(this.bpm - bpm) > 1 || this.fever !== fever;
      this.bpm = bpm;
      this.fever = fever;
      if (this.musicActive && changed) {
        this.restartScheduler();
      }
    }

    restartScheduler() {
      if (this.beatTimer) clearInterval(this.beatTimer);
      const stepMs = (60 / this.bpm / 2) * 1000; // eighth notes
      this.beatTimer = setInterval(() => {
        if (!this.musicActive || !this.ctx) return;
        if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
          this.ctx.resume().catch(() => {});
          return;
        }
        if (this.ctx.state !== 'running') return;
        this.playBeatStep(this.beatIndex++);
      }, stepMs);
    }

    stopMusic() {
      this.musicActive = false;
      if (this.beatTimer) {
        clearInterval(this.beatTimer);
        this.beatTimer = null;
      }
    }

    playBeatStep(step) {
      const now = this.ctx.currentTime;
      const inBar = step % 8;

      if (inBar % 2 === 0 && this.onBeatCb) {
        this.onBeatCb();
      }

      if (this.muted) return;

      // Kick on 0, 2, 4, 6
      if (inBar % 2 === 0) {
        this.kick(now, this.fever ? 0.34 : 0.24);
      }
      // Crisp snare/clap on 2, 6
      if (inBar === 2 || inBar === 6) {
        this.clap(now, this.fever ? 0.16 : 0.11);
      }
      // Bouncy off-beat hi-hat
      if (inBar % 2 === 1) {
        this.hat(now, this.fever ? 0.08 : 0.05);
      }

      // Catchy major-pentatonic bouncy bassline
      const barNum = Math.floor(step / 8) % 4;
      const roots = [130.81, 164.81, 174.61, 196.0]; // C3, E3, F3, G3
      const root = roots[barNum];
      const bassFreq = inBar % 2 === 0 ? root : root * (inBar === 3 ? 1.5 : 1.25);
      if (inBar !== 5) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = this.fever ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(bassFreq, now);
        g.gain.setValueAtTime(this.fever ? 0.11 : 0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.18);
      }

      // Sparkling Fever arpeggio chime
      if (this.fever) {
        const arp = [523.25, 659.25, 783.99, 1046.5];
        const f = arp[inBar % arp.length] * (barNum === 3 ? 1.122 : 1);
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        o.connect(g);
        g.connect(this.master);
        o.start(now);
        o.stop(now + 0.13);
      }
    }

    kick(t, vol) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.13);
    }

    clap(t, vol) {
      this.noiseBurst(t, 0.08, 1800, 'bandpass', vol);
    }

    hat(t, vol) {
      this.noiseBurst(t, 0.04, 6500, 'highpass', vol);
    }

    noiseBurst(t, dur, freq, filterType, vol) {
      const size = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      src.start(t);
    }

    /* -------- Tactile Drinking Foley Effects -------- */
    playBeer(combo = 0) {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      const pitchBoost = Math.min(180, combo * 8);
      // Fizzy crown cap hiss
      this.noiseBurst(now, 0.07, 4200, 'highpass', 0.18);
      // Juicy glug-glug bubble!
      this.glug(now + 0.015, 290 + pitchBoost * 0.4, 0.25);
      this.tone(now, 520 + pitchBoost, 780 + pitchBoost, 0.11, 'triangle', 0.22);
    }

    playDongli(combo = 0) {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      const pitchBoost = Math.min(260, combo * 12);
      // Neon soda fizz hiss
      this.noiseBurst(now, 0.1, 5800, 'highpass', 0.22);
      // Crisp electric sparkle chirp
      this.tone(now, 660 + pitchBoost, 1180 + pitchBoost, 0.1, 'sine', 0.22);
      this.tone(now + 0.04, 880 + pitchBoost, 1320 + pitchBoost, 0.08, 'triangle', 0.12);
    }

    playVsopCork() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      // Classic wooden cork POP ("啵!")
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(240, now);
      o.frequency.exponentialRampToValueAtTime(860, now + 0.055);
      o.frequency.exponentialRampToValueAtTime(340, now + 0.11);
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      o.connect(g);
      g.connect(this.master);
      o.start(now);
      o.stop(now + 0.14);
      // Shimmering luxury chime
      this.tone(now + 0.02, 1046.5, 1046.5, 0.22, 'triangle', 0.18);
      this.tone(now + 0.06, 1318.5, 1318.5, 0.24, 'sine', 0.15);
    }

    playVsopFinish() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      this.glug(now, 210, 0.28);
      this.glug(now + 0.07, 260, 0.22);
      // Rich golden chord flourish
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.tone(now + i * 0.03, f, f, 0.34, 'triangle', 0.18);
      });
    }

    playBurpSober() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      // Cute comic bubble burp-wobble ("嗝~") + sparkling relief!
      const o = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(220, now);
      o.frequency.exponentialRampToValueAtTime(115, now + 0.24);
      lfo.frequency.value = 26;
      lfoGain.gain.value = 24;
      lfo.connect(lfoGain);
      lfoGain.connect(o.frequency);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 650;
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      o.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      o.start(now);
      lfo.start(now);
      o.stop(now + 0.3);
      lfo.stop(now + 0.3);

      // Fresh lemon sparkle
      this.tone(now + 0.14, 784, 1568, 0.22, 'sine', 0.18);
    }

    playLemon() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      [659.25, 880, 1174.66, 1567.98].forEach((f, i) => {
        this.tone(now + i * 0.045, f, f, 0.18, 'sine', 0.2);
      });
    }

    playBossMash(step = 0) {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      this.glug(now, 240 + (step % 10) * 28, 0.26);
      this.tone(now, 420 + (step % 12) * 35, 620 + (step % 12) * 35, 0.08, 'triangle', 0.16);
    }

    playWrong() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      this.tone(now, 190, 110, 0.16, 'sawtooth', 0.22);
      this.tone(now + 0.06, 145, 92, 0.16, 'square', 0.12);
    }

    playMiss() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      // Glass clink + descending sad chirp
      this.noiseBurst(now, 0.12, 3400, 'highpass', 0.2);
      this.tone(now, 480, 180, 0.22, 'triangle', 0.2);
    }

    playFeverStart() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this.tone(now + i * 0.055, f, f * 1.02, 0.28, 'sawtooth', 0.14);
      });
    }

    playRoundClear() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this.tone(now + i * 0.08, f, f, 0.35, 'triangle', 0.24);
      });
    }

    playVictoryFanfare() {
      if (!this.ensure() || this.muted) return;
      this.stopMusic();
      const now = this.ctx.currentTime;
      const melody = [
        [0.0, 523.25, 0.14],
        [0.14, 523.25, 0.14],
        [0.28, 523.25, 0.14],
        [0.44, 659.25, 0.28],
        [0.74, 587.33, 0.14],
        [0.9, 659.25, 0.14],
        [1.06, 783.99, 0.36],
        [1.46, 1046.5, 0.72],
      ];
      melody.forEach(([dt, f, dur]) => {
        this.tone(now + dt, f, f, dur, 'triangle', 0.26);
        this.tone(now + dt, f * 0.5, f * 0.5, dur, 'sawtooth', 0.08);
      });
      // Firework pops!
      for (let i = 0; i < 4; i++) {
        this.noiseBurst(now + 0.5 + i * 0.36, 0.16, 1400 + i * 350, 'bandpass', 0.2);
      }
    }

    playFirework() {
      if (!this.ensure() || this.muted) return;
      const now = this.ctx.currentTime;
      this.tone(now, 320, 980, 0.18, 'sine', 0.12);
      this.noiseBurst(now + 0.16, 0.22, 1600 + Math.random() * 800, 'bandpass', 0.24);
      this.tone(now + 0.18, 1046, 1568, 0.18, 'triangle', 0.14);
    }

    playGameOver() {
      if (!this.ensure() || this.muted) return;
      this.stopMusic();
      const now = this.ctx.currentTime;
      const notes = [
        [0, 392.0, 0.28],
        [0.28, 369.99, 0.28],
        [0.56, 349.23, 0.28],
        [0.86, 293.66, 0.65],
      ];
      notes.forEach(([dt, f, dur]) => {
        this.tone(now + dt, f, f * 0.96, dur, 'sawtooth', 0.16);
      });
    }

    glug(t, baseFreq, vol) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(baseFreq * 0.72, t);
      o.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, t + 0.06);
      o.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, t + 0.11);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.13);
    }

    tone(t, f1, f2, dur, type = 'sine', vol = 0.2) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t);
      if (f1 !== f2) {
        o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
      }
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
  }

  G.Sound = new SoundEngine();
})();

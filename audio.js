// Retro Web Audio API Synthesizer + Survival Horror Background Music Sequencer
class RetroAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmPlaying = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopBGM();
    } else {
      this.startBGM();
    }
    return this.enabled;
  }

  startBGM() {
    if (!this.enabled || this.bgmPlaying) return;
    this.init();
    if (!this.ctx) return;
    this.bgmPlaying = true;

    // Dark retro survival-horror bassline & eerie arpeggio (D minor)
    const bassNotes = [73.42, 73.42, 87.31, 73.42, 65.41, 65.41, 82.41, 69.3];
    const leadNotes = [293.66, 0, 349.23, 329.63, 293.66, 0, 261.63, 277.18];

    this.bgmTimer = setInterval(() => {
      if (!this.enabled || !this.bgmPlaying) return;
      const idx = this.bgmStep % bassNotes.length;
      this.playTone(bassNotes[idx], 0.24, "triangle", 0.055);
      if (leadNotes[idx] > 0) {
        this.playTone(leadNotes[idx], 0.18, "square", 0.025, null, 0.04);
      }
      this.bgmStep++;
    }, 280);
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playTone(freq, duration, type = "square", volume = 0.12, slideTo = null, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNoise(duration, volume = 0.14, highpass = 400) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = highpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  shoot(weaponLevel) {
    if (weaponLevel === 1) {
      this.playNoise(0.09, 0.16, 700);
      this.playTone(320, 0.08, "sawtooth", 0.1, 90);
    } else if (weaponLevel === 2) {
      this.playNoise(0.16, 0.24, 300);
      this.playTone(180, 0.14, "sawtooth", 0.15, 45);
    } else {
      this.playTone(880, 0.11, "square", 0.11, 220);
      this.playTone(540, 0.12, "triangle", 0.08, 120, 0.02);
    }
  }

  jump() { this.playTone(190, 0.12, "square", 0.08, 420); }
  hitZombie() { this.playNoise(0.06, 0.1, 250); this.playTone(130, 0.07, "triangle", 0.09, 70); }
  zombieDie() { this.playTone(170, 0.18, "sawtooth", 0.1, 52); }
  playerHurt() { this.playTone(150, 0.2, "sawtooth", 0.16, 55); this.playNoise(0.12, 0.12, 180); }
  maxBark() { this.playTone(460, 0.07, "square", 0.09, 620); this.playTone(420, 0.09, "square", 0.09, 280, 0.09); }
  revealPrize() { this.playTone(523, 0.08, "triangle", 0.1, 660); this.playTone(659, 0.09, "triangle", 0.1, 880, 0.08); }
  carHorn() { this.playTone(220, 0.12, "sawtooth", 0.06); this.playTone(275, 0.14, "sawtooth", 0.06, null, 0.1); }
  tunnelShift() { this.playTone(140, 0.22, "triangle", 0.12, 70); this.playNoise(0.15, 0.08, 500); }
  hammerThrow() { this.playTone(260, 0.14, "sawtooth", 0.11, 140); }

  samplePickup() {
    this.playTone(659, 0.08, "triangle", 0.12);
    this.playTone(880, 0.09, "triangle", 0.12, null, 0.08);
    this.playTone(1174, 0.16, "triangle", 0.13, null, 0.16);
  }

  pickup(isUpgrade = false) {
    if (isUpgrade) {
      [440, 554, 659, 880].forEach((n, i) => this.playTone(n, 0.1, "square", 0.1, null, i * 0.08));
    } else {
      this.playTone(587, 0.08, "triangle", 0.12);
      this.playTone(880, 0.14, "triangle", 0.12, null, 0.08);
    }
  }

  victory() { [523, 659, 784, 1046].forEach((n, idx) => this.playTone(n, 0.18, "square", 0.11, null, idx * 0.13)); }
  gameOver() { [330, 293, 246, 174].forEach((n, idx) => this.playTone(n, 0.24, "sawtooth", 0.11, null, idx * 0.18)); }
}

window.retroAudio = new RetroAudio();

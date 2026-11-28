// Gobble Dash — tiny synthesized sounds with the Web Audio API. No audio
// files: every blip is an oscillator, so the game stays file-light and
// works offline. Created lazily on the first user gesture.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        this.context = new Ctor();
      } catch {
        this.context = null;
      }
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  blip(freqStart, freqEnd, durationMs, type, volume) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + durationMs / 1000);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  }

  jump() {
    this.blip(320, 640, 140, 'sine', 0.12);
  }

  corn() {
    this.blip(880, 1320, 90, 'triangle', 0.1);
  }

  thud() {
    this.blip(180, 60, 220, 'sawtooth', 0.16);
  }

  dash() {
    this.blip(500, 900, 120, 'square', 0.06);
  }

  stage() {
    this.blip(523, 523, 110, 'triangle', 0.1);
    setTimeout(() => this.blip(659, 659, 110, 'triangle', 0.1), 110);
    setTimeout(() => this.blip(784, 784, 180, 'triangle', 0.12), 220);
  }

  caught() {
    this.blip(392, 392, 160, 'sawtooth', 0.12);
    setTimeout(() => this.blip(311, 311, 160, 'sawtooth', 0.12), 170);
    setTimeout(() => this.blip(233, 180, 320, 'sawtooth', 0.14), 340);
  }

  escaped() {
    [523, 659, 784, 1047].forEach((freq, i) => {
      setTimeout(() => this.blip(freq, freq, 200, 'triangle', 0.12), i * 130);
    });
  }
}

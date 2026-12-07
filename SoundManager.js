/**
 * Procedural Web Audio API sound effects with mute support.
 */
export class SoundManager {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  playTone(freq, duration = 0.12, type = 'sine', volume = 0.12, slideTo = null) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playBolt() {
    this.playTone(620, 0.12, 'triangle', 0.12, 240);
  }

  playBarrier() {
    this.playTone(280, 0.3, 'sine', 0.14, 520);
  }

  playBlast() {
    this.playTone(160, 0.35, 'sawtooth', 0.14, 55);
  }

  playHit() {
    this.playTone(190, 0.08, 'square', 0.08, 90);
  }

  playCrystalDamage() {
    this.playTone(130, 0.22, 'sawtooth', 0.16, 65);
  }

  playVictory() {
    this.playTone(440, 0.16, 'triangle', 0.12);
    setTimeout(() => this.playTone(554, 0.16, 'triangle', 0.12), 120);
    setTimeout(() => this.playTone(659, 0.28, 'triangle', 0.14), 240);
  }

  playGameOver() {
    this.playTone(260, 0.22, 'sawtooth', 0.14, 140);
    setTimeout(() => this.playTone(150, 0.38, 'sawtooth', 0.14, 70), 180);
  }
}

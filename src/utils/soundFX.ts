// Web Audio API Synthesizer - 0 audio asset files needed, works offline & lightweight

class SoundFX {
  private ctx: AudioContext | null = null;
  private ambienceOsc: OscillatorNode | null = null;
  private ambienceGain: GainNode | null = null;
  public isAmbiencePlaying = false;

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play satisfying supermarket barcode scanner chime (high double-beep 2400Hz)
  playScannerBeep() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(2400, this.ctx.currentTime);
      gain1.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);

      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start();
      osc1.stop(this.ctx.currentTime + 0.06);

      // Second beep in rapid succession
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(2800, this.ctx.currentTime + 0.08);
      gain2.gain.setValueAtTime(0.12, this.ctx.currentTime + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.14);

      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(this.ctx.currentTime + 0.08);
      osc2.stop(this.ctx.currentTime + 0.14);
    } catch {
      // Audio not permitted or user hasn't interacted
    }
  }

  // Play shelf pick / add-to-trolley chime
  playPop() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, this.ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.1); // A5

      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);
    } catch {
      // Audio not permitted or user hasn't interacted
    }
  }

  // Realistic trolley wheel roll rumble whose pitch and volume modulate with walking speed
  playTrolleyRoll(speedMagnitude = 1.0) {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Base frequency scales with velocity: slower = lower rumble, faster = higher whine
      const clampedSpeed = Math.max(0.4, Math.min(2.5, speedMagnitude));
      const freq = 65 * clampedSpeed + (Math.random() * 15);
      const volume = Math.min(0.045, 0.018 * clampedSpeed);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.22);
    } catch {
      // ignore
    }
  }

  // Soft footstep sound on tiled floor
  playFootstep() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110 + Math.random() * 30, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(45, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {
      // ignore
    }
  }

  // Two-tone chime played before store public address announcements
  playPAChime(): Promise<void> {
    return new Promise((resolve) => {
      try {
        this.init();
        if (!this.ctx) {
          resolve();
          return;
        }

        // Note 1: G4 (392.00 Hz)
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(392.00, this.ctx.currentTime);
        gain1.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.45);
        osc1.connect(gain1);
        gain1.connect(this.ctx.destination);
        osc1.start();
        osc1.stop(this.ctx.currentTime + 0.45);

        // Note 2: C5 (523.25 Hz)
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(523.25, this.ctx.currentTime + 0.35);
        gain2.gain.setValueAtTime(0.15, this.ctx.currentTime + 0.35);
        gain2.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.95);
        osc2.connect(gain2);
        gain2.connect(this.ctx.destination);
        osc2.start(this.ctx.currentTime + 0.35);
        osc2.stop(this.ctx.currentTime + 0.95);

        setTimeout(() => resolve(), 950);
      } catch {
        resolve();
      }
    });
  }

  // Soft supermarket background Muzak / gentle ambient tone
  toggleAmbience() {
    try {
      this.init();
      if (!this.ctx) return false;

      if (this.isAmbiencePlaying) {
        if (this.ambienceGain) {
          this.ambienceGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
          setTimeout(() => {
            this.ambienceOsc?.stop();
            this.ambienceOsc?.disconnect();
            this.ambienceGain?.disconnect();
            this.ambienceOsc = null;
            this.ambienceGain = null;
          }, 500);
        }
        this.isAmbiencePlaying = false;
        return false;
      } else {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, this.ctx.currentTime); // A3 calming hum

        gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.015, this.ctx.currentTime + 1.0);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        this.ambienceOsc = osc;
        this.ambienceGain = gain;
        this.isAmbiencePlaying = true;
        return true;
      }
    } catch {
      return false;
    }
  }

  // Play treasure chest unlock chime
  playTreasure() {
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + i * 0.08);

        gain.gain.setValueAtTime(0.12, this.ctx!.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + i * 0.08 + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(this.ctx!.currentTime + i * 0.08);
        osc.stop(this.ctx!.currentTime + i * 0.08 + 0.2);
      });
    } catch {
      // ignore
    }
  }

  // Play checkout cash register success sound
  playCashRegister() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, this.ctx.currentTime); // B5
      osc.frequency.setValueAtTime(1318.51, this.ctx.currentTime + 0.09); // E6

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.35);
    } catch {
      // ignore
    }
  }
}

export const soundFX = new SoundFX();

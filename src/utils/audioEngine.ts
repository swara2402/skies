/**
 * Subtle procedural Arctic ambience via Web Audio API.
 * Muted by default; activates only on explicit user interaction.
 */
class ArcticAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private active = false;
  private ducked = false;
  private cleanupNodes: Array<{ stop?: () => void; disconnect: () => void }> = [];

  public isActive(): boolean {
    return this.active;
  }

  public toggle(): boolean {
    if (this.active) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  private start(): void {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = this.ctx ?? new AudioCtx();
      this.ctx = ctx;

      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(this.ducked ? 0.045 : 0.14, ctx.currentTime + 1.8);
      master.connect(ctx.destination);
      this.master = master;

      // Soft nocturnal drone triad (D2, A2, F#3 low-passed)
      const freqs = [73.42, 110.0, 146.83, 220.0];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, ctx.currentTime);
      filter.Q.setValueAtTime(0.7, ctx.currentTime);
      filter.connect(master);

      const nodes: Array<{ stop?: () => void; disconnect: () => void }> = [filter, master];

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        osc.detune.setValueAtTime((idx - 1.5) * 4, ctx.currentTime);

        const g = ctx.createGain();
        g.gain.setValueAtTime(idx === 0 ? 0.14 : idx === 3 ? 0.03 : 0.06, ctx.currentTime);

        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.05 + idx * 0.017, ctx.currentTime);
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.018, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(g.gain);

        osc.connect(g);
        g.connect(filter);
        osc.start();
        lfo.start();
        nodes.push(osc, g, lfo, lfoGain);
      });

      // Soft filtered Arctic wind noise
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 1.8;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(420, ctx.currentTime);
      windFilter.Q.setValueAtTime(1.1, ctx.currentTime);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.055, ctx.currentTime);

      noise.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      noise.start();
      nodes.push(noise, windFilter, windGain);

      this.cleanupNodes = nodes;
      this.active = true;
    } catch {
      this.active = false;
    }
  }

  /** Smoothly lower the ambient bed while a chapter is in focus. */
  public setDucked(ducked: boolean): void {
    this.ducked = ducked;
    if (!this.active || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const target = ducked ? 0.045 : 0.14;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(target, now, 0.32);
  }

  public playSoftChime(freq = 523.25): void {
    if (!this.active || !this.ctx || !this.master) return;
    try {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
      osc.connect(g);
      g.connect(this.master);
      osc.start();
      osc.stop(ctx.currentTime + 1.85);
    } catch {
      // ignore chime error
    }
  }

  public stop(): void {
    if (!this.ctx || !this.master) {
      this.active = false;
      return;
    }
    const now = this.ctx.currentTime;
    try {
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    } catch {
      // ignore
    }

    const toClean = this.cleanupNodes;
    this.cleanupNodes = [];
    this.active = false;

    window.setTimeout(() => {
      toClean.forEach((n) => {
        try {
          n.stop?.();
          n.disconnect();
        } catch {
          // ignore
        }
      });
    }, 520);
  }
}

export const audioEngine = new ArcticAudioEngine();

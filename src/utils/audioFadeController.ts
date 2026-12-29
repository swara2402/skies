/**
 * Web Audio envelope for the shared soundtrack. The controller connects an
 * HTMLAudioElement once, then uses exponential GainNode ramps for soft starts
 * and stops. Browsers that cannot create an audio graph retain native playback.
 */
export class AudioFadeController {
  private context: AudioContext | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private gain: GainNode | null = null;
  private element: HTMLAudioElement | null = null;

  async connect(element: HTMLAudioElement): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const AudioContextCtor = window.AudioContext;
    if (!AudioContextCtor) return false;

    try {
      if (!this.context) {
        this.context = new AudioContextCtor();
        this.element = element;
        this.source = this.context.createMediaElementSource(element);
        this.gain = this.context.createGain();
        this.gain.gain.setValueAtTime(0.0001, this.context.currentTime);
        this.source.connect(this.gain);
        this.gain.connect(this.context.destination);
      }
      if (this.element !== element || !this.gain || !this.context) return false;
      if (this.context.state === 'suspended') await this.context.resume();
      return true;
    } catch {
      return false;
    }
  }

  fadeTo(level: number, seconds: number): boolean {
    if (!this.context || !this.gain) return false;
    const now = this.context.currentTime;
    const target = Math.max(0.0001, Math.min(1, level));
    const duration = Math.max(0, seconds);
    const param = this.gain.gain;
    param.cancelScheduledValues(now);
    param.setValueAtTime(Math.max(0.0001, param.value), now);
    if (duration === 0) param.setValueAtTime(target, now);
    else param.exponentialRampToValueAtTime(target, now + duration);
    return true;
  }

  dispose(): void {
    try {
      this.source?.disconnect();
      this.gain?.disconnect();
      if (this.context && this.context.state !== 'closed') void this.context.close();
    } catch {
      // Browser teardown can race with media element cleanup.
    }
    this.source = null;
    this.gain = null;
    this.context = null;
    this.element = null;
  }
}

export class AudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private engineOsc: OscillatorNode | null = null
  private engineSubOsc: OscillatorNode | null = null
  private engineGain: GainNode | null = null
  private roadFilter: BiquadFilterNode | null = null
  private roadGain: GainNode | null = null
  private rainFilter: BiquadFilterNode | null = null
  private rainGain: GainNode | null = null
  private windGain: GainNode | null = null
  private initialized = false
  private muted = false
  private masterVolume = 0.65

  /**
   * Must be called from an explicit user interaction (e.g. "Begin the drive").
   */
  start() {
    if (this.initialized) {
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume()
      }
      return
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      this.ctx = ctx

      const master = ctx.createGain()
      master.gain.value = this.muted ? 0 : this.masterVolume
      master.connect(ctx.destination)
      this.masterGain = master

      // Soft warm engine hum (triangle + sine sub)
      const engineFilter = ctx.createBiquadFilter()
      engineFilter.type = 'lowpass'
      engineFilter.frequency.value = 170

      const eGain = ctx.createGain()
      eGain.gain.value = 0.0
      engineFilter.connect(eGain)
      eGain.connect(master)
      this.engineGain = eGain

      const osc1 = ctx.createOscillator()
      osc1.type = 'triangle'
      osc1.frequency.value = 54
      osc1.connect(engineFilter)
      osc1.start()
      this.engineOsc = osc1

      const osc2 = ctx.createOscillator()
      osc2.type = 'sine'
      osc2.frequency.value = 27
      osc2.connect(engineFilter)
      osc2.start()
      this.engineSubOsc = osc2

      // Shared filtered noise buffer for road, rain, and wind
      const noiseBuffer = this.createNoiseBuffer(ctx)

      const roadSrc = ctx.createBufferSource()
      roadSrc.buffer = noiseBuffer
      roadSrc.loop = true
      const rFilter = ctx.createBiquadFilter()
      rFilter.type = 'bandpass'
      rFilter.frequency.value = 240
      rFilter.Q.value = 0.8
      const rGain = ctx.createGain()
      rGain.gain.value = 0
      roadSrc.connect(rFilter)
      rFilter.connect(rGain)
      rGain.connect(master)
      roadSrc.start()
      this.roadFilter = rFilter
      this.roadGain = rGain

      const rainSrc = ctx.createBufferSource()
      rainSrc.buffer = noiseBuffer
      rainSrc.loop = true
      const rnFilter = ctx.createBiquadFilter()
      rnFilter.type = 'bandpass'
      rnFilter.frequency.value = 1800
      rnFilter.Q.value = 0.6
      const rnGain = ctx.createGain()
      rnGain.gain.value = 0
      rainSrc.connect(rnFilter)
      rnFilter.connect(rnGain)
      rnGain.connect(master)
      rainSrc.start()
      this.rainFilter = rnFilter
      this.rainGain = rnGain

      const windSrc = ctx.createBufferSource()
      windSrc.buffer = noiseBuffer
      windSrc.loop = true
      const wFilter = ctx.createBiquadFilter()
      wFilter.type = 'lowpass'
      wFilter.frequency.value = 420
      const wGain = ctx.createGain()
      wGain.gain.value = 0
      windSrc.connect(wFilter)
      wFilter.connect(wGain)
      wGain.connect(master)
      windSrc.start()
      this.windGain = wGain

      this.initialized = true
    } catch {
      // Web Audio unavailable; fail gracefully without breaking gameplay
    }
  }

  private createNoiseBuffer(ctx: AudioContext) {
    const length = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1
    }
    return buffer
  }

  setMuted(muted: boolean) {
    this.muted = muted
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.08)
    }
  }

  setVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol))
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.08)
    }
  }

  update(params: {
    engineOn: boolean
    paused: boolean
    speedKmh: number
    rainIntensity: number
    elevation: number
  }) {
    if (!this.initialized || !this.ctx) return
    const now = this.ctx.currentTime

    if (params.paused || !params.engineOn) {
      this.engineGain?.gain.setTargetAtTime(0, now, 0.15)
      this.roadGain?.gain.setTargetAtTime(0, now, 0.15)
      this.rainGain?.gain.setTargetAtTime(params.paused ? 0 : params.rainIntensity * 0.045, now, 0.25)
      this.windGain?.gain.setTargetAtTime(params.paused ? 0 : Math.min(0.03, params.elevation * 0.0005), now, 0.3)
      return
    }

    const speedRatio = Math.min(1, params.speedKmh / 75)
    this.engineOsc?.frequency.setTargetAtTime(48 + speedRatio * 58, now, 0.1)
    this.engineSubOsc?.frequency.setTargetAtTime(24 + speedRatio * 29, now, 0.1)
    this.engineGain?.gain.setTargetAtTime(0.055 + speedRatio * 0.04, now, 0.12)

    this.roadFilter?.frequency.setTargetAtTime(180 + speedRatio * 340, now, 0.12)
    this.roadGain?.gain.setTargetAtTime(speedRatio * 0.065, now, 0.12)

    this.rainFilter?.frequency.setTargetAtTime(1500 + params.rainIntensity * 600, now, 0.2)
    this.rainGain?.gain.setTargetAtTime(params.rainIntensity * 0.06, now, 0.2)

    const windLevel = Math.min(0.04, (params.elevation / 55) * 0.025 + speedRatio * 0.015)
    this.windGain?.gain.setTargetAtTime(windLevel, now, 0.25)
  }

  dispose() {
    if (this.ctx) {
      void this.ctx.close()
      this.ctx = null
    }
    this.initialized = false
  }
}

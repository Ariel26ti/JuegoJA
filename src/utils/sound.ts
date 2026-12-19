class SoundEngine {
  private ctx: AudioContext | null = null
  private enabled = true

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  setEnabled(value: boolean) {
    this.enabled = value
  }

  isEnabled(): boolean {
    return this.enabled
  }

  unlock() {
    this.ensureContext()
  }

  private tone(freq: number, duration: number, type: OscillatorType, startOffset = 0, gainValue = 0.22) {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime + startOffset
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  playBuzz() {
    this.tone(587.33, 0.14, 'triangle', 0, 0.28)
    this.tone(880, 0.24, 'triangle', 0.12, 0.3)
  }

  playAnswerStart() {
    this.tone(660, 0.12, 'sine', 0, 0.24)
    this.tone(990, 0.22, 'sine', 0.13, 0.28)
  }

  playCorrect() {
    this.tone(523.25, 0.14, 'triangle', 0, 0.25)
    this.tone(659.25, 0.14, 'triangle', 0.11, 0.25)
    this.tone(783.99, 0.16, 'triangle', 0.22, 0.28)
    this.tone(1046.5, 0.36, 'triangle', 0.34, 0.3)
  }

  playWrong() {
    this.tone(240, 0.2, 'sawtooth', 0, 0.18)
    this.tone(175, 0.32, 'sawtooth', 0.18, 0.2)
  }

  playTimeUp() {
    this.tone(330, 0.18, 'square', 0, 0.16)
    this.tone(260, 0.18, 'square', 0.2, 0.16)
    this.tone(196, 0.4, 'square', 0.4, 0.18)
  }
}

export const soundEngine = new SoundEngine()
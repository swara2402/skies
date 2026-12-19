export interface InputState {
  throttle: boolean
  brake: boolean
  steerLeft: boolean
  steerRight: boolean
  handbrake: boolean
  reverseToggle: boolean
}

export class VehicleInput {
  private keys = new Set<string>()
  private reverseSelected = false
  readonly touch: InputState = {
    throttle: false,
    brake: false,
    steerLeft: false,
    steerRight: false,
    handbrake: false,
    reverseToggle: false,
  }
  private onPauseCallback: (() => void) | null = null
  private onHeadlightCallback: (() => void) | null = null
  private onInteractCallback: (() => void) | null = null
  private enabled = true

  constructor() {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false })
    window.addEventListener('keyup', this.handleKeyUp)
    window.addEventListener('blur', this.handleBlur)
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    if (!enabled) {
      this.keys.clear()
      this.reverseSelected = false
      this.resetTouch()
    }
  }

  setCallbacks(cbs: {
    onPause?: () => void
    onHeadlight?: () => void
    onInteract?: () => void
  }) {
    this.onPauseCallback = cbs.onPause ?? null
    this.onHeadlightCallback = cbs.onHeadlight ?? null
    this.onInteractCallback = cbs.onInteract ?? null
  }

  resetTouch() {
    this.touch.throttle = false
    this.touch.brake = false
    this.touch.steerLeft = false
    this.touch.steerRight = false
    this.touch.handbrake = false
    this.touch.reverseToggle = false
  }

  getState(): InputState {
    if (!this.enabled) {
      return {
        throttle: false,
        brake: false,
        steerLeft: false,
        steerRight: false,
        handbrake: false,
        reverseToggle: false,
      }
    }
    const reverseHeld = this.keys.has('s')
    return {
      // W/Up selects Drive; S selects Reverse. Both apply throttle while held.
      throttle: this.keys.has('w') || this.keys.has('arrowup') || reverseHeld || this.touch.throttle,
      // Down Arrow remains the keyboard brake; Space is the handbrake.
      brake: this.keys.has('arrowdown') || this.touch.brake,
      steerLeft: this.keys.has('a') || this.keys.has('arrowleft') || this.touch.steerLeft,
      steerRight: this.keys.has('d') || this.keys.has('arrowright') || this.touch.steerRight,
      handbrake: this.keys.has(' ') || this.touch.handbrake,
      reverseToggle: this.reverseSelected || reverseHeld || this.touch.reverseToggle,
    }
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null
    if (target && target.closest('input, textarea, select')) return

    const key = e.key.toLowerCase()
    // Direction keys also select a latched gear, so reverse remains selected
    // after S is released and can be driven with the accelerator if desired.
    if (this.enabled && (key === 's')) this.reverseSelected = true
    if (this.enabled && (key === 'w' || key === 'arrowup')) this.reverseSelected = false
    if (key === 'escape') {
      e.preventDefault()
      this.onPauseCallback?.()
      return
    }
    if (key === 'r') {
      if (!this.enabled) return
      this.reverseSelected = !this.reverseSelected
      e.preventDefault()
      return
    }
    if (key === 'l') {
      this.onHeadlightCallback?.()
      return
    }
    if (key === 'enter' || key === 'e') {
      this.onInteractCallback?.()
    }

    if (!this.enabled) return
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      e.preventDefault()
    }
    this.keys.add(key)
  }

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase())
  }

  private handleBlur = () => {
    this.keys.clear()
    this.reverseSelected = false
    this.resetTouch()
  }

  dispose() {
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    window.removeEventListener('blur', this.handleBlur)
  }
}
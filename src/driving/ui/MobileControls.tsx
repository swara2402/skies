import type { InputState } from '../vehicle/VehicleInput'

type Props = {
  touchInput: InputState
  visible: boolean
}

export function MobileControls({ touchInput, visible }: Props) {
  if (!visible) return null

  const bind = (key: keyof InputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      if (key === 'reverseToggle') {
        touchInput.reverseToggle = !touchInput.reverseToggle
      } else {
        touchInput[key] = true
      }
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault()
      if (key !== 'reverseToggle') touchInput[key] = false
    },
    onPointerCancel: () => {
      touchInput[key] = false
    },
  })

  const btnBase =
    'touch-none select-none grid place-items-center rounded-2xl border border-[#c8bea8]/30 bg-[#070c17]/75 text-ivory backdrop-blur-xs active:border-gold active:bg-gold/25 active:text-gold transition-colors'

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-14 z-20 flex items-end justify-between px-4 sm:hidden"
      aria-label="Touch driving controls"
    >
      {/* Left: Steering */}
      <div className="pointer-events-auto flex gap-2.5">
        <button
          type="button"
          aria-label="Steer left"
          className={`${btnBase} size-14 text-lg font-semibold`}
          {...bind('steerLeft')}
        >
          ←
        </button>
        <button
          type="button"
          aria-label="Steer right"
          className={`${btnBase} size-14 text-lg font-semibold`}
          {...bind('steerRight')}
        >
          →
        </button>
      </div>

      {/* Right: Brake / Gas */}
      <div className="pointer-events-auto flex gap-2.5">
        <button
          type="button"
          aria-label="Brake"
          className={`${btnBase} h-14 w-16 text-xs font-bold tracking-wider`}
          {...bind('brake')}
        >
          BRAKE
        </button>
        <button
          type="button"
          aria-label={touchInput.reverseToggle ? "Select drive" : "Select reverse"}
          aria-pressed={touchInput.reverseToggle}
          className={`${btnBase} h-12 w-12 text-[10px] font-bold tracking-wider`}
          {...bind('reverseToggle')}
        >
          {touchInput.reverseToggle ? 'REV ✓' : 'REV'}
        </button>
        <button
          type="button"
          aria-label="Accelerate"
          className={`${btnBase} h-16 w-16 border-gold/45 text-xs font-bold tracking-wider text-gold`}
          {...bind('throttle')}
        >
          DRIVE
        </button>
      </div>
    </div>
  )
}

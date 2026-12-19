const stars = [
  [6, 17, 1], [13, 34, .65], [19, 10, .8], [27, 25, .7], [36, 14, .9],
  [45, 31, .6], [54, 12, .8], [63, 28, .7], [72, 13, 1], [81, 31, .65],
  [90, 15, .8], [95, 42, .6], [9, 57, .6], [29, 48, .65], [74, 52, .7],
] as const

export function PromiseChapter({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <section className="fixed inset-0 z-50 isolate overflow-y-auto bg-[#050916] text-[#f7f0e5]" aria-label="My Promise">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#273451_0%,#111a31_46%,#050916_100%)]" />
        <div className="absolute -top-32 left-1/2 size-[min(80vw,800px)] -translate-x-1/2 rounded-full bg-[#b8a3e8]/[0.07] blur-[110px]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {stars.map(([x, y, r], i) => <g key={i}>
            <circle cx={x} cy={y} r={r * 3} fill="#f5d8ae" opacity=".08" />
            <circle cx={x} cy={y} r={r * .45} fill="#fff4df" opacity=".9" />
          </g>)}
          <g fill="none" stroke="#f8d9a9" strokeLinecap="round">
            <path d="M7 24 29 8" strokeWidth=".65" opacity=".55" />
            <path d="M54 36 82 14" strokeWidth="1.15" opacity=".85" />
            <path d="M67 75 83 62" strokeWidth=".55" opacity=".5" />
            <path d="M54 36 62 30" strokeWidth="3" opacity=".13" />
          </g>
          <g fill="#fff1d6">
            <circle cx="29" cy="8" r=".8" /><circle cx="82" cy="14" r="1" /><circle cx="83" cy="62" r=".7" />
          </g>
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(180deg,transparent_0%,#0b1425_58%,#050916_100%)]" />
        <svg className="absolute inset-x-0 bottom-0 h-[40%] w-full" viewBox="0 0 1440 420" preserveAspectRatio="none">
          <path d="M0 210 130 100 245 185 390 65 520 195 665 105 810 205 960 78 1100 190 1240 85 1440 210V420H0Z" fill="#152139" />
          <path d="m340 105 50-40 58 65-44-22-24 8-17-12Z M910 116l50-38 60 72-48-22-21 8-18-13Z" fill="#dce5f2" fillOpacity=".18" />
          <path d="M0 280 180 190 330 270 500 175 670 285 850 185 1020 280 1190 185 1440 285V420H0Z" fill="#091323" />
          <path d="M0 330 Q220 285 430 325 T850 320 T1250 325 T1440 315V420H0Z" fill="#050b15" />
        </svg>
      </div>

      <button onClick={onClose} className="absolute right-5 top-5 z-10 rounded-full border border-white/25 bg-[#07101b]/65 px-5 py-3 text-sm text-white backdrop-blur-md transition hover:border-[#e8c58d] hover:text-[#e8c58d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8c58d]">
        Return to the road <span aria-hidden="true">×</span>
      </button>

      <div className="relative z-[1] mx-auto flex min-h-full w-full max-w-4xl flex-col items-center px-6 pb-16 pt-[min(48vh,390px)] text-center">
        <p className="mb-4 text-[10px] font-bold tracking-[.42em] text-[#e8c58d] sm:text-xs">DESTINATION SIX · A SKY FULL OF WISHES</p>
        <h2 className="font-display text-5xl italic leading-none text-[#f7f0e5] drop-shadow-[0_2px_24px_#e8c58d55] sm:text-7xl">My Promise</h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-[#d0d9e6] sm:text-base">Some wishes are beautiful because we choose to turn them into actions. Every shooting star is a little reminder of a promise worth keeping.</p>

        <div className="mt-9 w-full max-w-3xl rounded-3xl border border-[#e8c58d]/20 bg-[#0b1525]/80 p-6 text-left shadow-[0_20px_90px_#0009] backdrop-blur-xl sm:p-9">
          <p className="text-[10px] font-bold tracking-[.3em] text-[#e8c58d]">THE PROMISES I WANT TO KEEP</p>
          {message.trim() ? (
            <p className="mt-5 whitespace-pre-wrap font-display text-2xl leading-relaxed text-[#f5f1e9] sm:text-3xl">{message}</p>
          ) : (
            <p className="mt-5 font-display text-2xl italic leading-relaxed text-[#d7dfeb] sm:text-3xl">Write the promises you genuinely intend to keep — the changes you will make, the care you will show, and the ways you will let your actions speak. Let these be commitments, not just wishes.</p>
          )}
        </div>
        <p className="mt-7 text-xs tracking-[.12em] text-[#b8c6d2]">A wish becomes a promise when we choose to show up for it.</p>
      </div>
    </section>
  )
}

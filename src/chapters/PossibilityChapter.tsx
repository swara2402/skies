const stars = [
  [5, 16, .7], [12, 29, .55], [20, 12, .8], [28, 22, .55], [38, 9, .7],
  [48, 20, .5], [59, 11, .8], [69, 25, .55], [78, 12, .7], [89, 23, .6],
  [95, 9, .5], [16, 48, .5], [34, 42, .45], [73, 45, .5], [91, 51, .45],
] as const

export function PossibilityChapter({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <section className="fixed inset-0 z-50 isolate overflow-y-auto bg-[#080b19] text-[#f7f0e5]" aria-label="The Possibility of Us">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_66%,#76516a_0%,#30243f_32%,#14182d_66%,#080b19_100%)]" />
        <div className="absolute bottom-[24%] left-1/2 size-[min(58vw,520px)] -translate-x-1/2 rounded-full bg-[#e5a982]/[0.13] blur-[100px]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {stars.map(([x, y, r], i) => <g key={i}>
            <circle cx={x} cy={y} r={r * 2.8} fill="#fff0d9" opacity=".08" />
            <circle cx={x} cy={y} r={r * .4} fill="#fff4e7" opacity=".8" />
          </g>)}
          <path d="M8 18 21 9M73 16 88 7" stroke="#f8d9b8" strokeWidth=".45" opacity=".35" />
          <circle cx="21" cy="9" r=".55" fill="#fff0d9" /><circle cx="88" cy="7" r=".55" fill="#fff0d9" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-[47%] bg-[linear-gradient(180deg,transparent_0%,#111323_42%,#080b15_100%)]" />
        <svg className="absolute inset-x-0 bottom-0 h-[48%] w-full" viewBox="0 0 1440 440" preserveAspectRatio="none">
          <path d="M0 205 145 125 270 195 420 75 560 205 700 112 840 205 990 83 1130 192 1280 95 1440 205V440H0Z" fill="#29243a" />
          <path d="m370 119 50-44 60 75-46-25-22 8-18-14Z M940 126l50-43 62 73-48-22-22 8-18-13Z" fill="#e9d7d0" fillOpacity=".16" />
          <path d="M0 275 165 190 330 280 500 185 670 285 835 190 1010 282 1190 190 1440 280V440H0Z" fill="#141a2c" />
          <path d="M0 340 Q210 300 430 335 T850 330 T1240 334 T1440 320V440H0Z" fill="#080d19" />
          <path d="M640 440 695 286 745 286 810 440Z" fill="#dca98c" opacity=".07" />
          <path d="M696 440 718 300 733 300 755 440Z" fill="#f1c5a5" opacity=".12" />
        </svg>
        <div className="absolute bottom-[19%] left-1/2 h-28 w-[45%] -translate-x-1/2 rounded-[50%] bg-[#dca98c]/[0.12] blur-3xl" />
      </div>

      <button onClick={onClose} className="absolute right-5 top-5 z-10 rounded-full border border-white/25 bg-[#07101b]/65 px-5 py-3 text-sm text-white backdrop-blur-md transition hover:border-[#e8c58d] hover:text-[#e8c58d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8c58d]">
        Return to the road <span aria-hidden="true">×</span>
      </button>

      <div className="relative z-[1] mx-auto flex min-h-full w-full max-w-4xl flex-col items-center px-6 pb-16 pt-[min(49vh,410px)] text-center">
        <p className="mb-4 text-[10px] font-bold tracking-[.42em] text-[#e9c5aa] sm:text-xs">THE FINAL DESTINATION · A NEW HORIZON</p>
        <h2 className="font-display text-5xl italic leading-none text-[#fff4e9] drop-shadow-[0_2px_28px_#e8b99a66] sm:text-7xl">The Possibility of Us</h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-[#e0d5dc] sm:text-base">After everything this journey has held, there is one thing I still wanted to say — gently, honestly, and without asking you to feel anything you don't.</p>

        <div className="mt-9 w-full max-w-3xl rounded-3xl border border-[#e8c5aa]/20 bg-[#101323]/80 p-6 text-left shadow-[0_20px_90px_#0009] backdrop-blur-xl sm:p-9">
          <p className="text-[10px] font-bold tracking-[.3em] text-[#e9c5aa]">A LETTER FROM MY HEART</p>
          {message.trim() ? (
            <p className="mt-5 whitespace-pre-wrap font-display text-xl leading-relaxed text-[#f5f1e9] sm:text-2xl">{message}</p>
          ) : (
            <p className="mt-5 font-display text-xl italic leading-relaxed text-[#e7dce0] sm:text-2xl">Tell him why you still choose this possibility, what you hope to experience together, what you would do differently, and the kind of relationship you want to build — with honesty, patience, and room for both of you.</p>
          )}
        </div>

        <div className="mt-10">
          <p className="font-display text-4xl italic text-[#f1c9a9] drop-shadow-[0_2px_22px_#e8b99a55] sm:text-6xl">Should we start again?</p>
          <p className="mx-auto mt-4 max-w-lg text-xs leading-6 tracking-wide text-[#d0c5d0] sm:text-sm">Only if it feels right to both of us. Whatever your answer is, it deserves to be honest.</p>
        </div>
        <p className="mt-9 text-[10px] tracking-[.3em] text-[#b9aebc]">THE END OF THIS JOURNEY · THE BEGINNING IS OURS TO CHOOSE</p>
      </div>
    </section>
  )
}

const stars = [
  [7, 16, .8], [14, 31, .55], [21, 12, .7], [29, 24, .55], [37, 9, .8],
  [45, 29, .5], [55, 13, .7], [64, 27, .55], [73, 10, .75], [82, 25, .55],
  [91, 14, .7], [96, 38, .5], [10, 54, .55], [27, 48, .6], [78, 51, .55], [90, 58, .5],
] as const

export function EclipseChapter({
  reflections, accountability, eclipsePassed, onContinue, onRevisit, onClose,
}: {
  reflections: string
  accountability: string
  eclipsePassed: boolean
  onContinue: () => void
  onRevisit: () => void
  onClose: () => void
}) {
  return (
    <section className="fixed inset-0 z-50 isolate overflow-y-auto bg-[#070813] text-[#f5f0e8]" aria-label="My Mistakes and I'm Sorry">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#35213b_0%,#17172d_40%,#070813_100%)]" />
        <div className="absolute left-1/2 top-[23%] size-[min(75vw,760px)] -translate-x-1/2 rounded-full bg-[#e99b6c]/[0.07] blur-[100px]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {stars.map(([x,y,r],i)=><g key={i}><circle cx={x} cy={y} r={r*2.6} fill="#ffe2c1" opacity=".08"/><circle cx={x} cy={y} r={r*.12} fill="#fff4e8" opacity=".85"/></g>)}
        </svg>
        <div className="absolute left-1/2 top-[27%] size-[min(52vw,430px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#f8d3a2_0%,#e8a56f_55%,#a95f64_78%,#5b405c_100%)] shadow-[0_0_55px_#f2b47c88,0_0_150px_#d88c9a44]" />
        <div className={`absolute left-1/2 top-[27%] size-[min(52vw,430px)] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#11101e_0%,#050711_72%)] shadow-[-22px_0_42px_#050711aa] transition-transform duration-[2600ms] ease-in-out ${eclipsePassed ? 'translate-x-[min(31vw,270px)]' : '-translate-x-[calc(50%-10px)]'}`} />
        <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(180deg,transparent,#10101d_55%,#070813)]" />
        <svg className="absolute inset-x-0 bottom-0 h-[40%] w-full" viewBox="0 0 1440 380" preserveAspectRatio="none">
          <path d="M0 180 130 95 250 165 390 60 520 170 670 80 800 175 960 62 1110 175 1270 72 1440 165V380H0Z" fill="#171526"/>
          <path d="m340 103 50-43 58 66-45-22-22 8-18-13Z M910 108l50-46 62 76-48-22-20 8-18-13Z" fill="#ead8d1" fillOpacity=".13"/>
          <path d="M0 245 170 170 330 245 500 160 670 250 850 168 1020 250 1190 170 1440 245V380H0Z" fill="#0b0c18"/>
          <path d="M0 290 Q250 250 480 292 T940 284 T1440 290V380H0Z" fill="#050711"/>
        </svg>
      </div>

      <button onClick={onClose} className="absolute right-5 top-5 z-10 rounded-full border border-white/25 bg-[#0b0b18]/65 px-5 py-3 text-sm text-white backdrop-blur-md transition hover:border-[#e8c58d] hover:text-[#e8c58d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8c58d]">
        Return to the road <span aria-hidden="true">×</span>
      </button>

      <div className="relative z-[1] mx-auto flex min-h-full w-full max-w-4xl flex-col items-center px-6 pb-16 pt-[min(58vh,510px)] text-center">
        <p className="mb-4 text-[10px] font-bold tracking-[.42em] text-[#e7b8a8] sm:text-xs">{eclipsePassed ? 'PAGE 2 OF 2 · AFTER THE ECLIPSE' : 'PAGE 1 OF 2 · THE ECLIPSE'}</p>
        <h2 className="font-display text-5xl italic leading-none text-[#f7eee8] drop-shadow-[0_2px_24px_#e7a68b55] sm:text-7xl">{eclipsePassed ? 'After the Eclipse' : 'The Eclipse'}</h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-[#d9d2dd] sm:text-base">
          {eclipsePassed
            ? 'I know an apology cannot undo the past. I can only be honest about the hurt, and show through my actions what I am willing to change.'
            : 'Before the light can return, I want to be honest about the shadows I brought into our story.'}
        </p>

        <div className="mt-9 w-full max-w-3xl rounded-3xl border border-[#e7b8a8]/20 bg-[#100f1d]/75 p-6 text-left shadow-[0_20px_90px_#0009] backdrop-blur-xl sm:p-9">
          <p className="text-[10px] font-bold tracking-[.3em] text-[#e7b8a8]">{eclipsePassed ? 'WHAT I WANT YOU TO KNOW' : 'WHAT I NEED TO ACKNOWLEDGE'}</p>
          {(eclipsePassed ? accountability : reflections).trim() ? (
            <p className="mt-5 whitespace-pre-wrap font-display text-2xl leading-relaxed text-[#f5f0e8] sm:text-3xl">{eclipsePassed ? accountability : reflections}</p>
          ) : (
            <p className="mt-5 font-display text-2xl italic leading-relaxed text-[#d7d0dc] sm:text-3xl">
              {eclipsePassed
                ? 'This space is waiting for your sincere apology — what you understand now, what you are sorry for, and the changes you intend to make.'
                : 'This space is waiting for your honest reflection — what happened, how it may have affected him, and what you take responsibility for.'}
            </p>
          )}
        </div>

        <button onClick={eclipsePassed ? onRevisit : onContinue} className="mt-7 rounded-full border border-[#e7b8a8]/45 bg-[#241824]/75 px-7 py-3.5 text-sm font-semibold tracking-wide text-[#f6e7dd] shadow-[0_8px_35px_#0005] backdrop-blur-md transition hover:border-[#f2c9a7] hover:bg-[#392338] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c9a7]">
          {eclipsePassed ? 'Turn back to page one' : 'Turn to page two · I’m Sorry'}
          <span className="ml-3" aria-hidden="true">→</span>
        </button>
        <p className="mt-6 max-w-lg text-xs leading-6 tracking-wide text-[#bdb4c3]">
          {eclipsePassed
            ? 'As the shadow moves away, the light returns. An apology cannot erase what happened, but it can make room for honesty and change.'
            : 'The eclipse is not the end of the light. It is a moment to face what went wrong before choosing how to move forward.'}
        </p>
      </div>
    </section>
  )
}

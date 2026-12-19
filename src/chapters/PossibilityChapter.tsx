import { useState } from 'react'

const stars = [
  [5, 16, .7], [12, 29, .55], [20, 12, .8], [28, 22, .55], [38, 9, .7],
  [48, 20, .5], [59, 11, .8], [69, 25, .55], [78, 12, .7], [89, 23, .6],
  [95, 9, .5], [16, 48, .5], [34, 42, .45], [73, 45, .5], [91, 51, .45],
] as const

export function PossibilityChapter({ message, onClose }: { message: string; onClose: () => void }) {
  const [letterOpen, setLetterOpen] = useState(false)
  const [questionOpen, setQuestionOpen] = useState(false)
  return (
    <section className="fixed inset-0 z-50 isolate overflow-y-auto bg-[#080b19] text-[#f7f0e5]" aria-label="The Possibility of Us">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_62%,#8b5c76_0%,#392942_35%,#171a30_68%,#080b19_100%)]" />
        <div className="absolute bottom-[24%] left-1/2 size-[min(58vw,520px)] -translate-x-1/2 rounded-full bg-[#e5a982]/[0.17] blur-[100px]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100">
          {stars.map(([x,y,r],i)=><g key={i}><circle cx={x} cy={y} r={r*3} fill="#fff0d9" opacity=".1"/><circle cx={x} cy={y} r={r*.4} fill="#fff4e7" opacity=".85"/></g>)}
          <path d="M8 18 21 9M73 16 88 7" stroke="#f8d9b8" strokeWidth=".45" opacity=".4"/>
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-[47%] bg-[linear-gradient(180deg,transparent,#111323_42%,#080b15)]" />
        <svg className="absolute inset-x-0 bottom-0 h-[48%] w-full" viewBox="0 0 1440 440" preserveAspectRatio="none">
          <path d="M0 205 145 125 270 195 420 75 560 205 700 112 840 205 990 83 1130 192 1280 95 1440 205V440H0Z" fill="#29243a"/>
          <path d="M0 275 165 190 330 280 500 185 670 285 835 190 1010 282 1190 190 1440 280V440H0Z" fill="#141a2c"/>
          <path d="M0 340 Q210 300 430 335 T850 330 T1240 334 T1440 320V440H0Z" fill="#080d19"/>
        </svg>
      </div>
      <button onClick={onClose} className="absolute right-5 top-5 z-20 rounded-full border border-white/25 bg-[#07101b]/65 px-5 py-3 text-sm text-white backdrop-blur-md hover:border-[#e8c58d]">Return to the road ×</button>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center px-6 pb-20 pt-28 text-center">
        <p className="text-[10px] font-bold tracking-[.42em] text-[#e9c5aa] sm:text-xs">THE FINAL DESTINATION · A NEW HORIZON</p>
        <h2 className="mt-5 font-display text-5xl italic text-[#fff4e9] drop-shadow-[0_2px_28px_#e8b99a66] sm:text-7xl">The Possibility of Us</h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-[#e0d5dc] sm:text-base">We have travelled through memories, the things I love about you, the parts I wish I could change, and the promises I hope to keep. There is one last thing I wanted to share — gently, with no expectation.</p>

        {!letterOpen ? (
          <div className="mt-12 flex flex-col items-center">
            <div className="relative grid h-44 w-36 place-items-center rounded-t-md border border-[#e8c5aa]/45 bg-gradient-to-br from-[#f1d9bd] via-[#d5b69d] to-[#987d83] shadow-[0_18px_70px_#0008] transition-transform duration-700 hover:-translate-y-2">
              <div className="absolute inset-3 border border-[#6c5260]/35" />
              <span className="font-display text-4xl italic text-[#594653]">Us</span>
              <span className="absolute -bottom-3 left-1/2 size-6 -translate-x-1/2 rotate-45 border border-[#e8c5aa]/50 bg-[#a36d78]" />
            </div>
            <p className="mt-8 font-display text-2xl italic text-[#f2d3bd]">One last letter, from my heart.</p>
            <button onClick={() => setLetterOpen(true)} className="mt-6 rounded-full border border-[#e8c5aa]/55 bg-[#34263d]/80 px-8 py-3.5 text-sm font-semibold text-[#fff1e5] shadow-lg transition hover:bg-[#50334a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f1c9a9]">Open the final letter →</button>
          </div>
        ) : (
          <div className="mt-10 w-full max-w-3xl animate-[fade-in_900ms_ease-out] rounded-3xl border border-[#e8c5aa]/25 bg-[#101323]/85 p-7 text-left shadow-[0_20px_90px_#0009] backdrop-blur-xl sm:p-10">
            <p className="text-[10px] font-bold tracking-[.3em] text-[#e9c5aa]">A LETTER FROM MY HEART</p>
            <p className="mt-6 whitespace-pre-wrap font-display text-xl leading-relaxed text-[#f5f1e9] sm:text-2xl">{message.trim() || 'This letter is waiting for your words — why this possibility still matters, what you hope to experience together, what you would do differently, and the kind of relationship you want to build. Keep it honest, patient, and free of pressure.'}</p>
            <p className="mt-7 font-display text-lg italic text-[#e9c5aa]">With all the honesty I can offer.</p>
            {!questionOpen && <button onClick={() => setQuestionOpen(true)} className="mt-8 rounded-full border border-[#e8c5aa]/50 px-6 py-3 text-sm text-[#f8dfce] transition hover:bg-[#e8c5aa]/10">There is one last question…</button>}
          </div>
        )}

        {questionOpen && (
          <div className="mt-10 animate-[fade-in_1200ms_ease-out] pb-4">
            <div className="mx-auto mb-5 h-px w-24 bg-gradient-to-r from-transparent via-[#e8c5aa] to-transparent" />
            <p className="font-display text-4xl italic text-[#f1c9a9] drop-shadow-[0_2px_22px_#e8b99a55] sm:text-6xl">Should we start again?</p>
            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#d0c5d0]">Only if it feels right to both of us. You don't owe me a particular answer. I just wanted you to know that the possibility is still here, if you ever want it too.</p>
            <p className="mt-8 text-[10px] tracking-[.3em] text-[#b9aebc]">THE END OF THIS JOURNEY · THE BEGINNING IS OURS TO CHOOSE</p>
          </div>
        )}
      </div>
    </section>
  )
}

import { useState } from 'react'

const stars = [
  { x: 12, y: 24, label: 'Be present' }, { x: 29, y: 13, label: 'Listen' },
  { x: 47, y: 28, label: 'Choose kindness' }, { x: 66, y: 12, label: 'Grow together' },
  { x: 83, y: 30, label: 'Show up' }, { x: 22, y: 53, label: 'Keep learning' },
  { x: 73, y: 55, label: 'Keep choosing' },
] as const

export function PromiseChapter({ message, onClose }: { message: string; onClose: () => void }) {
  const [chosen, setChosen] = useState<number | null>(null)
  const promises = message.split(/\n+/).map(line => line.trim()).filter(Boolean)
  const selectedText = chosen === null ? '' : promises.length ? promises[chosen % promises.length] : stars[chosen].label
  return (
    <section className="fixed inset-0 z-50 isolate overflow-y-auto bg-[#050916] text-[#f7f0e5]" aria-label="My Promise">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_28%,#34415e_0%,#171c36_45%,#070b19_100%)]" />
        <div className="absolute left-1/2 top-[18%] h-[32rem] w-[52rem] -translate-x-1/2 rounded-full bg-[#c7a9ed]/[0.07] blur-[110px]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => <circle key={i} cx={(i * 37) % 100} cy={(i * 19) % 72} r={i % 7 === 0 ? '.19' : '.09'} fill="#fff2d8" opacity={i % 4 === 0 ? '.8' : '.42'} />)}
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-[45%] bg-[linear-gradient(180deg,transparent,#10182a_65%,#050916)]" />
        <svg className="absolute inset-x-0 bottom-0 h-[43%] w-full" viewBox="0 0 1440 420" preserveAspectRatio="none">
          <path d="M0 210 130 100 245 185 390 65 520 195 665 105 810 205 960 78 1100 190 1240 85 1440 210V420H0Z" fill="#18233b" />
          <path d="M0 280 180 190 330 270 500 175 670 285 850 185 1020 280 1190 185 1440 285V420H0Z" fill="#091323" />
          <path d="M0 330 Q220 285 430 325 T850 320 T1250 325 T1440 315V420H0Z" fill="#050b15" />
        </svg>
      </div>
      <button onClick={onClose} className="absolute right-5 top-5 z-20 rounded-full border border-white/25 bg-[#07101b]/65 px-5 py-3 text-sm text-white backdrop-blur-md hover:border-[#e8c58d]">Return to the road ×</button>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col items-center px-6 pb-16 pt-24 text-center">
        <p className="text-[10px] font-bold tracking-[.42em] text-[#e8c58d] sm:text-xs">DESTINATION SIX · A SKY FULL OF WISHES</p>
        <h2 className="mt-4 font-display text-5xl italic text-[#fff4e5] drop-shadow-[0_2px_28px_#e8c58d66] sm:text-7xl">My Promise</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-[#d0d9e6] sm:text-base">Every shooting star carries a wish. Choose one, and let it remind us that a promise is something we practise, not just something we say.</p>

        <div className="relative mt-8 h-64 w-full max-w-3xl sm:h-72" aria-label="Choose a shooting star">
          {stars.map((star, index) => (
            <button key={star.label} onClick={() => setChosen(index)} aria-label={`Reveal promise: ${star.label}`} aria-pressed={chosen === index}
              className={`group absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition duration-300 hover:scale-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f8d9a9] ${chosen === index ? 'scale-125' : ''}`}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}>
              <span className={`absolute size-9 rounded-full blur-xl transition ${chosen === index ? 'bg-[#ffe2a8]/70' : 'bg-[#f8d9a9]/20 group-hover:bg-[#ffe2a8]/60'}`} />
              <span className="relative text-2xl text-[#fff2d6] drop-shadow-[0_0_12px_#f8d9a9]">✦</span>
              <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap text-[9px] tracking-wider text-[#e8d5b9] opacity-0 transition group-hover:opacity-100">{star.label}</span>
            </button>
          ))}
        </div>

        <div className="min-h-40 w-full max-w-3xl rounded-3xl border border-[#e8c58d]/25 bg-[#0b1525]/85 p-7 text-left shadow-[0_20px_90px_#0009] backdrop-blur-xl sm:p-10" aria-live="polite">
          <p className="text-[10px] font-bold tracking-[.3em] text-[#e8c58d]">{chosen === null ? 'A LITTLE PROMISE' : `WISH ${chosen + 1} · A PROMISE TO KEEP`}</p>
          <p className="mt-5 font-display text-2xl italic leading-relaxed text-[#f5f1e9] sm:text-3xl">
            {chosen === null ? 'Choose a glowing star above. Each one holds a reminder of the care and effort that make a promise real.' : selectedText}
          </p>
          {chosen !== null && <p className="mt-4 text-xs leading-6 text-[#c4cbd8]">A promise matters most when it shows up in the little things, again and again.</p>}
        </div>
        <p className="mt-7 max-w-lg text-xs leading-6 tracking-wide text-[#b8c6d2]">May every wish become an action, and every action become a reason to feel safe and loved.</p>
      </div>
    </section>
  )
}

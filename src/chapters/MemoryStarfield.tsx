import { useState } from 'react'
import { useMedia } from '../storage'
import type { Memory } from '../defaults'

const memoryStars = [
  { left: '12%', top: '24%', size: 'size-3', glow: 'shadow-[0_0_22px_9px_#f6d8ff88]' },
  { left: '27%', top: '15%', size: 'size-2.5', glow: 'shadow-[0_0_20px_8px_#f9e5ff88]' },
  { left: '43%', top: '31%', size: 'size-3.5', glow: 'shadow-[0_0_25px_10px_#ffe1f088]' },
  { left: '59%', top: '18%', size: 'size-2.5', glow: 'shadow-[0_0_20px_8px_#f9e5ff88]' },
  { left: '75%', top: '29%', size: 'size-3', glow: 'shadow-[0_0_22px_9px_#f6d8ff88]' },
  { left: '89%', top: '43%', size: 'size-2.5', glow: 'shadow-[0_0_20px_8px_#f9e5ff88]' },
  { left: '31%', top: '53%', size: 'size-3', glow: 'shadow-[0_0_22px_9px_#f6d8ff88]' },
  { left: '68%', top: '56%', size: 'size-4', glow: 'shadow-[0_0_30px_13px_#ffe2a0aa]' },
]

export function MemoryStarfield({ memories, onClose }: { memories: Memory[]; onClose: () => void }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [discovered, setDiscovered] = useState<number[]>([])
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const selected = selectedIndex === null ? null : memories[selectedIndex] ?? null
  const photo = useMedia(selected?.media ?? '')

  const openMemory = (index: number) => {
    setDiscovered(current => current.includes(index) ? current : [...current, index])
    setSelectedIndex(index)
  }

  return (
    <section className="memory-universe fixed inset-0 z-[70] overflow-hidden bg-[#090515] text-ivory" aria-label="Our memories beneath the stars">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_48%_86%,#f5a0a044_0%,transparent_35%),linear-gradient(180deg,#080412_0%,#170b2c_48%,#57264f_76%,#f0a071_100%)]" />
        <div className="absolute -left-[28%] top-[-24%] h-[118%] w-[82%] rotate-[-18deg] rounded-[50%] bg-[radial-gradient(ellipse_at_50%_50%,#b45be45c_0%,#8c45c13d_28%,#6b39a51c_52%,transparent_72%)] blur-2xl" />
        <div className="absolute -left-[12%] top-[-8%] h-[100%] w-[48%] rotate-[-18deg] rounded-[50%] bg-[radial-gradient(ellipse_at_50%_50%,#d6a1f02b_0%,#b56bd52a_32%,transparent_70%)] blur-xl" />
        <div className="absolute inset-x-0 bottom-[12%] h-[24%] bg-[radial-gradient(ellipse_at_50%_100%,#ffb17c9c_0%,#d66d8580_27%,transparent_72%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-[20%] bg-[#080711]" style={{ clipPath: 'polygon(0 42%, 4% 30%, 7% 37%, 12% 18%, 16% 34%, 21% 29%, 25% 45%, 31% 36%, 36% 53%, 42% 38%, 47% 49%, 52% 23%, 57% 37%, 62% 32%, 68% 49%, 73% 35%, 78% 44%, 83% 21%, 88% 36%, 93% 26%, 100% 40%, 100% 100%, 0 100%)' }} />
        <div className="absolute inset-x-0 bottom-0 h-[13%] bg-[#03030a]" style={{ clipPath: 'polygon(0 32%, 8% 17%, 14% 39%, 20% 22%, 27% 43%, 34% 18%, 41% 37%, 48% 13%, 56% 39%, 64% 20%, 72% 43%, 79% 19%, 87% 37%, 94% 16%, 100% 31%, 100% 100%, 0 100%)' }} />
        {Array.from({ length: 210 }, (_, i) => (
          <span key={i} className="absolute rounded-full bg-[#fff7ff]" style={{ left: ((i * 47 + 13) % 100) + '%', top: ((i * 71 + 5) % 88) + '%', width: i % 17 === 0 ? 2.5 : i % 4 === 0 ? 1.7 : 1, height: i % 17 === 0 ? 2.5 : i % 4 === 0 ? 1.7 : 1, opacity: 0.24 + (i % 6) * 0.11, boxShadow: i % 17 === 0 ? '0 0 8px 2px #e7baff88' : undefined }} />
        ))}
      </div>

      <header className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 px-5 py-5 sm:px-10 sm:py-7">
        <div className="drop-shadow-[0_2px_14px_#16051f]">
          <p className="text-[10px] font-bold tracking-[.32em] text-[#f0c4df]">CHAPTER 02</p>
          <h2 className="mt-1 font-serif text-2xl text-white sm:text-3xl">Our Memories</h2>
          <p className="mt-1 max-w-[17rem] text-xs text-[#f1d9e9]/80 sm:max-w-none">Some moments never fade. Find them among the stars.</p>
        </div>
        <button type="button" onClick={onClose} className="rounded-full border border-white/25 bg-[#10091c]/55 px-4 py-2 text-xs text-white backdrop-blur-md transition hover:bg-white/15 sm:text-sm">Return to the car</button>
      </header>

      <div className="absolute inset-0">
        {memoryStars.map((pos, i) => {
          const item = memories[i]
          const isDiscovered = discovered.includes(i)
          const isHovered = hoveredIndex === i
          return (
            <button key={item?.id ?? ('memory-star-' + i)} type="button"
              aria-label={item ? ('Open memory: ' + (item.title || ('Memory ' + (i + 1)))) : ('Open memory star ' + (i + 1))}
              aria-pressed={isDiscovered}
              onClick={() => openMemory(i)}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(current => current === i ? null : current)}
              onFocus={() => setHoveredIndex(i)}
              onBlur={() => setHoveredIndex(current => current === i ? null : current)}
              className="group absolute z-10 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#fff0d2]"
              style={{ left: pos.left, top: pos.top }}>
              <span className={'absolute ' + pos.size + ' rounded-full bg-[#fff5e8] transition-all duration-500 ' + pos.glow + (isHovered ? ' scale-150 shadow-[0_0_36px_16px_#ffe6f8bb]' : '') + (isDiscovered ? ' bg-[#ffe0a1] shadow-[0_0_28px_12px_#ffd98caa]' : '')} />
              <span className={'absolute size-9 rounded-full border transition-all duration-500 ' + (isHovered ? 'scale-150 border-white/60 bg-white/10' : isDiscovered ? 'scale-125 border-[#ffe0a1]/55' : 'border-white/0')} />
              <span className={'pointer-events-none absolute left-1/2 top-[calc(100%+3px)] -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 bg-[#12091e]/75 px-3 py-1.5 text-[10px] text-white/95 opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 ' + (isHovered ? 'translate-y-0 opacity-100' : 'translate-y-1')}>
                {item?.title || (i === 7 ? 'One more little thing' : 'A story waiting in the stars')}
              </span>
            </button>
          )
        })}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-[5%] z-10 text-center">
        <p className="font-serif text-sm italic tracking-wide text-[#f7dce9]/75 sm:text-base">Every star holds a moment. Together, they make our universe.</p>
      </div>

      {selectedIndex !== null && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-[#080412]/75 p-4 backdrop-blur-md motion-safe:animate-[arrive_.35s_both]" role="dialog" aria-modal="true" aria-label={selected?.title || 'A memory from our sky'}>
          <article className="relative max-h-[86dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e6bfe0]/35 bg-[linear-gradient(145deg,#21132c_0%,#101323_70%,#171020_100%)] p-5 shadow-[0_20px_90px_#000b] sm:p-8">
            <button type="button" onClick={() => setSelectedIndex(null)} className="absolute right-4 top-4 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs text-mist transition hover:bg-white/10">Back to stars</button>
            <p className="pr-28 text-[10px] font-bold tracking-[.22em] text-[#edc4df]">A MEMORY FROM OUR SKY</p>
            {selected ? (
              <>
                <h3 className="mt-4 font-serif text-2xl text-white">{selected.title || 'A little memory'}</h3>
                {selected.date && <p className="mt-1 text-xs text-[#d6c2d6]">{selected.date}</p>}
                {photo && <img src={photo} alt={selected.title ? ('Photograph for ' + selected.title) : 'Memory photograph'} className="mt-5 max-h-64 w-full rounded-xl object-cover" />}
                <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#f6edf6]">{selected.message}</p>
                {selected.detail && <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#d8c9dc]">{selected.detail}</p>}
              </>
            ) : (
              <>
                <h3 className="mt-4 font-serif text-2xl text-white">A star waiting for a memory</h3>
                <p className="mt-4 text-sm leading-7 text-[#d8c9dc]">This place is yours. Add a photograph, a little story and a date in the private studio, and this star will keep it safe here.</p>
              </>
            )}
            <button type="button" onClick={() => setSelectedIndex(null)} className="mt-6 rounded-full border border-[#e6bfe0]/40 px-4 py-2 text-sm text-[#f5ddec] transition hover:bg-white/10">Return to our sky</button>
          </article>
        </div>
      )}
    </section>
  )
}

import { useState } from 'react'
import { useMedia, type } from '../storage'
import type { Memory } from '../defaults'

const positions = [
  { left: '13%', top: '24%' }, { left: '31%', top: '17%' }, { left: '48%', top: '31%' },
  { left: '70%', top: '18%' }, { left: '84%', top: '35%' }, { left: '20%', top: '61%' },
  { left: '43%', top: '72%' }, { left: '64%', top: '58%' }, { left: '88%', top: '72%' },
  { left: '8%', top: '82%' }, { left: '54%', top: '12%' }, { left: '76%', top: '84%' },
]

export function MemoryStarfield({ memories, onClose }: { memories: Memory[]; onClose: () => void }) {
  const [selected, setSelected] = useState<Memory | null>(null)
  const photo = useMedia(selected?.media ?? '')
  return (
    <section className="fixed inset-0 z-[70] overflow-hidden bg-[radial-gradient(ellipse_at_50%_110%,#17294a_0%,#091225_48%,#030711_100%)] text-ivory" aria-label="Our memories beneath the stars">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {Array.from({ length: 90 }, (_, i) => (
          <span key={i} className="absolute size-[2px] rounded-full bg-[#f6f1e8]" style={{ left: `${(i * 37 + 11) % 100}%`, top: `${(i * 61 + 7) % 100}%`, opacity: 0.28 + (i % 5) * 0.13 }} />
        ))}
        <div className="absolute -inset-x-10 top-[28%] h-[42%] rotate-[-9deg] bg-[radial-gradient(ellipse_at_50%_50%,#7895c51c,transparent_68%)] blur-2xl" />
      </div>
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 px-5 py-5 sm:px-10">
        <div>
          <p className="text-[10px] font-bold tracking-[.3em] text-[#cbb58e]">CHAPTER 02</p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl">Our Memories</h2>
          <p className="mt-1 text-xs text-[#b8c3d5]">Choose a star and see what it holds.</p>
        </div>
        <button type="button" onClick={onClose} className="rounded-full border border-white/25 bg-[#08101e]/70 px-4 py-2 text-sm text-white hover:bg-white/10">Return to the car</button>
      </header>
      <div className="absolute inset-0">
        {memories.map((item, i) => {
          const pos = positions[i % positions.length]
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Open memory: ${item.title || `Memory ${i + 1}`}`}
              onClick={() => setSelected(item)}
              className="group absolute z-10 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#fff4d8]"
              style={pos}
            >
              <span className="absolute size-2 rounded-full bg-[#fff5d9] shadow-[0_0_10px_4px_#fff4d988] transition-all duration-300 group-hover:size-4 group-hover:shadow-[0_0_24px_12px_#fff4d9aa] group-focus-visible:size-4" />
              <span className="absolute size-8 rounded-full border border-[#fff2d8]/0 transition-all duration-300 group-hover:border-[#fff2d8]/35 group-hover:scale-150 group-focus-visible:border-[#fff2d8]/50" />
            </button>
          )
        })}
      </div>
      {memories.length === 0 && (
        <p className="absolute left-1/2 top-1/2 z-10 w-[min(85vw,440px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/15 bg-[#08101e]/75 p-5 text-center text-sm text-[#d6deea]">Your memory stars will appear here when you add your real memories in the private studio.</p>
      )}
      {selected && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-[#02050dcc] p-5 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={selected.title || 'A memory'}>
          <article className="relative max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#d9bc8e]/35 bg-[#101a2b]/95 p-5 shadow-2xl sm:p-8">
            <button type="button" onClick={() => setSelected(null)} className="absolute right-4 top-4 rounded-full border border-white/20 px-3 py-1.5 text-xs text-mist">Back to stars</button>
            <p className="pr-28 text-[10px] font-bold tracking-[.22em] text-[#d9bc8e]">A MEMORY FROM OUR SKY</p>
            <h3 className="mt-4 font-serif text-2xl">{selected.title || 'A little memory'}</h3>
            {selected.date && <p className="mt-1 text-xs text-mist">{selected.date}</p>}
            {photo && <img src={photo} alt={selected.title ? `Photograph for ${selected.title}` : 'Memory photograph'} className="mt-5 max-h-64 w-full rounded-xl object-cover" />}
            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-ivory">{selected.message}</p>
            {selected.detail && <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-mist">{selected.detail}</p>}
          </article>
        </div>
      )}
    </section>
  )
}

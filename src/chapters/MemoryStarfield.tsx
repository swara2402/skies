import { useState } from 'react'
import { useMedia } from '../storage'
import type { Memory } from '../defaults'

const positions = [
  { left: '10%', top: '22%' }, { left: '23%', top: '15%' }, { left: '36%', top: '25%' },
  { left: '50%', top: '14%' }, { left: '64%', top: '24%' }, { left: '78%', top: '16%' },
  { left: '90%', top: '31%' }, { left: '16%', top: '43%' }, { left: '30%', top: '52%' },
  { left: '45%', top: '42%' }, { left: '59%', top: '52%' }, { left: '73%', top: '43%' },
  { left: '87%', top: '56%' }, { left: '8%', top: '68%' }, { left: '23%', top: '78%' },
  { left: '38%', top: '67%' }, { left: '53%', top: '81%' }, { left: '68%', top: '69%' },
  { left: '82%', top: '81%' }, { left: '94%', top: '70%' }, { left: '43%', top: '9%' },
  { left: '7%', top: '88%' }, { left: '61%', top: '10%' }, { left: '92%', top: '91%' },
]

export function MemoryStarfield({ memories, onClose }: { memories: Memory[]; onClose: () => void }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const selected = selectedIndex === null ? null : memories[selectedIndex] ?? null
  const photo = useMedia(selected?.media ?? '')

  return (
    <section className="fixed inset-0 z-[70] overflow-hidden bg-[radial-gradient(ellipse_at_50%_110%,#17294a_0%,#091225_48%,#030711_100%)] text-ivory" aria-label="Our memories beneath the stars">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {Array.from({ length: 150 }, (_, i) => (
          <span key={i} className="absolute size-[2px] rounded-full bg-[#f6f1e8]" style={{ left: `${(i * 37 + 11) % 100}%`, top: `${(i * 61 + 7) % 100}%`, opacity: 0.2 + (i % 5) * 0.13 }} />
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
        {positions.map((pos, i) => {
          const item = memories[i]
          return (
            <button
              key={item?.id ?? `empty-memory-star-${i}`}
              type="button"
              aria-label={item ? `Open memory: ${item.title || `Memory ${i + 1}`}` : `Open empty memory star ${i + 1}`}
              onClick={() => setSelectedIndex(i)}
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
        <p className="pointer-events-none absolute inset-x-0 bottom-7 z-10 px-5 text-center text-xs text-[#b8c3d5]">Every star is ready for one of your real memories.</p>
      )}

      {selectedIndex !== null && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-[#02050dcc] p-5 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={selected?.title || 'A memory star'}>
          <article className="relative max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#d9bc8e]/35 bg-[#101a2b]/95 p-5 shadow-2xl sm:p-8">
            <button type="button" onClick={() => setSelectedIndex(null)} className="absolute right-4 top-4 rounded-full border border-white/20 px-3 py-1.5 text-xs text-mist">Back to stars</button>
            <p className="pr-28 text-[10px] font-bold tracking-[.22em] text-[#d9bc8e]">A MEMORY FROM OUR SKY</p>
            {selected ? (
              <>
                <h3 className="mt-4 font-serif text-2xl">{selected.title || 'A little memory'}</h3>
                {selected.date && <p className="mt-1 text-xs text-mist">{selected.date}</p>}
                {photo && <img src={photo} alt={selected.title ? `Photograph for ${selected.title}` : 'Memory photograph'} className="mt-5 max-h-64 w-full rounded-xl object-cover" />}
                <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-ivory">{selected.message}</p>
                {selected.detail && <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-mist">{selected.detail}</p>}
              </>
            ) : (
              <>
                <h3 className="mt-4 font-serif text-2xl">A star waiting for a memory</h3>
                <p className="mt-4 text-sm leading-7 text-mist">This place is yours. Add a photo, a little story, a date or a voice recording in the private studio, and this star will hold it here.</p>
              </>
            )}
          </article>
        </div>
      )}
    </section>
  )
}

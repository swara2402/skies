import { useState } from 'react'

type World = {
  id: string
  number: string
  name: string
  subtitle: string
  description: string
  memory: string
  palette: string
  glow: string
  stars: string
  symbol: string
}

const WORLDS: World[] = [
  {
    id: 'celestial-garden',
    number: '01',
    name: 'The Celestial Garden',
    subtitle: 'A hidden clearing beyond the pines',
    description: 'A quiet mirror pool rests beneath snow-laden branches. Aurora ribbons drift above the water, while tiny lights move through the frozen garden.',
    memory: 'A place to leave a wish, a photograph, or a little note for another night.',
    palette: 'radial-gradient(ellipse at 50% 35%, #236b68 0%, #102f3b 38%, #07111f 78%)',
    glow: '#70e1c1',
    stars: '✦  ·  ˚  ✧  ·  ✦',
    symbol: '✧',
  },
  {
    id: 'mirror-lake',
    number: '02',
    name: 'Mirror Lake of Echoes',
    subtitle: 'Where the sky meets the ice',
    description: 'A vast frozen lake reflects the stars and distant aurora. The mountain silhouettes seem to continue beneath the glassy surface.',
    memory: 'A place for the moments you never want to let disappear.',
    palette: 'radial-gradient(ellipse at 50% 70%, #3c6e83 0%, #172e4c 43%, #080e20 82%)',
    glow: '#a9e8f2',
    stars: '✧  ·  ✦  ˚  ·  ✧',
    symbol: '◇',
  },
  {
    id: 'unsent-letters',
    number: '03',
    name: 'The Lantern Archive',
    subtitle: 'Letters held in the winter air',
    description: 'Warm lanterns illuminate a small wooden pavilion surrounded by snow. Each lantern marks a letter, voice note, or memory waiting to be added.',
    memory: 'A gentle home for real words, photographs, and recordings you choose to keep.',
    palette: 'radial-gradient(ellipse at 50% 55%, #76506d 0%, #342944 44%, #100f20 84%)',
    glow: '#f3c4a5',
    stars: '˚  ✧  ·  ✦  ·  ˚',
    symbol: '⌑',
  },
  {
    id: 'quiet-ring',
    number: '04',
    name: 'The Quiet Ring',
    subtitle: 'A window into the wider universe',
    description: 'Beyond the final ridge, the Milky Way opens overhead. A telescope waits beneath the stars, with distant planets and galaxies to discover.',
    memory: 'A doorway from our little road trip into real astronomy and the scale of the universe.',
    palette: 'radial-gradient(ellipse at 50% 42%, #594b85 0%, #211e48 42%, #070916 86%)',
    glow: '#c8b7ff',
    stars: '✦  ˚  ✧  ·  ✦',
    symbol: '☾',
  },
]

export function HiddenWorlds({ onClose }: { onClose: () => void }) {
  const [selected, setSelected] = useState<World | null>(null)

  return (
    <section className="fixed inset-0 z-[70] overflow-y-auto bg-[#050914] text-[#f4f1ec]">
      <div className="pointer-events-none absolute inset-0 opacity-70" style={{ background: selected?.palette ?? 'radial-gradient(ellipse at 50% 0%, #1b3450 0%, #0a1426 48%, #050914 100%)' }} />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 54 }, (_, i) => (
          <span key={i} className="absolute rounded-full bg-white" style={{ left: `${(i * 37 + 11) % 100}%`, top: `${(i * 61 + 7) % 88}%`, width: i % 9 === 0 ? 3 : 1.5, height: i % 9 === 0 ? 3 : 1.5, opacity: 0.2 + (i % 5) * 0.12 }} />
        ))}
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 py-6 sm:px-10 sm:py-9">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[.3em] text-[#b7c8dc]">SKIES · BEYOND THE ROAD</p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl">{selected ? selected.name : 'Hidden Worlds'}</h1>
          </div>
          <button onClick={onClose} className="rounded-full border border-white/20 bg-black/25 px-4 py-2 text-sm hover:bg-white/10">Return to road</button>
        </header>

        {selected ? (
          <div className="relative mt-10 flex flex-1 flex-col justify-center">
            <div className="absolute inset-0 rounded-3xl opacity-90" style={{ background: selected.palette }} />
            <div className="relative mx-auto w-full max-w-3xl rounded-3xl border border-white/15 bg-[#080e1c]/55 p-7 text-center shadow-2xl backdrop-blur-sm sm:p-12">
              <p className="text-5xl" style={{ color: selected.glow }}>{selected.symbol}</p>
              <p className="mt-5 text-xs tracking-[.28em] text-white/60">{selected.number} · PORTAL DISCOVERED</p>
              <h2 className="mt-3 font-display text-4xl sm:text-6xl">{selected.name}</h2>
              <p className="mt-3 text-sm tracking-wide text-white/70">{selected.subtitle}</p>
              <p className="mx-auto mt-8 max-w-xl text-base leading-8 text-white/85">{selected.description}</p>
              <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-white/10 bg-black/20 p-5">
                <p className="text-[10px] tracking-[.24em]" style={{ color: selected.glow }}>A PLACE TO KEEP</p>
                <p className="mt-2 text-sm leading-7 text-white/75">{selected.memory}</p>
              </div>
              <p className="mt-8 text-lg tracking-[.45em]" style={{ color: selected.glow }}>{selected.stars}</p>
              <button onClick={() => setSelected(null)} className="mt-8 rounded-full border border-white/25 px-6 py-3 text-sm hover:bg-white/10">Explore another world</button>
            </div>
          </div>
        ) : (
          <>
            <p className="relative mt-5 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">Little doorways branching from our Arctic journey. Each world has its own atmosphere and purpose — the road and its seven destinations remain the heart of Skies.</p>
            <div className="relative mt-9 grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
              {WORLDS.map(world => (
                <button key={world.id} onClick={() => setSelected(world)} className="group relative min-h-56 overflow-hidden rounded-2xl border border-white/15 p-6 text-left transition duration-500 hover:-translate-y-1 hover:border-white/35 sm:min-h-64 sm:p-8" style={{ background: world.palette }}>
                  <div className="pointer-events-none absolute inset-0 opacity-40 transition duration-500 group-hover:scale-110" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,.22), transparent 62%)' }} />
                  <div className="relative flex h-full flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] tracking-[.25em] text-white/55">{world.number} / SECRET WORLD</span>
                      <span className="text-3xl" style={{ color: world.glow }}>{world.symbol}</span>
                    </div>
                    <div>
                      <h2 className="font-display text-3xl sm:text-4xl">{world.name}</h2>
                      <p className="mt-2 text-xs text-white/65">{world.subtitle}</p>
                      <span className="mt-5 inline-flex items-center gap-2 text-xs tracking-wider" style={{ color: world.glow }}>Enter this world <span aria-hidden="true">↗</span></span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
        <footer className="relative mt-8 border-t border-white/10 pt-4 text-center text-[10px] tracking-[.2em] text-white/40">ONE CONTINUOUS JOURNEY · MANY QUIET WORLDS</footer>
      </div>
    </section>
  )
}

import { useMemo, useState } from 'react'
import type { Content } from '../defaults'
import { getMemoryNodes, SKY_TARGETS } from './catalog'

type Props = {
  content: Content
  onChange: (next: Content) => void
  initialView?: 'sky' | 'telescope' | 'constellation'
}

const positions = [
  [13, 25], [28, 16], [44, 30], [61, 18], [80, 28], [19, 55], [38, 50], [57, 61],
  [77, 53], [88, 75], [34, 78], [65, 85], [8, 82], [49, 8], [92, 12], [25, 91],
]

const panelButton = 'min-h-10 rounded-full border px-4 text-xs tracking-[.12em] transition-colors'
const quietButton = `${panelButton} border-white/20 text-[#c4ccdc] hover:border-[#d9bc8e]/60 hover:text-white`
const activeButton = `${panelButton} border-[#d9bc8e]/80 bg-[#d9bc8e]/15 text-[#f2d7ac]`

export function Observatory({ content, onChange, initialView = 'sky' }: Props) {
  const [view, setView] = useState<'sky' | 'telescope' | 'constellation'>(initialView)
  const [targetId, setTargetId] = useState(SKY_TARGETS[0].id)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [showDetail, setShowDetail] = useState(false)
  const nodes = useMemo(() => getMemoryNodes(content.memories, content.stars), [content.memories, content.stars])
  const target = SKY_TARGETS.find(item => item.id === targetId) ?? SKY_TARGETS[0]
  const discovered = content.discoveredObjects ?? []
  const links = content.constellationLinks ?? []
  const selectedMemory = nodes.find(node => node.id === selectedNode)

  function markObserved(id: string) {
    if (!discovered.includes(id)) onChange({ ...content, discoveredObjects: [...discovered, id] })
  }

  function connectNode(id: string) {
    if (!selectedNode) {
      setSelectedNode(id)
      return
    }
    if (selectedNode === id) {
      setSelectedNode(null)
      return
    }
    const exists = links.some(link =>
      (link.from === selectedNode && link.to === id) ||
      (link.from === id && link.to === selectedNode),
    )
    const nextLinks = exists
      ? links.filter(link => !((link.from === selectedNode && link.to === id) || (link.from === id && link.to === selectedNode)))
      : [...links, { from: selectedNode, to: id }]
    onChange({ ...content, constellationLinks: nextLinks })
    setSelectedNode(null)
  }

  function nodePosition(id: string): number[] {
    const index = Math.max(0, nodes.findIndex(node => node.id === id))
    if (index < positions.length) return positions[index]
    const angle = index * 2.399963
    const radius = 12 + 31 * Math.sqrt(index / Math.max(nodes.length, 1))
    return [Math.max(6, Math.min(94, 50 + Math.cos(angle) * radius)), Math.max(7, Math.min(93, 50 + Math.sin(angle) * radius))]
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[.28em] text-[#d9bc8e]">THE NIGHT OBSERVATORY</p>
          <p className="mt-1 text-sm text-[#aeb9ce]">Explore the sky. Discover what is out there. Keep what matters.</p>
        </div>
        <span className="rounded-full border border-[#d9bc8e]/30 px-3 py-1 text-xs text-[#e8d2ad]">{discovered.length}/{SKY_TARGETS.length} discoveries</span>
      </div>

      <nav aria-label="Observatory views" className="flex flex-wrap gap-2">
        <button className={view === 'sky' ? activeButton : quietButton} onClick={() => setView('sky')} aria-pressed={view === 'sky'}>SKY MAP</button>
        <button className={view === 'telescope' ? activeButton : quietButton} onClick={() => setView('telescope')} aria-pressed={view === 'telescope'}>TELESCOPE</button>
        <button className={view === 'constellation' ? activeButton : quietButton} onClick={() => setView('constellation')} aria-pressed={view === 'constellation'}>OUR CONSTELLATION</button>
      </nav>

      {view === 'sky' && (
        <div className="grid gap-4">
          <div className="relative min-h-[310px] overflow-hidden rounded-2xl border border-[#a9b9d7]/20 bg-[radial-gradient(ellipse_at_50%_45%,#17274a_0%,#0a142a_45%,#050a16_100%)] p-3 sm:min-h-[390px]">
            <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(#dce7ff 0.7px, transparent 0.8px)', backgroundSize: '31px 31px' }} />
            <div className="absolute left-4 top-4 text-[10px] tracking-[.2em] text-[#aebbd2]">NORTHERN SKY · CURATED VIEW</div>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
              {links.map(link => {
                const [x1, y1] = nodePosition(link.from)
                const [x2, y2] = nodePosition(link.to)
                return <line key={`${link.from}-${link.to}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e4c38f" strokeWidth=".35" strokeOpacity=".85" />
              })}
              {Array.from({ length: 42 }, (_, i) => <circle key={i} cx={(i * 37 + 11) % 97} cy={(i * 53 + 9) % 91 + 4} r={i % 7 === 0 ? '.42' : '.22'} fill="#dce8ff" opacity={i % 3 === 0 ? '.75' : '.35'} />)}
            </svg>
            {nodes.slice(0, positions.length).map((node, index) => {
              const [x, y] = positions[index]
              const selected = selectedNode === node.id
              return (
                <button key={node.id} type="button" title={node.title} aria-label={`Select ${node.title} to connect it in your constellation`} onClick={() => connectNode(node.id)} className={`absolute z-10 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-all ${selected ? 'scale-125 bg-[#e8c995]/25 text-white shadow-[0_0_25px_#e8c995]' : 'text-[#e8d2ad] hover:scale-125 hover:bg-white/10'}`} style={{ left: `${x}%`, top: `${y}%` }}>
                  <span className="block size-2 rounded-full bg-[#f4e6c8] shadow-[0_0_12px_3px_#d6bd8b]" />
                </button>
              )
            })}
            {nodes.length === 0 && <p className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-sm text-[#c5cee0]">Add a memory or a star message in the Private Studio to place your first personal star here.</p>}
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-2">
              <p className="max-w-[70%] text-xs text-[#c1cce0]">{selectedNode ? 'Choose another star to connect it. Choose the selected star again to cancel.' : 'Select two memory stars to draw a line between them.'}</p>
              <span className="text-[10px] tracking-[.15em] text-[#b4c0d5]">PERSONAL SKY · NOT TO SCALE</span>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {SKY_TARGETS.map(item => (
              <button key={item.id} onClick={() => { setTargetId(item.id); setView('telescope'); setShowDetail(false) }} className="flex min-h-[74px] items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[.035] p-3 text-left hover:border-[#d9bc8e]/50">
                <span><span className="block text-sm text-[#f0e8da]">{item.name}</span><span className="mt-1 block text-xs text-[#9eabc2]">{item.kind}</span></span>
                <span className="text-lg text-[#d9bc8e]">{discovered.includes(item.id) ? '✓' : '↗'}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {view === 'telescope' && (
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="relative flex min-h-[250px] items-center justify-center overflow-hidden rounded-2xl border border-[#a9b9d7]/20 bg-[radial-gradient(circle_at_50%_48%,#263b66_0%,#0b1730_48%,#050914_100%)]">
            <div className="absolute inset-5 rounded-full border border-[#d6c49f]/20" />
            <div className="absolute inset-10 rounded-full border border-[#d6c49f]/10" />
            <div className="absolute left-1/2 top-0 h-full w-px bg-white/10" />
            <div className="absolute left-0 top-1/2 h-px w-full bg-white/10" />
            <div className="relative grid size-32 place-items-center rounded-full border border-[#e1d0ac]/25 bg-[#b4c8e8]/[.06] shadow-[0_0_70px_#a5bfe84d]">
              <span className="text-center font-display text-3xl text-[#e8d9bd]">{target.id === 'saturn' ? '♄' : target.id === 'moon' ? '◐' : target.id === 'milky-way' || target.id === 'andromeda' ? '✧' : '✳'}</span>
            </div>
            <span className="absolute bottom-4 left-4 right-4 text-center text-[10px] tracking-[.2em] text-[#b6c3d9]">OBSERVATION VIEW · ARTISTIC REPRESENTATION</span>
          </div>
          <div className="grid content-start gap-3">
            <div>
              <p className="text-[10px] tracking-[.22em] text-[#d9bc8e]">{target.kind.toUpperCase()}</p>
              <h3 className="mt-1 font-display text-3xl text-[#f2eadc]">{target.name}</h3>
              <p className="mt-1 text-xs text-[#aebbd0]">{target.distance}</p>
            </div>
            <p className="text-sm leading-relaxed text-[#e2e7f0]">{target.fact}</p>
            {showDetail && <p className="rounded-xl border border-white/10 bg-white/[.035] p-3 text-sm leading-relaxed text-[#b9c5d9]">{target.lookCloser}</p>}
            <button className={quietButton + ' justify-self-start'} onClick={() => setShowDetail(value => !value)}>{showDetail ? 'LESS DETAIL' : 'LOOK CLOSER'}</button>
            <p className="text-sm italic text-[#d8c19a]">“{target.memoryPrompt}”</p>
            <div className="flex flex-wrap gap-2">
              <button className={discovered.includes(target.id) ? activeButton : activeButton} onClick={() => markObserved(target.id)}>{discovered.includes(target.id) ? 'OBSERVATION SAVED ✓' : 'MARK AS OBSERVED'}</button>
              <a className={quietButton + ' inline-flex items-center'} href={target.sourceUrl} target="_blank" rel="noreferrer">SOURCE: {target.sourceLabel}</a>
            </div>
            <label className="grid gap-1 text-xs text-[#aebbd0]">Choose another object
              <select className="min-h-11 rounded-lg border border-white/15 bg-[#0b1425] px-3 text-sm text-[#f0e8da]" value={targetId} onChange={event => { setTargetId(event.target.value); setShowDetail(false) }}>
                {SKY_TARGETS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          </div>
        </div>
      )}

      {view === 'constellation' && (
        <div className="grid gap-4">
          <label className="grid max-w-lg gap-1 text-xs tracking-[.12em] text-[#b8c5da]">NAME THIS CONSTELLATION
            <input className="min-h-11 rounded-lg border border-white/15 bg-[#0b1425] px-3 text-base text-[#f2eadc]" maxLength={80} value={content.constellationName ?? 'A Little Universe of Us'} onChange={event => onChange({ ...content, constellationName: event.target.value })} />
          </label>
          <div className="relative min-h-[280px] overflow-hidden rounded-2xl border border-[#a9b9d7]/20 bg-[radial-gradient(ellipse_at_50%_50%,#182747_0%,#081225_60%,#050914_100%)]">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
              {links.map(link => {
                const [x1, y1] = nodePosition(link.from)
                const [x2, y2] = nodePosition(link.to)
                return <line key={`${link.from}-${link.to}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e7c995" strokeWidth=".45" />
              })}
            </svg>
            {nodes.map(node => {
              const [x, y] = nodePosition(node.id)
              return <button key={node.id} onClick={() => connectNode(node.id)} title={node.title} className={`absolute z-10 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f1dfbb] shadow-[0_0_15px_4px_#d8c18a] ${selectedNode === node.id ? 'ring-4 ring-[#e7c995]/40' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} />
            })}
            {nodes.length === 0 && <p className="absolute inset-0 grid place-items-center px-5 text-center text-sm text-[#c5cee0]">Your constellation begins with the memories and star messages in the Private Studio.</p>}
            <p className="absolute bottom-3 left-3 text-[10px] tracking-[.18em] text-[#bdc9dc]">AN ARTISTIC MEMORY CONSTELLATION</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#aebbd0]">
            <span>{links.length} connections · {nodes.length} memory stars</span>
            <button className={quietButton} onClick={() => onChange({ ...content, constellationLinks: [] })} disabled={!links.length}>CLEAR CONNECTIONS</button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {nodes.map(node => (
              <button key={node.id} onClick={() => connectNode(node.id)} className={`rounded-xl border p-3 text-left ${selectedNode === node.id ? 'border-[#e4c18d] bg-[#d9bc8e]/10' : 'border-white/10 bg-white/[.035]'}`}>
                <span className="block text-sm text-[#f0e8da]">{node.title}</span>
                <span className="mt-1 block line-clamp-2 text-xs text-[#9eabc2]">{node.message}</span>
                <span className="mt-2 block text-[10px] tracking-[.14em] text-[#d9bc8e]">{selectedNode === node.id ? 'NOW CHOOSE ANOTHER STAR' : 'SELECT TO CONNECT'}</span>
              </button>
            ))}
          </div>
          {selectedMemory && <p className="text-xs text-[#d9bc8e]">Selected: {selectedMemory.title}. Choose another memory star to connect or disconnect it.</p>}
          <p className="text-xs leading-relaxed text-[#8f9db5]">This is your own symbolic pattern, not an official astronomical constellation or a map of the real sky. Your connections and name are saved with your private story content.</p>
        </div>
      )}
    </div>
  )
}

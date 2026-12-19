import type { ReactNode } from 'react'

const stars = [
  [12, 25], [23, 16], [31, 34], [42, 20], [53, 29], [64, 14], [74, 31], [87, 19],
  [18, 58], [29, 49], [40, 62], [52, 48], [65, 60], [78, 49], [89, 64],
] as const

const constellations = [
  { name: 'THE THREAD', points: '12,25 23,16 31,34 42,20 53,29', path: 'M12 25 23 16 31 34 42 20 53 29' },
  { name: 'TWO WORLDS', points: '64,14 74,31 87,19 78,49 89,64', path: 'M64 14 74 31 87 19 78 49 89 64' },
  { name: 'OUR LITTLE LIGHT', points: '18,58 29,49 40,62 52,48 65,60', path: 'M18 58 29 49 40 62 52 48 65 60' },
]

export function AuroraBondChapter({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <section className="fixed inset-0 z-50 isolate overflow-y-auto bg-[#050b18] text-[#f5f0e8]" aria-label="What Makes Us Special">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_85%,#173d4b_0%,#0b1a30_43%,#050916_100%)]" />
        <div className="absolute -left-[18%] top-[2%] h-[68%] w-[78%] rotate-[-13deg] rounded-[50%] bg-[#3ee0b0]/10 blur-[70px]" />
        <div className="absolute left-[8%] top-[-16%] h-[76%] w-[54%] rotate-[17deg] rounded-[50%] bg-[#67e8c4]/20 blur-[58px]" />
        <div className="absolute left-[34%] top-[-24%] h-[84%] w-[42%] rotate-[28deg] rounded-[50%] bg-[#8e91e9]/20 blur-[64px]" />
        <div className="absolute right-[-20%] top-[-5%] h-[70%] w-[60%] rotate-[-18deg] rounded-[50%] bg-[#54c8b0]/15 blur-[70px]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <g fill="none" stroke="#a9f6df" strokeWidth=".65" strokeOpacity=".45">
            {constellations.map(c => <path key={c.name} d={c.path} />)}
          </g>
          {stars.map(([x,y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? .42 : .22} fill="#fff8e9" opacity=".85" />)}
          <path d="M0 78 Q18 70 34 79 T68 76 T100 79 L100 100 L0 100Z" fill="#07101b" opacity=".92" />
          <path d="M0 86 13 77 24 84 37 73 49 84 63 75 76 84 88 76 100 83V100H0Z" fill="#080e1a" />
        </svg>
      </div>
      <button onClick={onClose} className="absolute right-5 top-5 z-10 rounded-full border border-white/25 bg-[#07101b]/65 px-5 py-3 text-sm text-white backdrop-blur-md transition hover:border-[#e8c58d] hover:text-[#e8c58d]">
        Return to the road <span aria-hidden="true">×</span>
      </button>
      <div className="relative z-[1] mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center px-6 pb-14 pt-24 text-center">
        <p className="mb-5 text-[10px] font-bold tracking-[.42em] text-[#b8e9d8] sm:text-xs">DESTINATION THREE · UNDER THE AURORA</p>
        <h2 className="font-display text-5xl italic leading-none text-[#f6eddf] drop-shadow-[0_2px_24px_#9cf3d455] sm:text-7xl">What Makes Us Special</h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-[#d0d8e2] sm:text-base">Some lights shine on their own. Some become a constellation when they find each other.</p>
        <div className="mt-10 grid w-full max-w-3xl gap-4 rounded-3xl border border-[#b8e9d8]/20 bg-[#07101b]/55 p-6 text-left shadow-[0_20px_90px_#0008] backdrop-blur-xl sm:p-9">
          <p className="text-[10px] font-bold tracking-[.3em] text-[#b8e9d8]">THE THINGS THAT MAKE US, US</p>
          {message.trim() ? (
            <p className="whitespace-pre-wrap font-display text-2xl leading-relaxed text-[#f5f0e8] sm:text-3xl">{message}</p>
          ) : (
            <p className="font-display text-2xl italic leading-relaxed text-[#d7dce5] sm:text-3xl">This space is waiting for your words — the little things, the shared jokes, the ways you understand each other, and everything that makes this bond its own.</p>
          )}
        </div>
        <p className="mt-7 text-xs tracking-[.12em] text-[#b8c6d2]">Different stars. One sky. A story only you two can tell.</p>
      </div>
    </section>
  )
}

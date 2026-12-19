import type { ReactNode } from 'react'

const stars = [
  [8, 22, 0.32], [13, 38, 0.2], [18, 17, 0.26], [23, 29, 0.42],
  [29, 12, 0.2], [34, 39, 0.24], [39, 20, 0.3], [44, 9, 0.18],
  [50, 31, 0.36], [56, 16, 0.22], [61, 40, 0.2], [67, 21, 0.34],
  [73, 10, 0.2], [78, 34, 0.28], [84, 17, 0.22], [91, 29, 0.38],
  [11, 58, 0.2], [20, 69, 0.3], [31, 57, 0.22], [42, 72, 0.18],
  [54, 59, 0.28], [65, 72, 0.2], [77, 59, 0.3], [89, 70, 0.22],
] as const

const constellations = [
  { name: 'THE THREAD', points: '13,38 23,29 34,39 39,20 50,31', path: 'M13 38 23 29 34 39 39 20 50 31' },
  { name: 'TWO WORLDS', points: '56,16 67,21 78,34 84,17 91,29', path: 'M56 16 67 21 78 34 84 17 91 29' },
  { name: 'OUR LITTLE LIGHT', points: '20,69 31,57 42,72 54,59 65,72', path: 'M20 69 31 57 42 72 54 59 65 72' },
] as const

function AuroraRibbons() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="aurora-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b8ffe2" stopOpacity="0" />
          <stop offset=".28" stopColor="#7af5c5" stopOpacity=".48" />
          <stop offset=".62" stopColor="#42d9bd" stopOpacity=".2" />
          <stop offset="1" stopColor="#83f4d2" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="aurora-violet" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9c8cff" stopOpacity="0" />
          <stop offset=".5" stopColor="#a99bff" stopOpacity=".22" />
          <stop offset="1" stopColor="#8cf2d0" stopOpacity="0" />
        </linearGradient>
        <filter id="aurora-soft"><feGaussianBlur stdDeviation="24" /></filter>
      </defs>
      <g filter="url(#aurora-soft)" fill="none" strokeLinecap="round">
        <path d="M-100 330 C180 30 390 120 560 270 S940 520 1540 120" stroke="url(#aurora-green)" strokeWidth="150" />
        <path d="M-120 410 C180 130 430 190 620 320 S1050 530 1540 220" stroke="url(#aurora-violet)" strokeWidth="105" />
        <path d="M-80 210 C190 20 400 80 650 215 S1120 360 1530 40" stroke="url(#aurora-green)" strokeWidth="65" />
        <path d="M-100 500 C250 250 470 300 730 420 S1160 580 1550 300" stroke="url(#aurora-violet)" strokeWidth="85" />
      </g>
      <g fill="none" stroke="#c8ffe9" strokeOpacity=".17" strokeWidth="2">
        <path d="M-80 330 C180 30 390 120 560 270 S940 520 1540 120" />
        <path d="M-100 210 C190 20 400 80 650 215 S1120 360 1530 40" />
      </g>
    </svg>
  )
}

function MountainSilhouette() {
  return (
    <svg className="absolute inset-x-0 bottom-0 h-[34%] w-full" viewBox="0 0 1440 330" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 190 115 105 190 156 310 55 420 165 530 80 640 170 770 45 900 165 1010 82 1130 174 1260 62 1440 180V330H0Z" fill="#091321" />
      <path d="m245 112 65-57 55 73-48-25-25 11-18-17Z M708 93 770 45l68 82-48-23-24 9-18-15Z M1198 93l62-31 76 78-53-25-22 9-23-17Z" fill="#d9f4e9" fillOpacity=".15" />
      <path d="M0 235 130 160 250 225 380 150 510 232 650 160 790 240 930 155 1080 230 1220 158 1440 238V330H0Z" fill="#050b15" />
      <path d="M0 278 Q260 225 470 276 T900 270 T1440 260V330H0Z" fill="#030711" />
    </svg>
  )
}

export function AuroraBondChapter({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <section className="fixed inset-0 z-50 isolate overflow-y-auto bg-[#040916] text-[#f5f0e8]" aria-label="What Makes Us Special">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_65%,#173d4b_0%,#0b1a30_42%,#050916_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#182b50_0%,transparent_58%)]" />
        <AuroraRibbons />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <g fill="none" stroke="#b8f7df" strokeWidth=".16" strokeOpacity=".68">
            {constellations.map(c => <path key={c.name} d={c.path} />)}
          </g>
          {stars.map(([x, y, r], i) => <g key={i}>
            <circle cx={x} cy={y} r={r * 2.5} fill="#a8f7df" opacity=".08" />
            <circle cx={x} cy={y} r={r} fill="#fff9ed" opacity=".92" />
          </g>)}
          <path d="M0 79 Q18 72 34 80 T68 77 T100 80 L100 100 L0 100Z" fill="#07101b" opacity=".92" />
        </svg>
        <MountainSilhouette />
        <div className="absolute inset-x-0 bottom-[23%] h-px bg-linear-to-r from-transparent via-[#a9f6df]/20 to-transparent" />
      </div>

      <button onClick={onClose} className="absolute right-5 top-5 z-10 rounded-full border border-white/25 bg-[#07101b]/65 px-5 py-3 text-sm text-white backdrop-blur-md transition hover:border-[#e8c58d] hover:text-[#e8c58d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8c58d]">
        Return to the road <span aria-hidden="true">×</span>
      </button>

      <div className="relative z-[1] mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center px-6 pb-14 pt-24 text-center">
        <p className="mb-5 text-[10px] font-bold tracking-[.42em] text-[#b8e9d8] sm:text-xs">DESTINATION THREE · UNDER THE AURORA</p>
        <h2 className="font-display text-5xl italic leading-none text-[#f6eddf] drop-shadow-[0_2px_24px_#9cf3d455] sm:text-7xl">What Makes Us Special</h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-[#d0d8e2] sm:text-base">Some lights shine on their own. Some become a constellation when they find each other.</p>

        <div className="mt-9 grid w-full max-w-3xl gap-5 sm:grid-cols-3">
          {constellations.map((item, index) => (
            <div key={item.name} className="rounded-2xl border border-[#b8e9d8]/20 bg-[#07101b]/45 px-4 py-4 text-center shadow-[0_12px_50px_#0005] backdrop-blur-md">
              <svg viewBox="0 0 100 82" className="mx-auto mb-2 h-16 w-full max-w-36" aria-hidden="true">
                <path d={index === 0 ? 'M12 48 31 20 51 52 70 12 89 35' : index === 1 ? 'M12 18 35 48 55 18 78 52 90 30' : 'M12 42 32 15 48 54 70 22 90 48'} fill="none" stroke="#a9f6df" strokeWidth="1.2" strokeOpacity=".65" />
                {(index === 0 ? [[12,48],[31,20],[51,52],[70,12],[89,35]] : index === 1 ? [[12,18],[35,48],[55,18],[78,52],[90,30]] : [[12,42],[32,15],[48,54],[70,22],[90,48]]).map(([x,y], i) => <circle key={i} cx={x} cy={y} r="2.1" fill="#fff7e9" />)}
              </svg>
              <p className="text-[10px] font-bold tracking-[.24em] text-[#b8e9d8]">{item.name}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 grid w-full max-w-3xl gap-4 rounded-3xl border border-[#b8e9d8]/20 bg-[#07101b]/65 p-6 text-left shadow-[0_20px_90px_#0008] backdrop-blur-xl sm:p-9">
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

type CelestialSceneKind = 'aurora' | 'moon' | 'eclipse' | 'wishes' | 'possibility'

const starPoints = [
  [8, 18], [18, 32], [27, 13], [38, 26], [49, 12], [58, 34],
  [68, 17], [78, 29], [88, 12], [94, 42], [13, 68], [31, 57],
  [45, 76], [63, 62], [82, 74], [91, 58],
] as const

export function CelestialScene({ kind, eclipsePassed = false }: { kind: CelestialSceneKind; eclipsePassed?: boolean }) {
  const label = {
    aurora: 'A still night sky with constellations and the aurora',
    moon: 'A luminous full moon in a quiet night sky',
    eclipse: 'A solar eclipse with its glowing corona',
    wishes: 'Shooting stars crossing a deep night sky',
    possibility: 'A quiet golden horizon with two paths meeting',
  }[kind]

  return (
    <div
      role="img"
      aria-label={label}
      className={`relative isolate mb-5 h-52 overflow-hidden rounded-2xl border border-[#d9bc8e]/25 sm:h-64 ${
        kind === 'aurora'
          ? 'bg-[radial-gradient(ellipse_at_50%_105%,#183f48_0%,#102238_43%,#080d1c_100%)]'
          : kind === 'moon'
            ? 'bg-[radial-gradient(ellipse_at_50%_100%,#26334b_0%,#111a2c_48%,#080d1c_100%)]'
            : kind === 'eclipse'
              ? 'bg-[radial-gradient(ellipse_at_50%_100%,#35213b_0%,#101529_48%,#050812_100%)]'
              : kind === 'wishes'
                ? 'bg-[radial-gradient(ellipse_at_50%_100%,#1b2a4b_0%,#0c1428_52%,#050812_100%)]'
                : 'bg-[linear-gradient(180deg,#101a34_0%,#34415b_56%,#d29b69_100%)]'
      }`}
    >
      {kind === 'aurora' && (
        <>
          <div className="absolute -inset-x-10 top-0 h-3/4 bg-[radial-gradient(ellipse_at_30%_25%,#67e4b344,transparent_48%),radial-gradient(ellipse_at_65%_12%,#9c83e755,transparent_45%),radial-gradient(ellipse_at_85%_42%,#42c7b344,transparent_42%)] blur-2xl" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <g fill="none" stroke="#a8f2d9" strokeOpacity=".7" strokeWidth=".45">
              <path d="M8 18 27 13 38 26 49 12 68 17 78 29 88 12" />
              <path d="M18 32 38 26 58 34 78 29" />
            </g>
            {starPoints.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 1 : .55} fill="#f7f1df" opacity=".9" />)}
          </svg>
          <div className="absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-[#07101b]/90 to-transparent" />
        </>
      )}
      {kind === 'moon' && (
        <>
          <div className="absolute left-1/2 top-[42%] size-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fffef1_0%,#e5e2d3_38%,#a7afbd_76%,#626d83_100%)] shadow-[0_0_55px_#dce6ff66]" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#080d1a] to-transparent" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {starPoints.map(([x, y], i) => <circle key={i} cx={x} cy={y} r=".65" fill="#fff5df" opacity=".75" />)}
          </svg>
        </>
      )}
      {kind === 'eclipse' && (
        <>
          <div className="absolute left-1/2 top-[44%] size-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#f7c987_0%,#e6a65e_70%,#a65e55_100%)] shadow-[0_0_48px_#f1b36c88]" />
          <div className={`absolute top-[44%] size-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#080b16] shadow-[-8px_0_18px_#080b16] transition-[left] duration-[2200ms] ease-in-out ${eclipsePassed ? 'left-[calc(50%+82px)]' : 'left-[calc(50%+9px)]'}`} />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-linear-to-t from-[#080b16] to-transparent" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {starPoints.map(([x, y], i) => <circle key={i} cx={x} cy={y} r=".6" fill="#fff1d9" opacity=".7" />)}
          </svg>
        </>
      )}
      {kind === 'wishes' && (
        <>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {starPoints.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 1 : .55} fill="#fff4df" opacity=".9" />)}
            <g stroke="#f8e4c1" strokeLinecap="round" fill="none">
              <path d="M12 23 31 10" strokeWidth="1.1" opacity=".8" />
              <path d="M57 48 78 31" strokeWidth="1.5" opacity=".95" />
              <path d="M68 82 82 70" strokeWidth=".8" opacity=".65" />
            </g>
          </svg>
          <div className="absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-[#080d1b] to-transparent" />
        </>
      )}
      {kind === 'possibility' && (
        <>
          <div className="absolute inset-x-0 bottom-0 h-20 bg-[linear-gradient(180deg,transparent,#1a2638)]" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d="M0 100 43 65 50 65 57 65 100 100Z" fill="#172338" opacity=".9" />
            <path d="M0 100 48 66" stroke="#e8c89b" strokeOpacity=".8" strokeWidth=".7" fill="none" />
            <path d="M100 100 52 66" stroke="#e8c89b" strokeOpacity=".8" strokeWidth=".7" fill="none" />
            <circle cx="50" cy="58" r="9" fill="#f4c58d" opacity=".85" />
            <circle cx="50" cy="58" r="18" fill="#f4c58d" opacity=".12" />
          </svg>
        </>
      )}
    </div>
  )
}

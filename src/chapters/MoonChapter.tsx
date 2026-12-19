const stars = [
  [7, 18, 1.1], [14, 31, 0.7], [20, 11, 0.8], [28, 23, 1], [35, 9, 0.65],
  [43, 27, 0.7], [53, 12, 1], [61, 25, 0.65], [70, 10, 0.9], [78, 28, 0.7],
  [87, 14, 1], [94, 34, 0.65], [10, 49, 0.6], [31, 46, 0.65], [72, 48, 0.7], [91, 53, 0.6],
] as const

export function MoonChapter({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <section className="fixed inset-0 z-50 isolate overflow-y-auto bg-[#070d1b] text-[#f5f1e9]" aria-label="How I See You">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#263b59_0%,#111d34_48%,#070d1b_100%)]" />
        <div className="absolute -top-32 left-1/2 size-[min(78vw,780px)] -translate-x-1/2 rounded-full bg-[#a9c8f4]/[0.07] blur-[100px]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {stars.map(([x, y, r], i) => <g key={i}>
            <circle cx={x} cy={y} r={r * 2.7} fill="#dce9ff" opacity=".08" />
            <circle cx={x} cy={y} r={r * .12} fill="#fff8e9" opacity=".9" />
          </g>)}
        </svg>
        <div className="absolute left-1/2 top-[27%] size-[min(46vw,390px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_34%_28%,#fffef5_0%,#e9edf2_34%,#c5cfdd_68%,#8292aa_100%)] shadow-[0_0_35px_#d8e6ff66,0_0_120px_#9dbce955,0_0_240px_#819fce22]">
          <span className="absolute left-[20%] top-[27%] size-[13%] rounded-full bg-[#9ba9bb]/20 blur-[2px]" />
          <span className="absolute left-[59%] top-[20%] size-[8%] rounded-full bg-[#8d9db2]/20 blur-[2px]" />
          <span className="absolute left-[48%] top-[59%] size-[17%] rounded-full bg-[#8d9db2]/15 blur-[3px]" />
          <span className="absolute left-[19%] top-[65%] size-[6%] rounded-full bg-[#8d9db2]/20 blur-[2px]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(180deg,transparent_0%,#0a1424_55%,#07101d_100%)]" />
        <svg className="absolute inset-x-0 bottom-0 h-[43%] w-full" viewBox="0 0 1440 420" preserveAspectRatio="none">
          <path d="M0 170 120 90 220 155 350 55 485 170 610 80 750 170 900 62 1030 160 1160 72 1290 150 1440 65V420H0Z" fill="#101d30" />
          <path d="m300 98 50-43 58 65-45-22-22 8-18-13Z M845 111l55-49 66 77-50-23-22 8-20-13Z M1118 104l42-32 62 78-44-22-18 7-17-12Z" fill="#d9e6f5" fillOpacity=".2" />
          <path d="M0 235 150 165 290 230 430 150 590 245 730 166 890 240 1040 158 1200 240 1320 170 1440 225V420H0Z" fill="#091321" />
          <path d="M0 290 Q230 245 430 290 T850 282 T1250 280 T1440 292V420H0Z" fill="#050b15" />
          <path d="M620 420 690 270 750 270 825 420Z" fill="#8ca6c8" opacity=".08" />
          <path d="M690 420 718 285 735 285 770 420Z" fill="#dce8f8" opacity=".12" />
        </svg>
        <div className="absolute bottom-[17%] left-1/2 h-24 w-[34%] -translate-x-1/2 rounded-[50%] bg-[#9bb9e5]/[0.08] blur-3xl" />
      </div>

      <button onClick={onClose} className="absolute right-5 top-5 z-10 rounded-full border border-white/25 bg-[#07101b]/65 px-5 py-3 text-sm text-white backdrop-blur-md transition hover:border-[#e8c58d] hover:text-[#e8c58d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8c58d]">
        Return to the road <span aria-hidden="true">×</span>
      </button>

      <div className="relative z-[1] mx-auto flex min-h-full w-full max-w-4xl flex-col items-center px-6 pb-16 pt-[min(57vh,500px)] text-center">
        <p className="mb-4 text-[10px] font-bold tracking-[.42em] text-[#c4d8f1] sm:text-xs">DESTINATION FOUR · BENEATH THE MOON</p>
        <h2 className="font-display text-5xl italic leading-none text-[#f7f0e5] drop-shadow-[0_2px_24px_#b8d4ff55] sm:text-7xl">How I See You</h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-[#d0d9e6] sm:text-base">If only you could borrow my eyes for a moment, maybe you would see all the little things I see in you.</p>

        <div className="mt-9 w-full max-w-3xl rounded-3xl border border-[#c4d8f1]/20 bg-[#0b1525]/75 p-6 text-left shadow-[0_20px_90px_#0009] backdrop-blur-xl sm:p-9">
          <p className="text-[10px] font-bold tracking-[.3em] text-[#c4d8f1]">THROUGH MY EYES</p>
          {message.trim() ? (
            <p className="mt-5 whitespace-pre-wrap font-display text-2xl leading-relaxed text-[#f5f1e9] sm:text-3xl">{message}</p>
          ) : (
            <p className="mt-5 font-display text-2xl italic leading-relaxed text-[#d7dfeb] sm:text-3xl">Tell him what you admire — the way he thinks, the kindness he may overlook, the little habits that make him him, and the parts of himself you hope he never stops seeing as beautiful.</p>
          )}
        </div>
        <p className="mt-7 text-xs tracking-[.12em] text-[#b8c6d2]">I hope you can see even a little of the light I see in you.</p>
      </div>
    </section>
  )
}

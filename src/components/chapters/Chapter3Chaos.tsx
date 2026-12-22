import { useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { ChapterChrome } from './ChapterChrome';

interface Chapter3ChaosProps {
  onReturnToRoad: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

export function Chapter3Chaos({ onReturnToRoad, audioOn, onToggleAudio }: Chapter3ChaosProps) {
  const [scene, setScene] = useState(0);
  const [dateStarted, setDateStarted] = useState(false);
  const [debateStarted, setDebateStarted] = useState(false);
  const [selectedSide, setSelectedSide] = useState<'you' | 'him' | null>(null);

  const restart = () => {
    setScene(0);
    setDateStarted(false);
    setDebateStarted(false);
    setSelectedSide(null);
  };

  return (
    <section className="relative flex h-full w-full flex-col overflow-hidden bg-[#070719] text-white">
      <style>{'@keyframes c3float{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-15px) rotate(5deg)}}@keyframes c3float2{0%,100%{transform:translateY(-8px) rotate(5deg)}50%{transform:translateY(13px) rotate(-5deg)}}@keyframes c3pop{0%{opacity:0;transform:scale(.7) translateY(16px)}100%{opacity:1;transform:scale(1) translateY(0)}}@keyframes c3shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px) rotate(-2deg)}50%{transform:translateX(6px) rotate(2deg)}75%{transform:translateX(-4px)}}@keyframes c3glitch{0%,100%{transform:translate(0);text-shadow:0 0 22px #ff69b577}25%{transform:translate(-2px,1px);text-shadow:3px 0 #ff6ab5,-3px 0 #69e7ff}50%{transform:translate(2px,-1px)}75%{transform:translate(-1px,2px)}}@keyframes c3drop{0%{opacity:0;transform:translateY(-35px) rotate(-7deg)}100%{opacity:1;transform:translateY(0) rotate(0)}}.c3float{animation:c3float 4.8s ease-in-out infinite}.c3float2{animation:c3float2 5.4s ease-in-out infinite}.c3pop{animation:c3pop .45s cubic-bezier(.2,.8,.2,1) both}.c3shake{animation:c3shake .55s ease-in-out}.c3glitch{animation:c3glitch .45s steps(2,end) infinite}.c3drop{animation:c3drop .6s cubic-bezier(.2,.8,.2,1) both}.c3btn{transition:transform .2s ease,box-shadow .2s ease}.c3btn:hover{transform:translateY(-3px) scale(1.025);box-shadow:0 12px 35px #af82ff40}.c3btn:active{transform:scale(.97)}@media(prefers-reduced-motion:reduce){.c3float,.c3float2,.c3glitch,.c3shake{animation:none!important}}'}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-[-10%] h-[420px] w-[420px] rounded-full bg-violet-700/20 blur-[100px]" />
        <div className="absolute -right-32 bottom-[-12%] h-[440px] w-[440px] rounded-full bg-fuchsia-600/15 blur-[110px]" />
        <div className="absolute left-[48%] top-[38%] h-[240px] w-[240px] rounded-full bg-indigo-500/10 blur-[90px]" />
        <div className="absolute left-[12%] top-[18%] h-1 w-1 rounded-full bg-white/70" />
        <div className="absolute left-[27%] top-[72%] h-1 w-1 rounded-full bg-white/60" />
        <div className="absolute left-[79%] top-[21%] h-1 w-1 rounded-full bg-white/70" />
        <div className="absolute left-[88%] top-[64%] h-1 w-1 rounded-full bg-white/60" />
        <div className="absolute left-[53%] top-[12%] h-1 w-1 rounded-full bg-white/60" />
      </div>

      <ChapterChrome chapterId={3} onReturnToRoad={onReturnToRoad} audioOn={audioOn} onToggleAudio={onToggleAudio} tone="soft" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-5 pb-8 pt-2 text-center">
        {scene === 0 && (
          <div className="c3pop flex w-full max-w-3xl flex-col items-center">
            <div className="relative mb-8 h-56 w-full max-w-md sm:h-72">
              <div className="absolute left-1/2 top-1/2 h-48 w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-violet-300/25 sm:h-60" />
              <div className="absolute left-1/2 top-1/2 h-36 w-[105%] -translate-x-1/2 -translate-y-1/2 rotate-[-22deg] rounded-[50%] border border-fuchsia-200/15" />
              <div className="c3float absolute left-[13%] top-[27%] h-28 w-28 rounded-full sm:left-[17%] sm:h-36 sm:w-36" style={{background:'radial-gradient(circle at 30% 25%,#ffd5f4,#c06bdf 38%,#572c9b 72%,#24114c)',boxShadow:'0 0 55px #be70ff73,inset -16px -18px 30px #1408378c'}}>
                <span className="absolute left-7 top-7 h-4 w-8 rounded-full bg-white/25 blur-sm" />
              </div>
              <div className="c3float2 absolute right-[13%] top-[23%] h-24 w-24 rounded-full sm:right-[17%] sm:h-32 sm:w-32" style={{background:'radial-gradient(circle at 32% 24%,#fff0bd,#e9a64e 42%,#a64f72 75%,#46204e)',boxShadow:'0 0 52px #ffbe7361,inset -15px -16px 28px #41143080'}}>
                <span className="absolute left-6 top-6 h-3 w-7 rounded-full bg-white/30 blur-sm" />
              </div>
              <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border border-dashed border-white/30">
                <span className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-yellow-200 shadow-[0_0_18px_5px_rgba(255,226,155,.65)]" />
              </div>
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-3xl">✨</span>
            </div>
            <div className="mb-3 flex items-center gap-2 rounded-full border border-violet-200/20 bg-white/[0.06] px-4 py-1.5 text-[10px] tracking-[.28em] text-violet-100/75"><Sparkles className="h-3 w-3" /> EXPERIMENT 03</div>
            <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">WHY US?</h1>
            <p className="mt-3 text-sm text-violet-100/65 sm:text-base">Two subjects. One very questionable experiment.</p>
            <button onClick={() => setScene(1)} className="c3btn mt-8 inline-flex items-center gap-3 rounded-full border border-fuchsia-200/35 bg-gradient-to-r from-violet-500/30 to-fuchsia-500/25 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_35px_rgba(172,105,255,.18)]">RUN THE EXPERIMENT <Zap className="h-4 w-4" /></button>
          </div>
        )}

        {scene === 1 && (
          <div className="c3pop w-full max-w-3xl">
            <div className="mb-5 text-[10px] tracking-[.3em] text-fuchsia-200/70">TEST 01 · DATE PROTOCOL</div>
            <div className="relative mx-auto mb-7 flex h-44 max-w-lg items-center justify-center sm:h-52">
              <div className="absolute left-[12%] top-1/2 h-24 w-24 -translate-y-1/2 rounded-full bg-violet-500/25 blur-2xl" />
              <div className="absolute right-[12%] top-1/2 h-24 w-24 -translate-y-1/2 rounded-full bg-amber-400/20 blur-2xl" />
              <div className="c3float flex h-28 w-28 items-center justify-center rounded-full text-5xl sm:h-36 sm:w-36" style={{background:'radial-gradient(circle at 30% 25%,#f5c7ff,#9b62e8 48%,#38216e)',boxShadow:'0 0 45px #af78ff59'}}>🪐</div>
              <div className="mx-3 text-3xl text-white/45">+</div>
              <div className="c3float2 flex h-24 w-24 items-center justify-center rounded-full text-5xl sm:h-32 sm:w-32" style={{background:'radial-gradient(circle at 30% 25%,#fff0c8,#e5a34c 48%,#713b56)',boxShadow:'0 0 40px #ffbe734d'}}>🌍</div>
            </div>
            {!dateStarted ? (
              <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl backdrop-blur-sm">
                <div className="mb-2 text-[10px] tracking-[.25em] text-violet-100/55">DATE REQUEST DETECTED</div>
                <div className="font-display text-2xl sm:text-3xl">"I WANNA GO ON A DATEEE"</div>
                <button onClick={() => setDateStarted(true)} className="c3btn mt-6 rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-500 px-7 py-3 text-sm font-bold shadow-lg shadow-fuchsia-900/30">SEND REQUEST 💌</button>
              </div>
            ) : (
              <div className="c3drop mx-auto max-w-md rounded-2xl border border-amber-200/25 bg-[#21182d]/90 p-5 shadow-[0_18px_65px_rgba(0,0,0,.4)]">
                <div className="mb-3 flex items-center justify-center gap-2 text-[10px] tracking-[.25em] text-amber-100/65">MISSION ASSIGNED <Sparkles className="h-3 w-3" /></div>
                <div className="text-5xl">📋</div>
                <div className="mt-3 font-display text-2xl text-amber-100 sm:text-3xl">PLANNING DEPARTMENT</div>
                <div className="mt-2 text-xs tracking-[.22em] text-white/55">LEAD PLANNER: HIM</div>
                <div className="mt-4 flex justify-center gap-2 text-2xl"><span>📍</span><span>🍟</span><span>🎟️</span><span>🗓️</span></div>
                <div className="mt-2 text-xs text-white/60">She has submitted the idea. You handle the rest. 😂</div>
              </div>
            )}
            <button onClick={() => setScene(2)} disabled={!dateStarted} className="c3btn mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-6 py-3 text-sm text-white/90 disabled:cursor-not-allowed disabled:opacity-25">NEXT TEST <ArrowRight className="h-4 w-4" /></button>
          </div>
        )}

        {scene === 2 && (
          <div className="c3pop w-full max-w-3xl">
            <div className="mb-5 text-[10px] tracking-[.3em] text-cyan-200/70">TEST 02 · ARGUMENT SIMULATOR</div>
            <div className="relative mx-auto mb-6 flex h-36 max-w-md items-center justify-center">
              <div className="c3float flex h-24 w-24 items-center justify-center rounded-full text-4xl sm:h-28 sm:w-28" style={{background:'radial-gradient(circle at 30% 25%,#f6caff,#9258db 55%,#30165f)',boxShadow:'0 0 42px #aa73ff66'}}>😤</div>
              <div className="mx-5 text-3xl font-black text-white/50">VS</div>
              <div className="c3float2 flex h-24 w-24 items-center justify-center rounded-full text-4xl sm:h-28 sm:w-28" style={{background:'radial-gradient(circle at 30% 25%,#fff0c8,#d98c45 55%,#64304f)',boxShadow:'0 0 42px #ffb46459'}}>🤨</div>
            </div>
            {!debateStarted ? (
              <>
                <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
                  <button onClick={() => setSelectedSide('you')} className={'c3btn rounded-2xl border p-4 text-sm font-bold ' + (selectedSide === 'you' ? 'border-violet-200 bg-violet-400/25' : 'border-white/15 bg-white/[0.05]')}>I'M RIGHT 😤</button>
                  <button onClick={() => setSelectedSide('him')} className={'c3btn rounded-2xl border p-4 text-sm font-bold ' + (selectedSide === 'him' ? 'border-amber-200 bg-amber-400/20' : 'border-white/15 bg-white/[0.05]')}>NO, I'M RIGHT 🤨</button>
                </div>
                <button onClick={() => setDebateStarted(true)} disabled={!selectedSide} className="c3btn mt-5 rounded-full bg-white px-7 py-3 text-sm font-bold text-[#171329] disabled:opacity-30">GOOGLE WHO'S RIGHT</button>
              </>
            ) : (
              <div className="c3pop mx-auto max-w-md rounded-2xl border border-cyan-100/25 bg-[#101d35]/90 p-5 shadow-[0_0_55px_rgba(89,200,255,.12)]">
                <div className="mb-3 flex items-center justify-center gap-2 text-[10px] tracking-[.25em] text-cyan-100/65">SEARCH RESULT <span>🔎</span></div>
                <div className="c3shake text-3xl">🤡 🤡</div>
                <div className="mt-3 font-display text-2xl sm:text-3xl">BOTH TOO CONFIDENT.</div>
                <div className="mt-2 text-xs text-white/60">Google needs a break. You two need snacks.</div>
                <div className="mt-4 text-3xl">🙄　😒</div>
              </div>
            )}
            <button onClick={() => setScene(3)} disabled={!debateStarted} className="c3btn mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-6 py-3 text-sm text-white/90 disabled:cursor-not-allowed disabled:opacity-25">FINAL RESULT <ArrowRight className="h-4 w-4" /></button>
          </div>
        )}

        {scene === 3 && (
          <div className="c3pop flex w-full max-w-3xl flex-col items-center">
            <div className="relative mb-7 flex h-48 w-full max-w-md items-center justify-center sm:h-56">
              <div className="absolute h-44 w-44 rounded-full border border-fuchsia-200/20 sm:h-52 sm:w-52" />
              <div className="absolute h-56 w-56 rounded-full border border-violet-200/15 sm:h-64 sm:w-64" />
              <div className="c3shake absolute left-[20%] top-[18%] text-6xl">🪐</div>
              <div className="c3shake absolute right-[20%] bottom-[15%] text-6xl">🌍</div>
              <div className="c3glitch absolute inset-0 flex items-center justify-center text-6xl font-black text-fuchsia-100 sm:text-8xl">404</div>
              <span className="absolute left-[12%] top-[8%] animate-ping text-2xl">✨</span>
              <span className="absolute left-[42%] top-[4%] animate-pulse text-2xl">💫</span>
              <span className="absolute right-[12%] top-[25%] animate-bounce text-2xl">⚡</span>
              <span className="absolute left-[25%] bottom-[5%] animate-pulse text-2xl">💥</span>
            </div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-rose-200/20 bg-rose-300/10 px-4 py-1.5 text-[10px] tracking-[.28em] text-rose-100/80"><Zap className="h-3 w-3" /> SYSTEM OVERLOAD</div>
            <h2 className="c3glitch font-display text-3xl font-black leading-tight sm:text-5xl">NORMAL COUPLE</h2>
            <h2 className="bg-gradient-to-r from-fuchsia-200 via-violet-200 to-cyan-200 bg-clip-text font-display text-4xl font-black leading-tight text-transparent sm:text-6xl">NOT FOUND.</h2>
            <div className="mt-4 text-3xl">😭　😂　🪐</div>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button onClick={restart} className="c3btn inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-5 py-3 text-sm text-white"><RotateCcw className="h-4 w-4" /> RUN IT AGAIN</button>
              <button onClick={onReturnToRoad} className="c3btn inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-sm font-semibold text-white">BACK TO THE STARS <ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

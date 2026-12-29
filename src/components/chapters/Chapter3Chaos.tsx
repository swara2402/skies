import { useEffect, useState } from 'react';
import { ArrowRight, Heart, Orbit, Sparkles, Stars } from 'lucide-react';
import { ChapterChrome } from './ChapterChrome';

interface Chapter3ChaosProps {
  onReturnToRoad: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

const pairs = [
  {
    him: 'He thinks things through and often stays patient.',
    her: 'She feels deeply and wants to talk things through.',
    blend: 'His calm can steady the moment; her openness makes sure feelings are not left unsaid.',
  },
  {
    him: 'He sometimes needs quiet and space to process.',
    her: 'She feels better with reassurance when something is unresolved.',
    blend: 'A little reassurance before a pause gives him room to breathe without leaving her guessing.',
  },
  {
    him: 'He shows care through actions and following through.',
    her: 'She notices the little things and makes moments special.',
    blend: 'His actions make her feel cared for; her thoughtfulness makes ordinary moments meaningful.',
  },
  {
    him: 'He is practical, steady, and often quieter with emotions.',
    her: 'She is expressive, affectionate, and full of ideas.',
    blend: 'They do not have to express love in the same way to recognise it in each other.',
  },
  {
    him: 'He makes an effort to understand and work through things.',
    her: 'She is learning to pause, listen, and understand his rhythm.',
    blend: 'Both are learning to meet halfway — not by becoming different people, but by making room for each other.',
  },
  {
    him: 'He follows through and keeps showing up for what matters.',
    her: 'She wants something honest, safe, playful, and lasting.',
    blend: 'The strongest part is not perfection. It is the willingness to keep choosing understanding and putting in effort.',
  },
];

export function Chapter3Chaos({ onReturnToRoad, audioOn, onToggleAudio }: Chapter3ChaosProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [phase, setPhase] = useState<'building' | 'mixing' | 'compatibility' | 'revealing' | 'photo'>('building');

  // Keep the latest paired point visible on short phone screens without
  // forcing motion for visitors who prefer reduced motion.
  useEffect(() => {
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    document.querySelectorAll<HTMLElement>('.c3-list').forEach((list) => {
      list.scrollTo({ top: list.scrollHeight, behavior });
    });
  }, [revealedCount]);

  // Reveal one new paired point at a time. Earlier points stay pinned in place.
  useEffect(() => {
    if (phase !== 'building' || revealedCount >= pairs.length) return;
    const timer = window.setTimeout(() => setRevealedCount((count) => Math.min(count + 1, pairs.length)), revealedCount === 0 ? 900 : 1450);
    return () => window.clearTimeout(timer);
  }, [phase, revealedCount]);

  useEffect(() => {
    if (phase !== 'mixing') return;
    const timer = window.setTimeout(() => setPhase('compatibility'), 4600);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'revealing') return;
    const timer = window.setTimeout(() => setPhase('photo'), 2100);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const startMix = () => {
    if (revealedCount !== pairs.length || phase !== 'building') return;
    setPhase('mixing');
  };

  const revealPhoto = () => {
    if (phase === 'compatibility') setPhase('revealing');
  };

  return (
    <section className={`relative flex h-full w-full flex-col overflow-hidden bg-[#070511] text-white c3-scene c3-${phase}`}>
      <style>{`
        @keyframes c3Twinkle { 0%,100% { opacity:.2; transform:scale(.8) } 50% { opacity:1; transform:scale(1.35) } }
        @keyframes c3Float { 0%,100% { transform:translateY(0) } 50% { transform:translateY(-10px) } }
        @keyframes c3Text { from { opacity:0; transform:translateY(12px); filter:blur(7px) } to { opacity:1; transform:translateY(0); filter:blur(0) } }
        @keyframes c3Smoke { 0% { opacity:0; transform:scale(.35); filter:blur(58px) } 42% { opacity:.95; transform:scale(1.35); filter:blur(42px) } 100% { opacity:.86; transform:scale(1.9); filter:blur(62px) } }
        @keyframes c3Photo { from { opacity:0; transform:scale(.88); filter:blur(22px) saturate(.5) } to { opacity:1; transform:scale(1); filter:blur(0) saturate(1.15) } }
        @keyframes c3Left { to { opacity:0; transform:translateX(42%) scale(.72); filter:blur(18px) } }
        @keyframes c3Right { to { opacity:0; transform:translateX(-42%) scale(.72); filter:blur(18px) } }
        @keyframes c3Particle { 0% { opacity:0; transform:translate(0,0) scale(.4) } 35% { opacity:1 } 100% { opacity:0; transform:translate(var(--dx),var(--dy)) scale(1.6) } }
        .c3-star { animation:c3Twinkle 3s ease-in-out infinite }
        .c3-float { animation:c3Float 6s ease-in-out infinite }
        .c3-line { animation:c3Text .7s cubic-bezier(.2,.75,.2,1) both }
        .c3-glass { background:linear-gradient(145deg,rgba(255,255,255,.105),rgba(255,255,255,.025)); border:1px solid rgba(230,210,255,.17); box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 18px 55px rgba(0,0,0,.25); backdrop-filter:blur(16px) }
        .c3-kicker { color:#d7b9f4; font-size:9px; letter-spacing:.25em; text-transform:uppercase }
        .c3-title { font-family:Georgia,serif; font-weight:500; letter-spacing:-.045em; line-height:1.02 }
        .c3-panel { transition:opacity 1.1s ease }
        .c3-side { transition:opacity 1.1s ease, transform 1.7s cubic-bezier(.2,.75,.2,1), filter 1.1s ease }
        .c3-compatibility-screen,.c3-photo-screen { opacity:0; pointer-events:none; transition:opacity 1s ease }
        .c3-compatibility .c3-panel,.c3-revealing .c3-panel,.c3-photo .c3-panel { opacity:0; pointer-events:none }
        .c3-compatibility .c3-compatibility-screen,.c3-revealing .c3-compatibility-screen { opacity:1; pointer-events:auto }
        .c3-photo .c3-photo-screen { opacity:1; pointer-events:auto }
        .c3-mist { opacity:0; }
        .c3-mist-a { background:#e879d5; }
        .c3-mist-b { background:#668cff; }
        .c3-final { opacity:0; pointer-events:none; }
        .c3-mixing .c3-side-left { animation:c3Left 2.5s cubic-bezier(.2,.75,.2,1) forwards; }
        .c3-mixing .c3-side-right { animation:c3Right 2.5s cubic-bezier(.2,.75,.2,1) forwards; }
        .c3-mixing .c3-mist { animation:c3Smoke 4s ease-in-out forwards; }
        .c3-merge-gif { opacity:0; pointer-events:none; }
        .c3-mixing .c3-merge-gif { opacity:1; animation:c3Text .8s ease both; }
        .c3-compatibility .c3-merge-gif,.c3-photo .c3-merge-gif { opacity:0; }
        .c3-revealing .c3-merge-gif { opacity:1; animation:c3Text .35s ease both; }
        .c3-revealing .c3-mist { animation:c3Smoke 2s ease-in-out forwards; }
        .c3-mixing .c3-particle,.c3-revealing .c3-particle { animation:c3Particle 2.2s ease-out forwards; }
        .c3-compatibility .c3-mist,.c3-revealing .c3-mist,.c3-photo .c3-mist { opacity:.78; }
        .c3-compatibility .c3-compatibility-screen { animation:c3Text 1.2s ease both; }
        .c3-revealing .c3-compatibility-screen { opacity:0; }
        .c3-photo .c3-photo-screen { animation:c3Text 1.2s ease both; }
        .c3-photo { animation:c3Photo 2s cubic-bezier(.2,.75,.2,1) both; }
        .c3-point { animation:c3Text .65s cubic-bezier(.2,.75,.2,1) both; }
        @media(max-height:700px) {
          .c3-heading { margin-bottom:10px!important; }
          .c3-point-text { font-size:clamp(9px,1.45vh,13px)!important; line-height:1.25!important; }
          .c3-list { gap:5px!important; }
          .c3-card { padding:10px!important; }
        }
        @media(prefers-reduced-motion:reduce) { *,*::before,*::after { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important } }
      `}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-[100px]" />
        <div className="absolute -right-28 top-[18%] h-96 w-96 rounded-full bg-blue-500/20 blur-[110px]" />
        <div className="absolute bottom-[-220px] left-[28%] h-96 w-96 rounded-full bg-violet-600/15 blur-[110px]" />
        {Array.from({ length: 46 }, (_, i) => <span key={i} className="c3-star absolute h-[2px] w-[2px] rounded-full bg-white" style={{ left: `${(i * 43 + 7) % 100}%`, top: `${(i * 67 + 11) % 100}%`, animationDelay: `${(i % 9) * .31}s`, opacity: .25 + (i % 4) * .12 }} />)}
        <div className="c3-mist c3-mist-a absolute left-[13%] top-[34%] h-56 w-64 rounded-full blur-3xl" />
        <div className="c3-mist c3-mist-b absolute right-[13%] top-[34%] h-56 w-64 rounded-full blur-3xl" />
        <div className="c3-mist absolute left-[36%] top-[32%] h-64 w-72 rounded-full bg-violet-400 blur-3xl" />
        {Array.from({ length: 24 }, (_, i) => <span key={i} className="c3-particle absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-fuchsia-100 shadow-[0_0_12px_3px_rgba(220,170,255,.8)]" style={{ opacity: 0, ['--dx' as string]: `${((i * 37) % 260) - 130}px`, ['--dy' as string]: `${((i * 61) % 220) - 110}px`, animationDelay: `${(i % 8) * .08}s` }} />)}
      </div>

      <ChapterChrome chapterId={3} onReturnToRoad={onReturnToRoad} audioOn={audioOn} onToggleAudio={onToggleAudio} tone="soft" />

      <main className="relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 pb-3 pt-1 sm:px-7">
        <div className="relative mx-auto flex h-full w-full max-w-5xl flex-col justify-center">
          <header className="c3-heading mb-3 shrink-0 text-center sm:mb-5">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-fuchsia-200/20 bg-white/[.055] px-3 py-1.5 text-[9px] tracking-[.23em] text-fuchsia-100/85"><Orbit className="h-3 w-3" /> TWO WORLDS · ONE UNIVERSE</div>
            <h1 className="c3-title text-4xl sm:text-6xl">OUR <span className="bg-gradient-to-r from-[#f6b8df] via-[#e4c8ff] to-[#a9bdff] bg-clip-text text-transparent">UNIVERSES.</span></h1>
            <p className="mt-2 text-[10px] tracking-[.16em] text-white/55 sm:text-xs">Two people. Their own little worlds. Every point matters.</p>
          </header>

          <div className="relative min-h-0 flex-1">
            <div className="c3-panel absolute inset-0 grid grid-cols-2 gap-2 sm:gap-5">
              <article className="c3-side c3-side-left c3-card c3-glass flex min-h-0 flex-col rounded-[20px] p-2.5 text-center sm:rounded-[30px] sm:p-5">
                <div className="c3-float mx-auto mb-1 h-7 w-7 rounded-full bg-gradient-to-br from-sky-100 via-indigo-500 to-blue-950 shadow-[0_0_30px_rgba(100,130,255,.6)] sm:mb-2 sm:h-11 sm:w-11" />
                <div className="c3-kicker text-blue-200">HIS UNIVERSE</div>
                <h2 className="c3-title mb-2 mt-1 text-2xl text-white sm:mb-3 sm:text-4xl">HIM.</h2>
                <div className="c3-list flex min-h-0 flex-1 flex-col justify-start gap-2 overflow-y-auto quiet-scroll">
                  {pairs.slice(0, revealedCount).map((point, index) => (
                    <div key={index} className="c3-point rounded-xl border border-blue-200/15 bg-blue-950/25 px-2 py-2 sm:px-3 sm:py-2.5">
                      <div className="mb-1 text-[8px] tracking-[.18em] text-blue-200/55">POINT {String(index + 1).padStart(2, '0')}</div>
                      <p className="c3-point-text font-serif text-[11px] leading-snug text-blue-50 sm:text-base">{point.him}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-2 shrink-0 text-[8px] text-blue-100/40 sm:text-[10px]">His way of seeing the world</p>
              </article>

              <article className="c3-side c3-side-right c3-card c3-glass flex min-h-0 flex-col rounded-[20px] p-2.5 text-center sm:rounded-[30px] sm:p-5">
                <div className="c3-float mx-auto mb-1 h-7 w-7 rounded-full bg-gradient-to-br from-pink-100 via-fuchsia-500 to-purple-950 shadow-[0_0_30px_rgba(229,92,196,.6)] sm:mb-2 sm:h-11 sm:w-11" />
                <div className="c3-kicker text-pink-200">HER UNIVERSE</div>
                <h2 className="c3-title mb-2 mt-1 text-2xl text-white sm:mb-3 sm:text-4xl">HER.</h2>
                <div className="c3-list flex min-h-0 flex-1 flex-col justify-start gap-2 overflow-y-auto quiet-scroll">
                  {pairs.slice(0, revealedCount).map((point, index) => (
                    <div key={index} className="c3-point rounded-xl border border-pink-200/15 bg-fuchsia-950/20 px-2 py-2 sm:px-3 sm:py-2.5">
                      <div className="mb-1 text-[8px] tracking-[.18em] text-pink-200/55">POINT {String(index + 1).padStart(2, '0')}</div>
                      <p className="c3-point-text font-serif text-[11px] leading-snug text-pink-50 sm:text-base">{point.her}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-2 shrink-0 text-[8px] text-pink-100/40 sm:text-[10px]">Her way of seeing the world</p>
              </article>
            </div>

            <div className="c3-compatibility-screen absolute inset-0 z-10 flex flex-col items-center justify-center overflow-y-auto px-2 py-2 text-center quiet-scroll">
              <div className="mb-2 inline-flex items-center gap-2 text-[9px] tracking-[.25em] text-fuchsia-100/80 sm:mb-3">
                <Sparkles className="h-3.5 w-3.5" /> WHAT HAPPENS WHEN OUR WORLDS MEET
              </div>
              <h2 className="c3-title mb-2 text-3xl text-white sm:text-5xl">Not the same. <span className="text-fuchsia-200">In sync.</span></h2>
              <p className="mb-3 max-w-2xl text-[10px] leading-relaxed text-white/65 sm:mb-5 sm:text-sm">
                We balance each other in the ways that matter — not because everything is effortless, but because there is care, trust, honesty and a willingness to understand.
              </p>
              <div className="grid w-full max-w-3xl grid-cols-2 gap-2 sm:gap-3">
                {pairs.map((point, index) => (
                  <article key={index} className="c3-glass rounded-xl px-2.5 py-2 text-left sm:rounded-2xl sm:px-4 sm:py-3">
                    <div className="mb-1 text-[8px] tracking-[.18em] text-fuchsia-200/75 sm:text-[9px]">CONNECTION {String(index + 1).padStart(2, '0')}</div>
                    <p className="text-[10px] leading-snug text-white/90 sm:text-sm">{point.blend}</p>
                  </article>
                ))}
              </div>
              <p className="mt-3 max-w-2xl font-serif text-xs italic text-fuchsia-100/80 sm:mt-4 sm:text-base">
                Two different ways of loving. One shared choice to keep showing up.
              </p>
              <button type="button" onClick={revealPhoto} className="mt-3 inline-flex shrink-0 items-center gap-2 rounded-full border border-fuchsia-100/45 bg-gradient-to-r from-fuchsia-500/25 to-indigo-500/25 px-6 py-2.5 text-[10px] font-semibold tracking-[.16em] text-white shadow-[0_0_28px_rgba(196,132,255,.2)] transition hover:scale-[1.03] sm:mt-4">
                LET THE SMOKE REVEAL US <Sparkles className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="c3-photo-screen absolute inset-0 z-10 flex flex-col items-center justify-center px-2 py-2 text-center">
              <div className="mb-2 inline-flex items-center gap-2 text-[9px] tracking-[.25em] text-fuchsia-100/80">
                <Sparkles className="h-3.5 w-3.5" /> TWO WORLDS · ONE STORY
              </div>
              <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
                <div className="pointer-events-none absolute inset-0 rounded-[30px] bg-[radial-gradient(ellipse_at_center,rgba(205,137,255,.26),transparent_65%)] blur-2xl" />
                <img loading="eager" decoding="async"
                  src={`${import.meta.env.BASE_URL}images/compatibility-poster(1).webp`}
                  alt="Our Universes Together — our photograph and compatibility poster"
                  className="c3-photo relative z-10 max-h-full max-w-full rounded-[22px] object-contain shadow-[0_0_65px_rgba(190,125,255,.38)]"
                />
              </div>
              <button type="button" onClick={onReturnToRoad} className="mt-2 inline-flex shrink-0 items-center gap-2 rounded-full border border-fuchsia-100/25 bg-gradient-to-r from-fuchsia-500/20 to-indigo-500/20 px-5 py-2 text-[10px] font-semibold tracking-wide text-white transition hover:scale-[1.02]">
                BACK TO OUR STARS <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <footer className="mt-2 flex shrink-0 flex-col items-center justify-center gap-2">
            {phase === 'building' && (
              <>
                <div className="flex items-center gap-2 text-fuchsia-100/50">
                  <Stars className="h-3 w-3" />
                  <span className="text-[8px] tracking-[.2em]">{revealedCount === pairs.length ? 'ALL YOUR POINTS ARE HERE' : `PINNING YOUR POINTS · ${revealedCount} / ${pairs.length}`}</span>
                  <Stars className="h-3 w-3" />
                </div>
                {revealedCount === pairs.length ? (
                  <button type="button" onClick={startMix} className="inline-flex items-center gap-2 rounded-full border border-fuchsia-100/45 bg-gradient-to-r from-fuchsia-500/25 to-indigo-500/25 px-7 py-2.5 text-xs font-semibold tracking-[.18em] text-white shadow-[0_0_28px_rgba(196,132,255,.2)] transition hover:scale-105 hover:border-fuchsia-100/75">
                    <Heart className="h-3.5 w-3.5" /> MIX OUR UNIVERSES <Sparkles className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <div className="h-9 flex items-center text-[9px] tracking-[.12em] text-white/35">Each point stays. The next one joins below. ✦</div>
                )}
              </>
            )}
            {phase === 'mixing' && (
              <div className="c3-merge-gif pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#070511]/35">
                <img loading="lazy" decoding="async"
                  src={`${import.meta.env.BASE_URL}images/cosmic-reveal-optimized(1).gif`}
                  alt="Two cosmic universes merging"
                  className="max-h-[72vh] w-[min(88vw,680px)] rounded-2xl object-contain drop-shadow-[0_0_55px_rgba(210,150,255,.5)]"
                />
              </div>
            )}
            {phase === 'mixing' && <p className="animate-pulse text-[10px] tracking-[.22em] text-fuchsia-100/80">WATCH YOUR UNIVERSES FIND EACH OTHER…</p>}
            {phase === 'compatibility' && <div className="flex items-center gap-2 text-fuchsia-100/45"><Stars className="h-3 w-3" /><span className="text-[8px] tracking-[.2em]">TWO WORLDS · ONE SHARED STORY</span><Stars className="h-3 w-3" /></div>}
            {phase === 'revealing' && <p className="animate-pulse text-[10px] tracking-[.22em] text-fuchsia-100/80">AND THEN, THERE WAS US…</p>}
            {phase === 'photo' && <div className="flex items-center gap-2 text-fuchsia-100/45"><Stars className="h-3 w-3" /><span className="text-[8px] tracking-[.2em]">OUR UNIVERSES TOGETHER</span><Stars className="h-3 w-3" /></div>}
          </footer>
        </div>
      </main>
    </section>
  );
}

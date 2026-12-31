import { useEffect, useState } from 'react';
import { Heart, Orbit, Sparkles, Stars } from 'lucide-react';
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
  const [phase, setPhase] = useState<'building' | 'mixing' | 'reveal' | 'reasons'>('building');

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
    const timer = window.setTimeout(() => setPhase('reveal'), 4200);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // Let the one-shot cosmic GIF finish, then hold its final frame for three
  // seconds before revealing the compatibility reasons over the blurred scene.
  useEffect(() => {
    if (phase !== 'reveal') return;
    const timer = window.setTimeout(() => setPhase('reasons'), 11000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const startMix = () => {
    if (revealedCount !== pairs.length || phase !== 'building') return;
    setPhase('mixing');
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
        @keyframes c3OrbPulse { 0%,100% { scale:1; opacity:.72 } 50% { scale:1.1; opacity:1 } }
        @keyframes c3Entry { from { opacity:0; transform:translateY(14px); filter:blur(8px) } to { opacity:1; transform:translateY(0); filter:blur(0) } }
        @keyframes c3Intro { 0% { opacity:0; transform:translateY(10px) scale(.96); filter:blur(10px) } 65% { opacity:1; filter:blur(0) } 100% { opacity:1; transform:translateY(0) scale(1); filter:blur(0) } }
        @keyframes c3Core { 0% { opacity:0; transform:scale(.6); filter:blur(35px) } 55% { opacity:1; filter:blur(12px) } 100% { opacity:1; transform:scale(1); filter:blur(0) } }
        .c3-star { animation:c3Twinkle 3s ease-in-out infinite }
        .c3-float { animation:c3Float 6s ease-in-out infinite }
        .c3-line { animation:c3Text .7s cubic-bezier(.2,.75,.2,1) both }
        .c3-glass { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); box-shadow:inset 0 1px 0 rgba(255,255,255,.035),0 18px 55px rgba(0,0,0,.25); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px) }
        .c3-side-left,.c3-side-right { box-shadow:none; background:transparent; border:0; }
        .c3-planet { position:relative; width:clamp(42px,5vw,68px); height:clamp(42px,5vw,68px); border-radius:50%; isolation:isolate; }
        .c3-planet::before { content:''; position:absolute; z-index:-1; width:155%; height:42%; left:-27%; top:30%; border:1px solid currentColor; border-radius:50%; transform:rotate(-24deg); box-shadow:0 0 12px currentColor,inset 0 0 8px currentColor; opacity:.8; }
        .c3-planet::after { content:''; position:absolute; z-index:1; width:155%; height:42%; left:-27%; top:30%; border:2px solid currentColor; border-left-color:transparent; border-right-color:transparent; border-radius:50%; transform:rotate(-24deg); opacity:.72; }
        .c3-kicker { color:#d7b9f4; font-size:9px; letter-spacing:.25em; text-transform:uppercase; font-family:Inter,ui-sans-serif,system-ui,sans-serif }
        .c3-title { font-family:'Cormorant Garamond',Georgia,serif; font-weight:500; letter-spacing:-.045em; line-height:1.02 }
        .c3-point-text,.c3-scene button { font-family:Inter,ui-sans-serif,system-ui,sans-serif }
        .c3-point { transform:translateY(12px); animation:c3Entry .72s cubic-bezier(.2,.75,.2,1) both; user-select:none; -webkit-user-select:none; border-bottom:1px solid rgba(207,190,255,.13); padding:10px 2px; display:flex; align-items:flex-start; gap:9px; text-align:left; }
        .c3-point:last-child { border-bottom-color:transparent; }
        .c3-point-text { flex:1; min-width:0; }
        .c3-orb { animation:c3OrbPulse 7s ease-in-out infinite; transition:transform 1.3s cubic-bezier(.2,.75,.2,1),opacity 1s ease }
        .c3-reveal-core { animation:c3Core 1.8s cubic-bezier(.2,.75,.2,1) both }
        .c3-cosmic-gif { position:absolute; inset:0; z-index:1; display:block; width:100%; height:100%; max-height:none; object-fit:cover; object-position:center top; border-radius:0; filter:saturate(1.12) contrast(1.04); transform:scale(1); transition:filter 1.5s ease, transform 1.8s ease; }
        .c3-cosmic-wrap { position:absolute; inset:0; display:block; width:100%; height:100%; aspect-ratio:auto; overflow:hidden; }
        .c3-cosmic-wrap::before { content:''; position:absolute; inset:0; background:radial-gradient(ellipse at center,rgba(8,6,20,.04),rgba(5,4,14,.24)); pointer-events:none }
        .c3-cosmic-wrap::after { content:''; position:absolute; z-index:2; inset:0; border-radius:0; background:linear-gradient(180deg,rgba(6,7,20,.06) 0%,rgba(6,7,20,.12) 55%,rgba(6,7,20,.48) 100%); pointer-events:none }
        .c3-full-transition { position:fixed; inset:0; z-index:100; display:flex; align-items:center; justify-content:center; overflow:hidden; background:radial-gradient(ellipse at center,#17102d 0%,#090716 48%,#03030a 100%); isolation:isolate; }
        .c3-transition-glow { position:absolute; width:min(78vw,850px); aspect-ratio:1; border-radius:50%; filter:blur(72px); opacity:.82; animation:c3MergeGlow 4.1s cubic-bezier(.2,.75,.2,1) forwards; }
        .c3-transition-pink { left:-22%; top:8%; background:radial-gradient(circle,rgba(240,111,194,.88),rgba(170,74,190,.28) 48%,transparent 72%); }
        .c3-transition-blue { right:-22%; bottom:8%; background:radial-gradient(circle,rgba(91,135,255,.9),rgba(85,94,211,.3) 48%,transparent 72%); animation-name:c3MergeGlowBlue; }
        .c3-transition-core { position:absolute; width:min(30vw,300px); aspect-ratio:1; border-radius:50%; background:radial-gradient(circle,rgba(255,245,255,.96) 0%,rgba(218,167,255,.62) 16%,rgba(143,119,255,.18) 45%,transparent 72%); filter:blur(9px); animation:c3MergeCore 4.1s ease-in-out forwards; }
        .c3-transition-particle { position:absolute; left:50%; top:50%; width:3px; height:3px; border-radius:50%; background:#fff4ff; box-shadow:0 0 18px 5px rgba(219,174,255,.8); opacity:0; animation:c3MergeParticle 3.4s ease-out forwards; }
        .c3-transition-caption { position:absolute; bottom:12%; color:rgba(255,235,255,.78); font:500 9px Inter,ui-sans-serif,system-ui,sans-serif; letter-spacing:.28em; animation:c3Text 1s 1.3s both; }
        @keyframes c3MergeGlow { 0% { transform:translateX(-24%) scale(.58); opacity:0 } 45% { opacity:.95 } 100% { transform:translateX(68%) scale(1.45); opacity:.72 } }
        @keyframes c3MergeGlowBlue { 0% { transform:translateX(24%) scale(.58); opacity:0 } 45% { opacity:.95 } 100% { transform:translateX(-68%) scale(1.45); opacity:.72 } }
        @keyframes c3MergeCore { 0% { transform:scale(.1); opacity:0; filter:blur(35px) } 48% { transform:scale(1.35); opacity:1; filter:blur(12px) } 82% { transform:scale(2.7); opacity:.95; filter:blur(36px) } 100% { transform:scale(5.5); opacity:0; filter:blur(65px) } }
        @keyframes c3MergeParticle { 0% { opacity:0; transform:translate(0,0) scale(.2) } 28% { opacity:1 } 100% { opacity:0; transform:translate(var(--tx),var(--ty)) scale(2.1) } }
        .c3-reveal-screen { position:fixed; inset:0; z-index:110; width:100vw; height:100vh; height:100dvh; isolation:isolate; background:#060714; }
        .c3-reveal-screen .c3-cosmic-wrap::after { background:linear-gradient(180deg,rgba(6,7,20,.02),rgba(6,7,20,.04)); }
        .c3-panel { transition:opacity 1.1s ease }
        .c3-side { transition:opacity 1.1s ease, transform 1.7s cubic-bezier(.2,.75,.2,1), filter 1.1s ease }
        .c3-reveal-screen { opacity:0; pointer-events:none; visibility:hidden; transition:opacity 1.15s ease, visibility 0s linear 1.15s }
        .c3-mixing .c3-panel,.c3-reveal .c3-panel { opacity:0; pointer-events:none }
        .c3-reveal .c3-reveal-screen,.c3-reasons .c3-reveal-screen { opacity:1; pointer-events:auto; visibility:visible; transition-delay:0s }
        .c3-reasons .c3-cosmic-gif { filter:blur(19px) brightness(.48) saturate(.85); transform:scale(1.055); }
        .c3-reasons .c3-reveal-screen::after { content:''; position:absolute; inset:0; z-index:2; background:linear-gradient(135deg,rgba(8,8,24,.42),rgba(15,8,30,.7)); pointer-events:none; }
        .c3-reasons-panel { position:absolute; z-index:4; inset:0; display:flex; flex-direction:column; align-items:center; overflow-y:auto; padding:clamp(24px,5vh,58px) 18px 34px; background:rgba(5,5,18,.12); animation:c3Entry 1.1s cubic-bezier(.2,.75,.2,1) both; }
        .c3-reason-card { background:rgba(15,15,34,.56); border:1px solid rgba(231,199,255,.17); box-shadow:0 12px 34px rgba(0,0,0,.16),inset 0 1px 0 rgba(255,255,255,.04); backdrop-filter:blur(15px); -webkit-backdrop-filter:blur(15px); }

        .c3-mist { opacity:0; }
        .c3-mist-a { background:#e879d5; }
        .c3-mist-b { background:#668cff; }
        .c3-mixing .c3-side-left { animation:c3Left 2.5s cubic-bezier(.2,.75,.2,1) forwards; }
        .c3-mixing .c3-side-right { animation:c3Right 2.5s cubic-bezier(.2,.75,.2,1) forwards; }
        .c3-mixing .c3-mist { animation:c3Smoke 4s ease-in-out forwards; }
        .c3-mixing .c3-orb { animation:c3OrbPulse 1.5s ease-in-out infinite; transform:translateX(0) scale(1.25); }
        .c3-reveal .c3-orb { transform:translateX(0) scale(1.5); opacity:.95; }
        .c3-mixing .c3-particle { animation:c3Particle 2.2s ease-out forwards; }
        .c3-reveal .c3-mist { opacity:.78; }
        
        .c3-point { animation:c3Text .65s cubic-bezier(.2,.75,.2,1) both; }
        .c3-heading { animation:c3Intro 1.25s cubic-bezier(.2,.75,.2,1) both; }
        .c3-panel { animation:c3Entry 1s .38s both; }
        @media(max-height:700px) {
          .c3-heading { margin-bottom:10px!important; }
          .c3-point-text { font-size:clamp(9px,1.45vh,13px)!important; line-height:1.25!important; }
          .c3-list { gap:5px!important; }
          .c3-card { padding:10px!important; }
        }
        @media(prefers-reduced-motion:reduce) { *,*::before,*::after { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important } }
      `}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="c3-orb absolute -left-28 top-[18%] h-[min(62vw,620px)] w-[min(62vw,620px)] rounded-full bg-[radial-gradient(circle,rgba(239,125,178,.19)_0%,rgba(196,94,167,.10)_36%,transparent_72%)] blur-[54px]" style={{ transform: `translateX(${revealedCount * 8}px)` }} />
        <div className="c3-orb absolute -right-28 top-[18%] h-[min(62vw,620px)] w-[min(62vw,620px)] rounded-full bg-[radial-gradient(circle,rgba(91,126,255,.2)_0%,rgba(75,102,210,.11)_38%,transparent_72%)] blur-[58px]" style={{ transform: `translateX(-${revealedCount * 8}px)`, animationDelay:'-3.5s' }} />
        <div className="absolute bottom-[-220px] left-[28%] h-96 w-96 rounded-full bg-violet-600/10 blur-[110px]" />
        <div className="pointer-events-none absolute inset-0 opacity-[.035]" style={{ backgroundImage:'url("data:image/svg+xml,%3Csvg viewBox=%270 0 180 180%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.9%27 numOctaves=%274%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27 opacity=%270.7%27/%3E%3C/svg%3E")' }} />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(0,0,0,.58)_100%)]" />
        {Array.from({ length: 46 }, (_, i) => <span key={i} className="c3-star absolute h-[2px] w-[2px] rounded-full bg-white" style={{ left: `${(i * 43 + 7) % 100}%`, top: `${(i * 67 + 11) % 100}%`, animationDelay: `${(i % 9) * .31}s`, opacity: .25 + (i % 4) * .12 }} />)}
        <div className="c3-mist c3-mist-a absolute left-[13%] top-[34%] h-56 w-64 rounded-full blur-3xl" />
        <div className="c3-mist c3-mist-b absolute right-[13%] top-[34%] h-56 w-64 rounded-full blur-3xl" />
        <div className="c3-mist absolute left-[36%] top-[32%] h-64 w-72 rounded-full bg-violet-400 blur-3xl" />
        {Array.from({ length: 24 }, (_, i) => <span key={i} className="c3-particle absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-fuchsia-100 shadow-[0_0_12px_3px_rgba(220,170,255,.8)]" style={{ opacity: 0, ['--dx' as string]: `${((i * 37) % 260) - 130}px`, ['--dy' as string]: `${((i * 61) % 220) - 110}px`, animationDelay: `${(i % 8) * .08}s` }} />)}
      </div>

      <ChapterChrome chapterId={3} onReturnToRoad={onReturnToRoad} audioOn={audioOn} onToggleAudio={onToggleAudio} tone="soft" />
      {phase === 'mixing' && (
        <div className="c3-full-transition" aria-label="The two universes are blending">
          <div className="c3-transition-glow c3-transition-pink" />
          <div className="c3-transition-glow c3-transition-blue" />
          <div className="c3-transition-core" />
          {Array.from({ length: 54 }, (_, i) => <span key={i} className="c3-transition-particle" style={{ ['--tx' as string]: `${((i * 47) % 520) - 260}px`, ['--ty' as string]: `${((i * 71) % 420) - 210}px`, animationDelay: `${(i % 12) * .055}s` }} />)}
          <p className="c3-transition-caption">TWO WORLDS · BECOMING ONE</p>
        </div>
      )}

      <main className="relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 pb-3 pt-1 sm:px-7">
        <div className="relative mx-auto flex h-full w-full max-w-5xl flex-col justify-center">
          <header className="c3-heading mb-3 shrink-0 text-center sm:mb-5">
            <div className="c3-line mb-2 inline-flex items-center gap-2 rounded-full border border-fuchsia-200/20 bg-white/[.055] px-3 py-1.5 text-[9px] tracking-[.23em] text-fuchsia-100/85"><Orbit className="h-3 w-3" /> TWO WORLDS · ONE UNIVERSE</div>
            <h1 className="c3-line c3-title text-4xl sm:text-6xl" style={{ animationDelay:'.16s' }}>OUR <span className="bg-gradient-to-r from-[#f6b8df] via-[#e4c8ff] to-[#a9bdff] bg-clip-text text-transparent">UNIVERSES.</span></h1>
            <p className="mt-2 text-[10px] tracking-[.16em] text-white/55 sm:text-xs">Two people. Their own little worlds. Every point matters.</p>
          </header>

          <div className="relative min-h-0 flex-1">
            <div className="c3-panel absolute inset-0 grid grid-cols-2 gap-2 sm:gap-5">
              <article className="c3-side c3-side-left flex min-h-0 flex-col px-2 text-center sm:px-5">
                <div className="c3-planet c3-float mx-auto mb-3 text-[#aebaff] bg-[radial-gradient(circle_at_32%_28%,#e8eaff_0%,#8a9cff_22%,#4c4ca8_56%,#171735_100%)] shadow-[0_0_28px_rgba(126,145,255,.62)]" />
                <div className="c3-kicker text-blue-200">HIS UNIVERSE</div>
                <h2 className="c3-title mb-2 mt-1 text-2xl text-white sm:mb-3 sm:text-4xl">HIM.</h2>
                <div className="c3-list flex min-h-0 flex-1 flex-col justify-start gap-2 overflow-y-auto quiet-scroll">
                  {pairs.slice(0, revealedCount).map((point, index) => (
                    <div key={index} className="c3-point" style={{ animationDelay:`${index * 100}ms` }}>
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#aebaff]" /><span className="sr-only">Point {index + 1}. </span><p className="c3-point-text font-serif text-[11px] leading-relaxed text-blue-50 sm:text-base">{point.him}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="c3-side c3-side-right flex min-h-0 flex-col px-2 text-center sm:px-5">
                <div className="c3-planet c3-float mx-auto mb-3 text-[#f6a8e2] bg-[radial-gradient(circle_at_32%_28%,#ffe5f6_0%,#e879cf_22%,#8c3f9d_56%,#25112f_100%)] shadow-[0_0_28px_rgba(235,105,208,.62)]" />
                <div className="c3-kicker text-pink-200">HER UNIVERSE</div>
                <h2 className="c3-title mb-2 mt-1 text-2xl text-white sm:mb-3 sm:text-4xl">HER.</h2>
                <div className="c3-list flex min-h-0 flex-1 flex-col justify-start gap-2 overflow-y-auto quiet-scroll">
                  {pairs.slice(0, revealedCount).map((point, index) => (
                    <div key={index} className="c3-point" style={{ animationDelay:`${index * 100 + 110}ms` }}>
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f2a5df]" /><span className="sr-only">Point {index + 1}. </span><p className="c3-point-text font-serif text-[11px] leading-relaxed text-pink-50 sm:text-base">{point.her}</p>
                    </div>
                  ))}
                </div>
              </article>
            </div>

            {(phase === 'reveal' || phase === 'reasons') && (
              <div className="c3-reveal-screen" aria-label="Our universes together">
                <div className="c3-cosmic-wrap" aria-hidden="true">
                  <img
                    loading="eager"
                    decoding="async"
                    src={`${import.meta.env.BASE_URL}Cosmic%20Love_%20From%20Galaxies%20to%20Us.gif`}
                    alt=""
                    className="c3-cosmic-gif"
                  />
                </div>
                {phase === 'reasons' && (
                  <div className="c3-reasons-panel">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-fuchsia-100/20 bg-white/[.07] px-4 py-2 text-[9px] tracking-[.24em] text-fuchsia-100/85">
                      <Heart className="h-3 w-3" /> THE REASONS, BEYOND THE STARS
                    </div>
                    <h2 className="c3-title mb-2 text-center text-4xl sm:text-6xl">WHY WE <span className="bg-gradient-to-r from-[#f6b8df] via-[#e4c8ff] to-[#a9bdff] bg-clip-text text-transparent">WORK.</span></h2>
                    <p className="mb-6 max-w-xl text-center text-xs leading-relaxed text-white/70 sm:text-sm">Not because we are the same. Because the ways we are different can make room for something stronger.</p>
                    <div className="grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        ['01 · THE BALANCE','His calm gives a moment room to breathe. Her openness makes sure the important feelings are heard. Together, quiet and expression can become balance.'],
                        ['02 · THE WAY WE CARE','He shows love by showing up and following through. She makes love felt in the little details. Different languages, same intention: making the other feel valued.'],
                        ['03 · THE LOGIC','One can slow a decision down and think it through; the other can bring fresh ideas and notice what might be missed. Different perspectives make better decisions when both are heard.'],
                        ['04 · THE HEART','She needs reassurance when things feel uncertain; he sometimes needs space to process. Learning to give both is how comfort and breathing room can exist together.'],
                        ['05 · THE REPAIR','Misunderstandings do not have to become the whole story. The willingness to listen, own mistakes, explain gently, and try again matters more than always getting it right.'],
                        ['06 · THE FUTURE','There is room for honesty, trust, playfulness, patience, and growth. Neither has to become a different person; both just keep choosing to meet halfway.'],
                      ].map(([heading, body]) => (
                        <article key={heading} className="c3-reason-card rounded-2xl p-4 text-left sm:p-5">
                          <h3 className="mb-2 text-[10px] font-semibold tracking-[.2em] text-fuchsia-100 sm:text-[11px]">{heading}</h3>
                          <p className="text-xs leading-relaxed text-white/85 sm:text-sm">{body}</p>
                        </article>
                      ))}
                    </div>
                    <p className="mt-6 max-w-2xl text-center font-serif text-xl italic leading-snug text-[#f4d9ff] sm:text-2xl">“Perfect” does not mean effortless. It means two people who keep learning how to love each other well.</p>
                  </div>
                )}
              </div>
            )}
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
                  <button type="button" onClick={startMix} className="cursor-pointer select-none inline-flex items-center gap-2 rounded-full border border-fuchsia-100/45 bg-gradient-to-r from-fuchsia-500/25 to-indigo-500/25 px-7 py-2.5 text-xs font-semibold tracking-[.18em] text-white shadow-[0_0_28px_rgba(196,132,255,.2)] transition hover:scale-105 hover:border-fuchsia-100/75">
                    <Heart className="h-3.5 w-3.5" /> MIX OUR UNIVERSES <Sparkles className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <div className="h-9 flex items-center text-[9px] tracking-[.12em] text-white/35">Each point stays. The next one joins below. ✦</div>
                )}
              </>
            )}
            {phase === 'mixing' && <p className="animate-pulse text-[10px] tracking-[.22em] text-fuchsia-100/80">WATCH YOUR UNIVERSES FIND EACH OTHER…</p>}
            {phase === 'reveal' && <div className="flex items-center gap-2 text-fuchsia-100/45"><Stars className="h-3 w-3" /><span className="text-[8px] tracking-[.2em]">OUR UNIVERSES TOGETHER</span><Stars className="h-3 w-3" /></div>}
          </footer>
        </div>
      </main>
    </section>
  );
}

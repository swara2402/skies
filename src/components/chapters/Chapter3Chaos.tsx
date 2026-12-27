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
    you: 'You stay patient and think things through.',
    her: 'She feels deeply and says what is on her heart.',
    blend: 'Your steadiness can hold space for her feelings; her openness can help you let yours be seen.'
  },
  {
    you: 'You sometimes need quiet to process.',
    her: 'She needs reassurance when something feels unresolved.',
    blend: 'A little reassurance before a pause can give you room to breathe without leaving her guessing.'
  },
  {
    you: 'You show love through actions and follow-through.',
    her: 'She notices the little things and makes moments special.',
    blend: 'Your actions make her feel cared for; her attention makes the ordinary feel meaningful.'
  },
  {
    you: 'You bring a quieter, steadier rhythm.',
    her: 'She brings warmth, initiative, and expression.',
    blend: 'You do not have to move alike to move together.'
  },
  {
    you: 'You make an effort to understand and grow.',
    her: 'She is learning to understand your rhythm, too.',
    blend: 'Meeting halfway is not one person changing; it is both making space for each other.'
  },
  {
    you: 'You both keep working through what matters.',
    her: 'She wants something honest, safe, and lasting.',
    blend: 'The strongest part is not perfection. It is the willingness to keep showing up.'
  }
];

export function Chapter3Chaos({ onReturnToRoad, audioOn, onToggleAudio }: Chapter3ChaosProps) {
  const [pairIndex, setPairIndex] = useState(0);
  const [phase, setPhase] = useState<'worlds' | 'mix' | 'together'>('worlds');

  useEffect(() => {
    const interval = window.setInterval(() => setPairIndex((current) => (current + 1) % pairs.length), 2600);
    const mixTimer = window.setTimeout(() => {
      window.clearInterval(interval);
      setPhase('mix');
    }, 16500);
    const togetherTimer = window.setTimeout(() => setPhase('together'), 20700);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(mixTimer);
      window.clearTimeout(togetherTimer);
    };
  }, []);

  const pair = pairs[pairIndex];

  return (
    <section className={`relative flex h-full w-full flex-col overflow-hidden bg-[#070511] text-white c3-scene c3-${phase}`}>
      <style>{`
        @keyframes c3Twinkle { 0%,100% { opacity:.2; transform:scale(.8) } 50% { opacity:1; transform:scale(1.35) } }
        @keyframes c3Float { 0%,100% { transform:translateY(0) } 50% { transform:translateY(-10px) } }
        @keyframes c3Orbit { to { transform:rotate(360deg) } }
        @keyframes c3Text { from { opacity:0; transform:translateY(9px); filter:blur(5px) } to { opacity:1; transform:translateY(0); filter:blur(0) } }
        @keyframes c3Smoke { 0% { opacity:0; transform:scale(.35); filter:blur(55px) } 45% { opacity:.95; transform:scale(1.35); filter:blur(42px) } 100% { opacity:.72; transform:scale(1.8); filter:blur(65px) } }
        @keyframes c3Photo { from { opacity:0; transform:scale(.9); filter:blur(20px) saturate(.5) } to { opacity:1; transform:scale(1); filter:blur(0) saturate(1.2) } }
        @keyframes c3Left { to { opacity:0; transform:translateX(38%) scale(.65); filter:blur(14px) } }
        @keyframes c3Right { to { opacity:0; transform:translateX(-38%) scale(.65); filter:blur(14px) } }
        .c3-star { animation:c3Twinkle 3s ease-in-out infinite }
        .c3-orbit { animation:c3Orbit 35s linear infinite }
        .c3-float { animation:c3Float 6s ease-in-out infinite }
        .c3-line { animation:c3Text .65s ease both }
        .c3-panel { transition:opacity 1.2s ease, transform 1.5s cubic-bezier(.2,.75,.2,1), filter 1.2s ease }
        .c3-mist { opacity:0; }
        .c3-mist-a { background:#d946ef; }
        .c3-mist-b { background:#3b82f6; }
        .c3-final { opacity:0; pointer-events:none; }
        .c3-mix .c3-panel { animation:c3Left 2.2s ease-in forwards; }
        .c3-mix .c3-panel-right { animation-name:c3Right; }
        .c3-mix .c3-mist { animation:c3Smoke 3.7s ease-in-out forwards; }
        .c3-together .c3-panel { opacity:0; }
        .c3-together .c3-mist { opacity:.75; }
        .c3-together .c3-final { opacity:1; pointer-events:auto; animation:c3Text 1.2s ease both; }
        .c3-photo { animation:c3Photo 2s cubic-bezier(.2,.75,.2,1) both; }
        .c3-glass { background:linear-gradient(145deg,rgba(255,255,255,.11),rgba(255,255,255,.025)); border:1px solid rgba(230,210,255,.17); box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 18px 55px rgba(0,0,0,.25); backdrop-filter:blur(16px) }
        .c3-kicker { color:#d7b9f4; font-size:9px; letter-spacing:.25em; text-transform:uppercase }
        .c3-title { font-family:Georgia,serif; font-weight:500; letter-spacing:-.045em; line-height:1.02 }
        @media(prefers-reduced-motion:reduce) { *,*::before,*::after { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important } }
      `}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-[100px]" />
        <div className="absolute -right-28 top-[18%] h-96 w-96 rounded-full bg-blue-500/20 blur-[110px]" />
        <div className="absolute bottom-[-220px] left-[28%] h-96 w-96 rounded-full bg-violet-600/15 blur-[110px]" />
        {Array.from({ length: 46 }, (_, i) => <span key={i} className="c3-star absolute h-[2px] w-[2px] rounded-full bg-white" style={{ left: `${(i * 43 + 7) % 100}%`, top: `${(i * 67 + 11) % 100}%`, animationDelay: `${(i % 9) * .31}s`, opacity: .25 + (i % 4) * .12 }} />)}
        <div className="c3-mist c3-mist-a absolute left-[15%] top-[34%] h-48 w-56 rounded-full" />
        <div className="c3-mist c3-mist-b absolute right-[15%] top-[34%] h-48 w-56 rounded-full" />
        <div className="c3-mist absolute left-[36%] top-[32%] h-56 w-64 rounded-full bg-violet-400" />
      </div>

      <ChapterChrome chapterId={3} onReturnToRoad={onReturnToRoad} audioOn={audioOn} onToggleAudio={onToggleAudio} tone="soft" />

      <main className="relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 pb-3 pt-1 sm:px-7">
        <div className="relative mx-auto flex h-full w-full max-w-5xl flex-col justify-center">
          <header className="mb-5 shrink-0 text-center sm:mb-7">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-fuchsia-200/20 bg-white/[.055] px-3 py-1.5 text-[9px] tracking-[.23em] text-fuchsia-100/85"><Orbit className="h-3 w-3" /> TWO WORLDS · ONE STORY</div>
            <h1 className="c3-title text-4xl sm:text-6xl">THE UNIVERSE <span className="bg-gradient-to-r from-[#f6b8df] via-[#e4c8ff] to-[#a9bdff] bg-clip-text text-transparent">OF US.</span></h1>
          </header>

          <div className="relative min-h-0 flex-1">
            <div className="c3-panel absolute inset-0 grid grid-cols-2 gap-2.5 sm:gap-5">
              <article className="c3-glass flex min-h-0 flex-col items-center justify-center rounded-[24px] border-blue-200/20 bg-gradient-to-b from-blue-500/15 to-[#090916]/80 p-3 text-center sm:rounded-[32px] sm:p-7">
                <div className="c3-float mb-2 h-9 w-9 rounded-full bg-gradient-to-br from-sky-100 via-indigo-500 to-blue-950 shadow-[0_0_35px_rgba(100,130,255,.6)] sm:mb-4 sm:h-14 sm:w-14" />
                <div className="c3-kicker text-blue-200">HIS UNIVERSE</div>
                <h2 className="c3-title mb-4 mt-1 text-3xl text-white sm:mb-7 sm:text-5xl">YOU.</h2>
                <div key={`you-${pairIndex}`} className="c3-line flex min-h-[112px] flex-col justify-center sm:min-h-[145px]">
                  <p className="font-serif text-lg leading-snug text-blue-100 sm:text-2xl">{pair.you}</p>
                </div>
                <div className="mt-2 h-px w-10 bg-blue-200/35" />
                <p className="mt-3 text-[9px] leading-relaxed text-white/40 sm:text-xs">His world · his way of loving</p>
              </article>

              <article className="c3-panel-right c3-glass flex min-h-0 flex-col items-center justify-center rounded-[24px] border-pink-200/20 bg-gradient-to-b from-fuchsia-500/15 to-[#100914]/80 p-3 text-center sm:rounded-[32px] sm:p-7">
                <div className="c3-float mb-2 h-9 w-9 rounded-full bg-gradient-to-br from-pink-100 via-fuchsia-500 to-purple-950 shadow-[0_0_35px_rgba(229,92,196,.6)] sm:mb-4 sm:h-14 sm:w-14" />
                <div className="c3-kicker text-pink-200">HER UNIVERSE</div>
                <h2 className="c3-title mb-4 mt-1 text-3xl text-white sm:mb-7 sm:text-5xl">HER.</h2>
                <div key={`her-${pairIndex}`} className="c3-line flex min-h-[112px] flex-col justify-center sm:min-h-[145px]">
                  <p className="font-serif text-lg leading-snug text-pink-100 sm:text-2xl">{pair.her}</p>
                </div>
                <div className="mt-2 h-px w-10 bg-pink-200/35" />
                <p className="mt-3 text-[9px] leading-relaxed text-white/40 sm:text-xs">Her world · her way of loving</p>
              </article>
            </div>

            <div className="c3-final absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="mb-2 inline-flex items-center gap-2 text-[9px] tracking-[.25em] text-fuchsia-100/80"><Sparkles className="h-3.5 w-3.5" /> TWO WORLDS BECOME ONE</div>
              <div className="relative mb-3 w-full max-w-[min(68vw,390px)] overflow-hidden rounded-[24px] border border-fuchsia-100/25 bg-[#090817]/70 p-1.5 shadow-[0_0_70px_rgba(174,105,255,.25)] sm:mb-4 sm:max-w-[430px]">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(233,151,255,.3),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(94,132,255,.3),transparent_55%)]" />
                <img src={`${import.meta.env.BASE_URL}images/memory3_pic1.jpg`} alt="The two of you together" className="c3-photo relative z-10 max-h-[37vh] w-full rounded-[19px] object-contain sm:max-h-[42vh]" />
              </div>
              <div className="c3-kicker mb-2">YOUR COMPATIBILITY</div>
              <h2 className="c3-title max-w-2xl text-2xl leading-tight text-[#f7e8f5] sm:text-4xl">Not the same. <span className="text-fuchsia-200">Still a beautiful fit.</span></h2>
              <p className="mx-auto mt-2 max-w-2xl px-2 text-[11px] leading-relaxed text-white/70 sm:mt-3 sm:text-sm sm:leading-6">{pair.blend} Your connection has trust, laughter, effort, and room to be yourselves. The part to keep learning is communication: she needs clarity, you need space, and both deserve to feel understood.</p>
              <p className="mt-3 font-serif text-base text-fuchsia-100 sm:mt-5 sm:text-xl">“Two different universes. One connection worth choosing.”</p>
            </div>
          </div>

          <footer className="mt-3 flex shrink-0 items-center justify-center gap-2 text-fuchsia-100/45">
            <Stars className="h-3.5 w-3.5" /><span className="text-[8px] tracking-[.25em]">STILL BECOMING · STILL CHOOSING</span><Stars className="h-3.5 w-3.5" />
          </footer>
          <button onClick={onReturnToRoad} className="mt-2 inline-flex shrink-0 items-center justify-center gap-2 self-center rounded-full border border-fuchsia-100/25 bg-gradient-to-r from-fuchsia-500/20 to-indigo-500/20 px-5 py-2 text-[10px] font-semibold tracking-wide text-white transition hover:scale-[1.02]">BACK TO OUR STARS <ArrowRight className="h-3.5 w-3.5" /></button>
        </div>
      </main>
    </section>
  );
}

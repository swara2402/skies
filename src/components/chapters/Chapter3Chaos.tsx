import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Orbit,
  Sparkles,
  Stars,
  Upload,
  ShieldCheck,
  MessageCircle,
  HandHeart,
  Compass,
} from 'lucide-react';
import { ChapterChrome } from './ChapterChrome';

interface Chapter3ChaosProps {
  onReturnToRoad: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

const steps = [
  'TWO UNIVERSES',
  'THE COLLISION',
  'WHAT MAKES US WORK',
  'THE REVEAL',
];

const herTraits = [
  { title: 'I feel everything deeply', note: 'I am expressive and affectionate. When I am upset, I need comfort, reassurance, and to feel understood.' },
  { title: 'Unresolved things keep me awake', note: 'I find it hard to sleep when something between us feels unfinished. I value clarity and honest communication.' },
  { title: 'I reach out and make plans', note: 'I often initiate our conversations and little plans. I love creating moments together, even the simple ones.' },
  { title: 'Trust is non-negotiable', note: 'Transparency, loyalty, and not hiding important things matter to me. I want to feel that we are on the same team.' },
  { title: 'I am learning his rhythm too', note: 'I am learning that giving him room to process does not have to mean I am being left behind. I want us to meet in the middle.' },
  { title: 'I want to be fully myself', note: 'I value a bond where I can be unfiltered, feel emotionally safe, and still keep growing into the person I want to become.' },
];

const hisTraits = [
  { title: 'He is logical and patient', note: 'He often approaches things calmly, thinks things through, and can bring steadiness when emotions run high.' },
  { title: 'He needs time and space sometimes', note: 'After a difficult moment, he may need quiet to process before he is ready to talk. That is his rhythm, not automatically a lack of care.' },
  { title: 'He can be quietly caring', note: 'His care has shown up in the way he supports you, remembers things, and stays present in ways that matter.' },
  { title: 'He follows through', note: 'You have described him as someone who keeps his promises and makes a genuine effort to understand what does not come naturally to him.' },
  { title: 'He is more present than his texting suggests', note: 'He may not always text first, but when you talk, he can happily stay in the conversation for hours.' },
  { title: 'He has his own social rhythm', note: 'He is more introverted and values time to himself, while still being able to connect easily with people.' },
];

const connections = [
  {
    left: 'You need comfort now',
    right: 'He needs space first',
    title: 'Learning each other’s timing',
    text: 'This is your biggest difference to handle gently. You can agree on a small reassurance before a pause, and a clear promise to return to the conversation. You get security; he gets room to think.',
    kind: 'growth',
  },
  {
    left: 'You express love openly',
    right: 'He is calmer and more practical',
    title: 'Feeling + steadiness',
    text: 'You bring emotional openness; he can bring patience and a measured perspective. Neither way is better. You both need to learn how the other person recognises care.',
    kind: 'balance',
  },
  {
    left: 'You often initiate',
    right: 'He follows through',
    title: 'The first step + the effort after it',
    text: 'You often start the plans and conversations. What matters is that he has shown he can follow through on promises and make a genuine effort too.',
    kind: 'strength',
  },
  {
    left: 'You want to fix things',
    right: 'You both work on patterns',
    title: 'Choosing growth, not perfection',
    text: 'You have said that recurring issues are genuinely worked on, and that both of you make an effort when something does not come naturally. That willingness matters more than never disagreeing.',
    kind: 'strength',
  },
];

const report = [
  { icon: Heart, title: 'Emotional connection', status: 'A real strength', detail: 'You have described feeling deeply connected and being able to be unfiltered together. The long conversations and the comfort of being yourselves are meaningful parts of your bond.' },
  { icon: MessageCircle, title: 'Communication', status: 'The biggest thing to protect', detail: 'You need clarity and comfort quickly; he often needs time alone to process. A simple “I need a little time, but we will talk” can stop space from feeling like silence and stop urgency from feeling like pressure.' },
  { icon: ShieldCheck, title: 'Trust and loyalty', status: 'A strong foundation', detail: 'You describe trust between you as very high. Transparency and honesty matter deeply to you, so keep protecting that foundation with openness from both sides.' },
  { icon: HandHeart, title: 'Effort and consistency', status: 'A meaningful strength', detail: 'Your latest answers describe follow-through, genuine effort to understand each other, and working to change recurring patterns. Those are actions that make a relationship stronger.' },
  { icon: Compass, title: 'Different, but not disconnected', status: 'A complementary balance', detail: 'You are expressive and often initiate; he is more reserved, patient, and needs his own space. Those differences can balance each other when neither person has to abandon their needs.' },
  { icon: Stars, title: 'Long-term potential', status: 'Something you keep creating', detail: 'There is no honest 100% score or guarantee. Your potential lives in the choices you keep making: respect, reassurance, patience, accountability, and effort from both sides.' },
];

export function Chapter3Chaos({ onReturnToRoad, audioOn, onToggleAudio }: Chapter3ChaosProps) {
  const [scene, setScene] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [photo, setPhoto] = useState<string | null>(`${import.meta.env.BASE_URL}images/our-universe-couple.jpg`);
  const [photoName, setPhotoName] = useState('our-universe-couple.jpg');

  const progress = useMemo(() => Math.min(scene, 4), [scene]);

  const choosePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result);
        setPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const moveToScene = (target: number) => {
    if (transitioning || target < 0 || target > 4 || target === scene) return;
    setTransitioning(true);
    window.setTimeout(() => setScene(target), 360);
    window.setTimeout(() => setTransitioning(false), 860);
  };
  const next = () => moveToScene(scene + 1);
  const previous = () => moveToScene(scene - 1);

  return (
    <section className="relative flex h-full w-full flex-col overflow-hidden bg-[#070511] text-white">
      <style>{`
        @keyframes c3Twinkle { 0%,100% { opacity:.25; transform:scale(.8) } 50% { opacity:1; transform:scale(1.35) } }
        @keyframes c3Float { 0%,100% { transform:translate3d(0,0,0) } 50% { transform:translate3d(0,-13px,0) } }
        @keyframes c3Orbit { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }
        @keyframes c3Merge { 0% { transform:translateX(0) scale(.92); opacity:.65 } 50% { transform:translateX(34px) scale(1.12); opacity:1 } 100% { transform:translateX(0) scale(1) } }
        @keyframes c3Smoke { 0% { transform:translate3d(-7%,8%,0) scale(.8); opacity:.15; filter:blur(26px) } 50% { opacity:.72; filter:blur(38px) } 100% { transform:translate3d(8%,-5%,0) scale(1.25); opacity:.4; filter:blur(50px) } }
        @keyframes c3Reveal { 0% { opacity:0; transform:scale(.94); filter:blur(18px) } 100% { opacity:1; transform:scale(1); filter:blur(0) } }
        @keyframes c3PhotoReveal { 0% { opacity:0; transform:scale(.96); filter:blur(24px) } 100% { opacity:1; transform:scale(1); filter:blur(0) } }
        @keyframes c3SmokeClear { 0%,25% { opacity:.95; transform:scale(1.05); filter:blur(28px) } 100% { opacity:0; transform:scale(1.65); filter:blur(70px) } }
        @keyframes c3Curtain { 0% { opacity:0; backdrop-filter:blur(0) } 35% { opacity:1; backdrop-filter:blur(14px) } 100% { opacity:0; backdrop-filter:blur(0) } }
        @keyframes c3SmokeGather { 0% { opacity:0; transform:scale(.55) translateY(24px); filter:blur(48px) } 45% { opacity:.9; transform:scale(1.12) translateY(0); filter:blur(34px) } 100% { opacity:.22; transform:scale(1.5) translateY(-12px); filter:blur(62px) } }
        @keyframes c3ReportRise { 0%,35% { opacity:0; transform:translateY(18px); filter:blur(10px) } 100% { opacity:1; transform:translateY(0); filter:blur(0) } }
        @keyframes c3BlendPulse { 0%,100% { transform:scale(.92); filter:hue-rotate(0deg) blur(24px) } 50% { transform:scale(1.18); filter:hue-rotate(28deg) blur(38px) } }
        @keyframes c3Rise { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
        .c3-enter { animation:c3Rise .65s cubic-bezier(.2,.75,.2,1) both }
        .c3-twinkle { animation:c3Twinkle 3.4s ease-in-out infinite }
        .c3-float { animation:c3Float 7s ease-in-out infinite }
        .c3-orbit { animation:c3Orbit 36s linear infinite }
        .c3-merge { animation:c3Merge 5s ease-in-out infinite }
        .c3-smoke { animation:c3Smoke 8s ease-in-out infinite alternate }
        .c3-reveal { animation:c3Reveal 1.5s cubic-bezier(.2,.75,.2,1) both }
        .c3-photo-reveal { opacity:0; animation:c3PhotoReveal 2.1s cubic-bezier(.2,.75,.2,1) 2.1s forwards }
        .c3-smoke-clear { animation:c3Smoke 8s ease-in-out infinite alternate,c3SmokeClear 5.4s ease-in-out 1.1s forwards }
        .c3-curtain { animation:c3Curtain .86s ease-in-out both }
        .c3-report-smoke { animation:c3SmokeGather 3.2s cubic-bezier(.2,.7,.2,1) both }
        .c3-report-card { opacity:0; animation:c3ReportRise .9s ease-out both }
        .c3-blend-pulse { animation:c3BlendPulse 7s ease-in-out infinite }
        .c3-glass { background:linear-gradient(145deg,rgba(255,255,255,.095),rgba(255,255,255,.025)); border:1px solid rgba(230,210,255,.14); box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 18px 55px rgba(0,0,0,.24); backdrop-filter:blur(16px) }
        .c3-kicker { color:#d7b9f4; font-size:10px; letter-spacing:.25em; text-transform:uppercase }
        .c3-title { font-family:Georgia,serif; font-weight:500; letter-spacing:-.045em; line-height:1.03 }
        .c3-button { transition:transform .2s ease,box-shadow .2s ease,background .2s ease }
        .c3-button:hover { transform:translateY(-2px); box-shadow:0 12px 32px rgba(174,133,255,.2) }
        .c3-button:active { transform:scale(.98) }
        @media(prefers-reduced-motion:reduce) { .c3-twinkle,.c3-float,.c3-orbit,.c3-merge,.c3-smoke { animation:none!important } .c3-enter,.c3-reveal { animation:none!important } }
      `}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-40 -top-32 h-[440px] w-[440px] rounded-full bg-fuchsia-600/20 blur-[125px]" />
        <div className="absolute -right-40 top-[22%] h-[470px] w-[470px] rounded-full bg-indigo-500/20 blur-[130px]" />
        <div className="absolute bottom-[-250px] left-[25%] h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[130px]" />
        {Array.from({ length: 48 }, (_, index) => (
          <span key={index} className="c3-twinkle absolute h-[2px] w-[2px] rounded-full bg-white" style={{ left: `${(index * 43 + 7) % 100}%`, top: `${(index * 67 + 11) % 100}%`, animationDelay: `${(index % 9) * .37}s`, opacity: .3 + (index % 4) * .12 }} />
        ))}
      </div>

      <ChapterChrome chapterId={3} onReturnToRoad={onReturnToRoad} audioOn={audioOn} onToggleAudio={onToggleAudio} tone="soft" />

      {transitioning && <div className="c3-curtain pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(ellipse_at_center,rgba(176,112,220,.34),rgba(5,4,16,.96))]" aria-hidden="true" />}

      <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 pb-6 pt-2 sm:px-7">
        <div className="mb-5 flex w-full max-w-5xl items-center justify-between gap-3">
          <div className="c3-kicker">CHAPTER III · THE UNIVERSE OF US</div>
          <div className="flex items-center gap-1.5" aria-label={`Part ${progress + 1} of 5`}>
            {Array.from({ length: 5 }, (_, index) => <span key={index} className={`h-1 rounded-full transition-all duration-500 ${scene === index ? 'w-8 bg-[#f4c6e8]' : scene > index ? 'w-4 bg-violet-300/70' : 'w-4 bg-white/15'}`} />)}
          </div>
        </div>

        {scene === 0 && (
          <div className="c3-enter flex w-full max-w-5xl flex-1 flex-col items-center justify-center text-center">
            <div className="relative mb-6 flex h-[250px] w-full max-w-[520px] items-center justify-center sm:h-[310px]">
              <div className="absolute h-44 w-64 rounded-full border border-fuchsia-200/25 sm:h-56 sm:w-80" />
              <div className="absolute h-36 w-80 rotate-[-24deg] rounded-[50%] border border-indigo-200/25 sm:h-44 sm:w-[430px]" />
              <div className="absolute left-[12%] h-32 w-32 rounded-full bg-fuchsia-500/45 blur-3xl c3-float" />
              <div className="absolute right-[12%] h-32 w-32 rounded-full bg-blue-500/45 blur-3xl c3-float" style={{ animationDelay: '1.8s' }} />
              <div className="absolute left-[22%] h-20 w-20 rounded-full border border-fuchsia-100/30 bg-gradient-to-br from-pink-200 via-fuchsia-500 to-purple-950 shadow-[0_0_65px_rgba(229,92,196,.4)]" />
              <div className="absolute right-[22%] h-20 w-20 rounded-full border border-blue-100/30 bg-gradient-to-br from-sky-100 via-indigo-500 to-blue-950 shadow-[0_0_65px_rgba(100,130,255,.4)]" />
              <div className="c3-orbit absolute h-56 w-56 rounded-full border border-dashed border-white/20 sm:h-64 sm:w-64" />
              <Sparkles className="absolute right-[18%] top-[12%] h-5 w-5 text-pink-100 c3-float" />
              <Stars className="absolute bottom-[12%] left-[18%] h-5 w-5 text-indigo-100 c3-float" />
            </div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fuchsia-200/20 bg-white/[.055] px-4 py-2 text-[10px] tracking-[.24em] text-fuchsia-100/85">
              <Orbit className="h-3.5 w-3.5" /> TWO PEOPLE · TWO WORLDS
            </div>
            <h1 className="c3-title text-5xl sm:text-7xl">THE UNIVERSE<br/><span className="bg-gradient-to-r from-[#f6b8df] via-[#e4c8ff] to-[#a9bdff] bg-clip-text text-transparent">OF US.</span></h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#e5d8f1]/75 sm:text-base">First, two separate universes. Then every little thing that happens when they find each other.</p>
            <button onClick={next} className="c3-button mt-8 inline-flex items-center gap-3 rounded-full border border-fuchsia-100/30 bg-gradient-to-r from-fuchsia-500/25 to-indigo-500/25 px-7 py-3.5 text-sm font-semibold tracking-wide text-white">
              ENTER OUR UNIVERSES <ArrowRight className="h-4 w-4" />
            </button>
            <div className="mt-5 text-[10px] tracking-[.22em] text-white/30">A LITTLE STUDY OF TWO PEOPLE WHO FOUND EACH OTHER</div>
          </div>
        )}

        {scene === 1 && (
          <div className="c3-enter w-full max-w-5xl flex-1">
            <div className="mb-6 text-center">
              <div className="c3-kicker mb-3">01 / TWO DIFFERENT WORLDS</div>
              <h2 className="c3-title text-4xl sm:text-6xl">You, him. <span className="text-fuchsia-200">Separately.</span></h2>
              <p className="mt-3 text-sm text-violet-100/65">Not opposites. Not copies. Just two people with their own ways of loving.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[28px] border border-fuchsia-200/20 bg-gradient-to-b from-fuchsia-500/[.13] to-[#140d25]/75 p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-pink-200 via-fuchsia-500 to-purple-950 shadow-[0_0_35px_rgba(229,92,196,.35)]" />
                  <div><div className="text-[10px] tracking-[.24em] text-pink-200/75">HER UNIVERSE</div><div className="font-serif text-3xl">You</div></div>
                </div>
                <div className="space-y-4">{herTraits.map((trait) => <Trait key={trait.title} title={trait.title} note={trait.note} tint="pink" />)}</div>
              </div>
              <div className="rounded-[28px] border border-indigo-200/20 bg-gradient-to-b from-indigo-500/[.13] to-[#0d1026]/75 p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-sky-100 via-indigo-500 to-blue-950 shadow-[0_0_35px_rgba(100,130,255,.35)]" />
                  <div><div className="text-[10px] tracking-[.24em] text-blue-200/75">HIS UNIVERSE</div><div className="font-serif text-3xl">Him</div></div>
                </div>
                <div className="space-y-4">{hisTraits.map((trait) => <Trait key={trait.title} title={trait.title} note={trait.note} tint="blue" />)}</div>
              </div>
            </div>
            <p className="mt-5 text-center text-xs leading-6 text-white/45">Neither universe has to disappear for the other one to belong.</p>
          </div>
        )}

        {scene === 2 && (
          <div className="c3-enter w-full max-w-5xl flex-1">
            <div className="mb-5 text-center">
              <div className="c3-kicker mb-3">02 / THE COSMIC COLLISION</div>
              <h2 className="c3-title text-4xl sm:text-6xl">Two worlds.<br/><span className="text-fuchsia-200">One shared orbit.</span></h2>
              <p className="mt-3 text-sm text-violet-100/65">This is where your similarities and differences start making sense together.</p>
            </div>
            <div className="relative mb-5 flex h-44 items-center justify-center overflow-hidden rounded-[28px] border border-white/10 bg-[#09091c]/70">
              <div className="absolute left-[12%] h-36 w-36 rounded-full bg-fuchsia-500/35 blur-3xl c3-merge" />
              <div className="absolute right-[12%] h-36 w-36 rounded-full bg-blue-500/35 blur-3xl c3-merge" style={{ animationDelay: '2.5s' }} />
              <div className="absolute h-36 w-36 rounded-full border border-dashed border-white/25 c3-orbit" />
              <div className="absolute left-[calc(50%-78px)] h-16 w-16 rounded-full bg-gradient-to-br from-pink-200 to-fuchsia-700 shadow-[0_0_45px_rgba(229,92,196,.5)] c3-float" />
              <div className="absolute right-[calc(50%-78px)] h-16 w-16 rounded-full bg-gradient-to-br from-sky-100 to-indigo-700 shadow-[0_0_45px_rgba(100,130,255,.5)] c3-float" style={{ animationDelay: '1.2s' }} />
              <div className="absolute h-10 w-10 rounded-full border border-white/35 bg-gradient-to-br from-pink-200 via-violet-400 to-blue-300 shadow-[0_0_55px_rgba(198,153,255,.65)]" />
              <span className="absolute bottom-4 text-[9px] tracking-[.28em] text-white/45">PINK MEETS BLUE · A NEW COLOUR FORMS</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {connections.map((item) => <div key={item.title} className="c3-glass rounded-[22px] p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/65"><span className="rounded-full bg-fuchsia-300/15 px-3 py-1.5 text-pink-100">{item.left}</span><span className="text-white/35">+</span><span className="rounded-full bg-blue-300/15 px-3 py-1.5 text-blue-100">{item.right}</span></div>
                <h3 className="mt-3 font-serif text-2xl text-[#f3e5ff]">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-white/55">{item.text}</p>
              </div>)}
            </div>
          </div>
        )}

        {scene === 3 && (
          <div className="c3-enter w-full max-w-4xl flex-1">
            <div className="mb-6 text-center">
              <div className="c3-kicker mb-3">03 / WHAT OUR UNIVERSES CREATE</div>
              <h2 className="c3-title text-4xl sm:text-6xl">A little bit of you.<br/><span className="text-fuchsia-200">A little bit of him.</span></h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-violet-100/65">Watch the two colours become one. Out of that shared universe, the real story of your compatibility begins to appear.</p>
            </div>
            <div className="relative mb-6 flex h-36 items-center justify-center overflow-hidden rounded-[28px] border border-white/10 bg-[#080716] sm:h-44">
              <div className="c3-report-smoke c3-blend-pulse absolute -left-12 top-0 h-40 w-64 rounded-full bg-fuchsia-500/65 blur-3xl" />
              <div className="c3-report-smoke c3-blend-pulse absolute -right-12 bottom-0 h-40 w-64 rounded-full bg-blue-500/65 blur-3xl" style={{ animationDelay: '.25s' }} />
              <div className="c3-report-smoke absolute left-[30%] top-[-20%] h-44 w-72 rounded-full bg-violet-400/65 blur-3xl" style={{ animationDelay: '.5s' }} />
              <div className="relative z-10 rounded-full border border-white/25 bg-gradient-to-br from-pink-200/90 via-violet-300/90 to-blue-200/90 px-6 py-3 text-xs tracking-[.28em] text-[#20152f] shadow-[0_0_65px_rgba(206,158,255,.45)]">YOUR SHARED UNIVERSE</div>
            </div>
            <div className="mb-4 text-center">
              <div className="c3-kicker">THE COMPATIBILITY THAT GROWS BETWEEN YOU</div>
              <p className="mt-2 text-xs text-white/45">Not a score. Not a claim that everything is easy. The patterns you have actually described.</p>
            </div>
            <div className="space-y-3">
              {report.map((item, index) => {
                const Icon = item.icon;
                return <div key={item.title} style={{ animationDelay: `${1.1 + index * .18}s` }} className="c3-report-card c3-glass flex gap-4 rounded-[22px] p-4 sm:p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-300/20 to-indigo-300/20 text-fuchsia-100"><Icon className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-serif text-xl sm:text-2xl">{item.title}</h3><span className="text-[9px] tracking-[.12em] text-fuchsia-200/75">{item.status}</span></div>
                    <p className="mt-2 text-xs leading-6 text-white/58">{item.detail}</p>
                  </div>
                </div>;
              })}
            </div>
            <div className="mt-5 rounded-[22px] border border-fuchsia-200/20 bg-fuchsia-300/[.06] px-5 py-5 text-center">
              <p className="font-serif text-2xl leading-snug text-[#f7e8f5]">“You are not perfect because you are the same. You have something worth building because you keep trying to understand each other.”</p>
            </div>
          </div>
        )}

        {scene === 4 && (
          <div className="c3-enter flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center">
            <div className="c3-kicker mb-4">04 / THE REVEAL</div>
            <h2 className="c3-title text-4xl sm:text-6xl">All those little things become <span className="text-fuchsia-200">us.</span></h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">Let the colours meet. Let the smoke gather. And then, slowly, let it reveal the two people at the centre of this universe.</p>
            <div className="relative mt-7 flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-[30px] border border-white/10 bg-[#080716] sm:min-h-[340px]">
              <div className="c3-smoke c3-smoke-clear absolute -left-10 top-2 h-56 w-64 rounded-full bg-fuchsia-500/75" />
              <div className="c3-smoke c3-smoke-clear absolute -right-10 bottom-0 h-56 w-64 rounded-full bg-blue-500/75" style={{ animationDelay: '1.4s' }} />
              <div className="c3-smoke c3-smoke-clear absolute left-[28%] top-[20%] h-48 w-64 rounded-full bg-violet-400/70" style={{ animationDelay: '1.8s' }} />
              {photo ? (
                <img src={photo} alt="Your photograph together" className="c3-photo-reveal relative z-10 max-h-[430px] w-full object-contain" />
              ) : (
                <div className="relative z-10 mx-5 flex max-w-sm flex-col items-center">
                  <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/[.07] shadow-[0_0_55px_rgba(205,157,255,.22)]"><Heart className="h-9 w-9 text-pink-100" /></div>
                  <p className="font-serif text-3xl text-white">Our photograph belongs here.</p>
                  <p className="mt-2 text-xs leading-6 text-white/55">Choose a real picture of you two. The smoke will frame it — it will not replace either of your faces.</p>
                  <label className="c3-button mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-semibold tracking-wide text-white">
                    <Upload className="h-4 w-4" /> ADD OUR PHOTO
                    <input type="file" accept="image/*" onChange={choosePhoto} className="sr-only" />
                  </label>
                </div>
              )}
            </div>
            {photo && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-white/55">
                <span className="max-w-[220px] truncate">{photoName}</span>
                <label className="cursor-pointer underline decoration-white/30 underline-offset-4 hover:text-white">Change photo<input type="file" accept="image/*" onChange={choosePhoto} className="sr-only" /></label>
              </div>
            )}
            <p className="mt-6 font-serif text-2xl leading-relaxed text-[#f3e2f5] sm:text-3xl">“Two different universes. One beautiful possibility.”</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button onClick={() => moveToScene(0)} className="c3-button inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[.06] px-5 py-3 text-xs text-white/80"><ArrowLeft className="h-4 w-4" /> EXPERIENCE AGAIN</button>
              <button onClick={onReturnToRoad} className="c3-button inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-6 py-3 text-xs font-semibold text-white">BACK TO OUR STARS <ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}

        {scene > 0 && scene < 4 && (
          <div className="mt-7 flex w-full max-w-5xl items-center justify-between border-t border-white/[.08] pt-4">
            <button onClick={previous} className="c3-button inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.04] px-4 py-2.5 text-xs text-white/75"><ArrowLeft className="h-3.5 w-3.5" /> BACK</button>
            <span className="text-[10px] tracking-[.2em] text-white/35">0{scene} / 04</span>
            <button onClick={next} className="c3-button inline-flex items-center gap-2 rounded-full border border-fuchsia-200/30 bg-fuchsia-300/10 px-5 py-2.5 text-xs font-semibold text-white">CONTINUE <ArrowRight className="h-3.5 w-3.5" /></button>
          </div>
        )}
      </main>
    </section>
  );
}

function Trait({ title, note, tint }: { title: string; note: string; tint: 'pink' | 'blue' }) {
  const dot = tint === 'pink' ? 'bg-pink-200 shadow-[0_0_10px_2px_rgba(244,175,220,.4)]' : 'bg-blue-200 shadow-[0_0_10px_2px_rgba(170,190,255,.4)]';
  return <div className="flex gap-3 border-b border-white/[.08] pb-3 last:border-0 last:pb-0"><span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} /><div><div className="text-sm font-medium text-white/90">{title}</div><p className="mt-1 text-xs leading-5 text-white/50">{note}</p></div></div>;
}

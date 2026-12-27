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
  { title: 'I feel things deeply', note: 'I am expressive, affectionate, and I want the people I love to know it.' },
  { title: 'I need clarity', note: 'When something hurts, I want to talk it through and feel reassured rather than sit with uncertainty.' },
  { title: 'I make the first move', note: 'I often initiate plans, conversations, and little moments together.' },
  { title: 'I value honesty and loyalty', note: 'Trust, transparency, and knowing we are on the same team matter to me.' },
  { title: 'I am learning to pause', note: 'I am working on listening first, understanding his pace, and giving space without assuming the worst.' },
];

const hisTraits = [
  { title: 'He is practical and patient', note: 'He often approaches things calmly and thinks before reacting.' },
  { title: 'He needs room to process', note: 'After difficult moments, he may need some quiet or space before talking.' },
  { title: 'He shows care through actions', note: 'His thoughtfulness often comes through in what he does, remembers, and follows through on.' },
  { title: 'He makes an effort', note: 'He has consistently followed through and tried to understand things that do not come naturally to him.' },
  { title: 'He can be wonderfully present', note: 'When you are together, conversations can stretch for hours, even if he is not always the first to text.' },
];

const connections = [
  {
    left: 'You want reassurance',
    right: 'He sometimes needs space',
    title: 'Reassurance + breathing room',
    text: 'Your connection gets stronger when you can ask for a little reassurance and he can take the time he needs without either of you feeling abandoned or pressured.',
    kind: 'growth',
  },
  {
    left: 'You are expressive',
    right: 'He is more practical',
    title: 'Words + actions',
    text: 'You often communicate love openly; he often shows it through thoughtful actions. Learning to recognise both languages helps each of you feel seen.',
    kind: 'balance',
  },
  {
    left: 'You initiate',
    right: 'He follows through',
    title: 'The spark + the follow-through',
    text: 'You often get the little plans moving, and he has shown that he can turn promises and plans into real effort.',
    kind: 'strength',
  },
  {
    left: 'You both care about the relationship',
    right: 'You both work on recurring issues',
    title: 'A shared willingness to grow',
    text: 'One of your strongest signs is not never having disagreements. It is that you have both made genuine efforts to understand each other and change repeated patterns.',
    kind: 'strength',
  },
];

const report = [
  { icon: Heart, title: 'Emotional connection', status: 'A meaningful strength', detail: 'You feel deeply connected and comfortable being yourselves together. Keep making room for each other’s different ways of expressing affection.' },
  { icon: MessageCircle, title: 'Communication', status: 'Your biggest growth area', detail: 'You seek clarity quickly; he may need time to process. Agreeing on a gentle check-in can protect both your need for reassurance and his need for space.' },
  { icon: ShieldCheck, title: 'Trust and loyalty', status: 'A strong foundation', detail: 'Transparency and trust matter deeply to you, and you describe the trust between you as very high. Keep protecting that through honesty.' },
  { icon: HandHeart, title: 'Effort and consistency', status: 'A meaningful strength', detail: 'You have described him as someone who follows through, makes an effort, and works with you when the same issue comes up again.' },
  { icon: Compass, title: 'Long-term potential', status: 'Built through choices', detail: 'Your potential is not decided by a score. It depends on whether both of you keep choosing respect, communication, patience, and mutual effort.' },
];

export function Chapter3Chaos({ onReturnToRoad, audioOn, onToggleAudio }: Chapter3ChaosProps) {
  const [scene, setScene] = useState(0);
  const [photo, setPhoto] = useState<string | null>('/images/our-universe-couple.jpg');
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

  const next = () => setScene((value) => Math.min(value + 1, 4));
  const previous = () => setScene((value) => Math.max(value - 1, 0));

  return (
    <section className="relative flex h-full w-full flex-col overflow-hidden bg-[#070511] text-white">
      <style>{`
        @keyframes c3Twinkle { 0%,100% { opacity:.25; transform:scale(.8) } 50% { opacity:1; transform:scale(1.35) } }
        @keyframes c3Float { 0%,100% { transform:translate3d(0,0,0) } 50% { transform:translate3d(0,-13px,0) } }
        @keyframes c3Orbit { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }
        @keyframes c3Merge { 0% { transform:translateX(0) scale(.92); opacity:.65 } 50% { transform:translateX(34px) scale(1.12); opacity:1 } 100% { transform:translateX(0) scale(1) } }
        @keyframes c3Smoke { 0% { transform:translate3d(-7%,8%,0) scale(.8); opacity:.15; filter:blur(26px) } 50% { opacity:.72; filter:blur(38px) } 100% { transform:translate3d(8%,-5%,0) scale(1.25); opacity:.4; filter:blur(50px) } }
        @keyframes c3Reveal { 0% { opacity:0; transform:scale(.94); filter:blur(18px) } 100% { opacity:1; transform:scale(1); filter:blur(0) } }
        @keyframes c3Rise { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
        .c3-enter { animation:c3Rise .65s cubic-bezier(.2,.75,.2,1) both }
        .c3-twinkle { animation:c3Twinkle 3.4s ease-in-out infinite }
        .c3-float { animation:c3Float 7s ease-in-out infinite }
        .c3-orbit { animation:c3Orbit 36s linear infinite }
        .c3-merge { animation:c3Merge 5s ease-in-out infinite }
        .c3-smoke { animation:c3Smoke 8s ease-in-out infinite alternate }
        .c3-reveal { animation:c3Reveal 1.5s cubic-bezier(.2,.75,.2,1) both }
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
              <div className="c3-kicker mb-3">03 / THE COMPATIBILITY REPORT</div>
              <h2 className="c3-title text-4xl sm:text-6xl">Why this can <span className="text-fuchsia-200">work.</span></h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-violet-100/65">Not a made-up percentage. A real look at the strengths you have described, and the places that deserve care.</p>
            </div>
            <div className="space-y-3">
              {report.map((item, index) => {
                const Icon = item.icon;
                return <div key={item.title} className="c3-glass flex gap-4 rounded-[22px] p-4 sm:p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-300/20 to-indigo-300/20 text-fuchsia-100"><Icon className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-serif text-xl sm:text-2xl">{item.title}</h3><span className="text-[9px] tracking-[.12em] text-fuchsia-200/75">{item.status}</span></div>
                    <p className="mt-2 text-xs leading-6 text-white/58">{item.detail}</p>
                  </div>
                </div>;
              })}
            </div>
            <div className="mt-5 rounded-[22px] border border-fuchsia-200/20 bg-fuchsia-300/[.06] px-5 py-5 text-center">
              <p className="font-serif text-2xl leading-snug text-[#f7e8f5]">“You are not compatible because you never struggle. You are building compatibility every time you choose to understand each other.”</p>
            </div>
          </div>
        )}

        {scene === 4 && (
          <div className="c3-enter flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center">
            <div className="c3-kicker mb-4">04 / THE UNIVERSE OF US</div>
            <h2 className="c3-title text-4xl sm:text-6xl">And then, there is <span className="text-fuchsia-200">us.</span></h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">The stars settle. The colours become one. And the smoke gives way to the two people at the centre of this little universe.</p>
            <div className="relative mt-7 flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-[30px] border border-white/10 bg-[#080716] sm:min-h-[340px]">
              <div className="c3-smoke absolute -left-10 top-2 h-56 w-64 rounded-full bg-fuchsia-500/65" />
              <div className="c3-smoke absolute -right-10 bottom-0 h-56 w-64 rounded-full bg-blue-500/65" style={{ animationDelay: '-3s' }} />
              <div className="c3-smoke absolute left-[28%] top-[20%] h-48 w-64 rounded-full bg-violet-400/55" style={{ animationDelay: '-5s' }} />
              {photo ? (
                <img src={photo} alt="Your chosen photograph together" className="c3-reveal relative z-10 max-h-[430px] w-full object-contain" />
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
              <button onClick={() => setScene(0)} className="c3-button inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[.06] px-5 py-3 text-xs text-white/80"><ArrowLeft className="h-4 w-4" /> EXPERIENCE AGAIN</button>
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

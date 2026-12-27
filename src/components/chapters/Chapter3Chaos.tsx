import { useState } from 'react';
import { ArrowRight, Heart, Stars, Sparkles, Orbit, ShieldCheck, MessageCircle, HandHeart, Compass } from 'lucide-react';
import { ChapterChrome } from './ChapterChrome';

interface Chapter3ChaosProps {
  onReturnToRoad: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

const hisTraits = [
  { title: 'You are logical and patient', note: 'You often approach things calmly, think them through, and bring steadiness when emotions run high.' },
  { title: 'You need time to process', note: 'Sometimes, after a difficult moment, you need a little quiet before you are ready to talk. I am learning to understand that rhythm.' },
  { title: 'You care in your own way', note: 'Your care has shown up in the way you support me, remember little things, and stay present in ways that matter.' },
  { title: 'You follow through', note: 'You keep your promises and make a genuine effort to understand the things that do not come naturally to you.' },
  { title: 'You make time when it matters', note: 'You may not always text first, but when we talk, we can lose hours in a conversation.' },
  { title: 'You have your own world too', note: 'You are more introverted and value time to yourself, while still knowing how to connect with people.' },
];

const herTraits = [
  { title: 'She feels everything deeply', note: 'She is expressive and affectionate. When something hurts, she needs comfort, reassurance, and to feel understood.' },
  { title: 'Unresolved things keep her awake', note: 'She finds it hard to sleep when something between you feels unfinished. Clarity and honest communication matter to her.' },
  { title: 'She reaches out and makes plans', note: 'She often initiates conversations and little plans because she loves creating moments together, even the simple ones.' },
  { title: 'Trust means everything to her', note: 'Transparency, loyalty, and honesty are not optional extras. She wants to feel that you are on the same team.' },
  { title: 'She is learning your rhythm too', note: 'She is learning that giving you room to process does not have to mean being left behind. She wants you both to meet in the middle.' },
  { title: 'She wants to be fully herself', note: 'She wants a bond where she can be unfiltered, feel emotionally safe, and keep growing into the person she wants to become.' },
];

const mixedTraits = [
  { side: 'YOU', title: 'Your calm meets her emotion', note: 'You can bring steadiness; she brings openness. Together, you can make room for both feelings and perspective.', tint: 'blue' },
  { side: 'HER', title: 'Her need for closeness meets your need for space', note: 'This is where understanding matters most: a little reassurance before a pause can help her feel secure while giving you room to think.', tint: 'pink' },
  { side: 'YOU', title: 'Your actions meet her attention to little things', note: 'You show care through what you do. She notices the details and turns ordinary moments into memories.', tint: 'blue' },
  { side: 'HER', title: 'Her initiative meets your follow-through', note: 'She often takes the first step, and you have shown that you can show up, keep promises, and make an effort too.', tint: 'pink' },
  { side: 'YOU', title: 'Your independence meets her loyalty', note: 'You each have your own rhythm, but trust gives the relationship room to breathe without losing its closeness.', tint: 'blue' },
  { side: 'HER', title: 'Two people willing to learn', note: 'You have both described making genuine efforts and working on recurring patterns. That is how a bond grows beyond its differences.', tint: 'pink' },
];

const report = [
  { icon: Heart, title: 'The connection between you', status: 'A real strength', detail: 'You have described feeling deeply connected and being able to be unfiltered together. The long conversations, the laughter, and the comfort of being yourselves are meaningful parts of your bond.' },
  { icon: MessageCircle, title: 'The way you communicate', status: 'The part to keep learning', detail: 'She needs clarity and comfort quickly; you often need time alone to process. A simple “I need a little time, but we will talk” can stop space from feeling like silence and stop urgency from feeling like pressure.' },
  { icon: ShieldCheck, title: 'Trust and loyalty', status: 'Your foundation', detail: 'Trust is something she values deeply, and you have described it as strong between you. Keep protecting it with transparency, honesty, and consistency from both sides.' },
  { icon: HandHeart, title: 'Effort that goes both ways', status: 'What makes this meaningful', detail: 'You follow through, make efforts to understand each other, and work on recurring patterns. A relationship is not made strong by never getting things wrong, but by caring enough to work through them.' },
  { icon: Compass, title: 'Different, but complementary', status: 'Your balance', detail: 'She is expressive and often initiates; you are more reserved, patient, and need your own space. Those differences can complement each other when neither person has to abandon their needs.' },
  { icon: Stars, title: 'What you can become', status: 'A possibility you build together', detail: 'You are not perfect because you are identical. You have something worth building because there is connection, trust, effort, and a willingness to understand each other better.' },
];

export function Chapter3Chaos({ onReturnToRoad, audioOn, onToggleAudio }: Chapter3ChaosProps) {
  const [photo, setPhoto] = useState<string>(`${import.meta.env.BASE_URL}images/memory3_pic1.jpg`);
  const [photoName, setPhotoName] = useState('memory3_pic1.jpg');

  const choosePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result);
        setPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section className="relative flex h-full w-full flex-col overflow-hidden bg-[#070511] text-white">
      <style>{`
        @keyframes c3Twinkle { 0%,100% { opacity:.2; transform:scale(.8) } 50% { opacity:1; transform:scale(1.35) } }
        @keyframes c3Float { 0%,100% { transform:translate3d(0,0,0) } 50% { transform:translate3d(0,-16px,0) } }
        @keyframes c3Orbit { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }
        @keyframes c3Reveal { 0% { opacity:0; transform:translateY(24px) scale(.98); filter:blur(12px) } 100% { opacity:1; transform:translateY(0) scale(1); filter:blur(0) } }
        @keyframes c3DriftLeft { 0% { transform:translateX(-36px) scale(.92); opacity:0 } 100% { transform:translateX(0) scale(1); opacity:1 } }
        @keyframes c3DriftRight { 0% { transform:translateX(36px) scale(.92); opacity:0 } 100% { transform:translateX(0) scale(1); opacity:1 } }
        @keyframes c3Smoke { 0%,100% { transform:translate3d(-5%,4%,0) scale(.9); opacity:.32; filter:blur(36px) } 50% { transform:translate3d(6%,-5%,0) scale(1.25); opacity:.8; filter:blur(52px) } }
        @keyframes c3Merge { 0% { transform:translateX(0) scale(.85); opacity:.5 } 50% { transform:translateX(42px) scale(1.18); opacity:1 } 100% { transform:translateX(0) scale(1); opacity:.8 } }
        @keyframes c3Photo { 0% { opacity:0; transform:scale(.92); filter:blur(24px) saturate(.6) } 100% { opacity:1; transform:scale(1); filter:blur(0) saturate(1.18) } }
        .c3-star { animation:c3Twinkle 3.4s ease-in-out infinite }
        .c3-orbit { animation:c3Orbit 42s linear infinite }
        .c3-float { animation:c3Float 7s ease-in-out infinite }
        .c3-smoke { animation:c3Smoke 9s ease-in-out infinite }
        .c3-his { opacity:0; animation:c3DriftLeft .9s cubic-bezier(.2,.75,.2,1) forwards }
        .c3-her-panel { opacity:0; animation:c3Reveal 1.1s cubic-bezier(.2,.75,.2,1) 9s forwards }
        .c3-her { opacity:0; animation:c3DriftRight .9s cubic-bezier(.2,.75,.2,1) forwards }
        .c3-mix { opacity:0; animation:c3Reveal 1s cubic-bezier(.2,.75,.2,1) forwards }
        .c3-report { opacity:0; animation:c3Reveal 1s cubic-bezier(.2,.75,.2,1) forwards }
        .c3-photo { opacity:0; animation:c3Photo 2.4s cubic-bezier(.2,.75,.2,1) 1s forwards }
        .c3-glass { background:linear-gradient(145deg,rgba(255,255,255,.105),rgba(255,255,255,.025)); border:1px solid rgba(230,210,255,.16); box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 18px 55px rgba(0,0,0,.24); backdrop-filter:blur(16px) }
        .c3-kicker { color:#d7b9f4; font-size:10px; letter-spacing:.28em; text-transform:uppercase }
        .c3-title { font-family:Georgia,serif; font-weight:500; letter-spacing:-.045em; line-height:1.03 }
        @media(prefers-reduced-motion:reduce) { .c3-star,.c3-orbit,.c3-float,.c3-smoke { animation:none!important } }
      `}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-40 -top-32 h-[440px] w-[440px] rounded-full bg-fuchsia-600/20 blur-[125px]" />
        <div className="absolute -right-40 top-[22%] h-[470px] w-[470px] rounded-full bg-indigo-500/20 blur-[130px]" />
        <div className="absolute bottom-[-250px] left-[25%] h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[130px]" />
        {Array.from({ length: 64 }, (_, i) => <span key={i} className="c3-star absolute h-[2px] w-[2px] rounded-full bg-white" style={{ left: `${(i * 43 + 7) % 100}%`, top: `${(i * 67 + 11) % 100}%`, animationDelay: `${(i % 9) * .37}s`, opacity: .25 + (i % 4) * .12 }} />)}
      </div>

      <ChapterChrome chapterId={3} onReturnToRoad={onReturnToRoad} audioOn={audioOn} onToggleAudio={onToggleAudio} tone="soft" />

      <main className="relative z-10 min-h-0 flex-1 overflow-y-auto px-4 pb-16 pt-5 sm:px-7">
        <div className="mx-auto w-full max-w-5xl">
          <header className="mb-12 pt-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fuchsia-200/20 bg-white/[.055] px-4 py-2 text-[10px] tracking-[.24em] text-fuchsia-100/85"><Orbit className="h-3.5 w-3.5" /> TWO WORLDS · ONE STORY</div>
            <h1 className="c3-title text-5xl sm:text-7xl">THE UNIVERSE<br/><span className="bg-gradient-to-r from-[#f6b8df] via-[#e4c8ff] to-[#a9bdff] bg-clip-text text-transparent">OF US.</span></h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#e5d8f1]/70">First, the world you bring. Then, the world she brings. And then, everything the two of you create together.</p>
          </header>

          <section className="relative mb-16 grid gap-7 md:grid-cols-2">
            <div className="pointer-events-none absolute left-1/2 top-10 hidden h-[90%] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-fuchsia-200/30 to-transparent md:block" />
            <div className="relative rounded-[30px] border border-indigo-200/20 bg-gradient-to-b from-indigo-500/[.15] via-[#10142b]/80 to-[#090916]/90 p-5 sm:p-7">
              <div className="mb-7 flex items-center gap-4">
                <div className="c3-float h-14 w-14 rounded-full bg-gradient-to-br from-sky-100 via-indigo-500 to-blue-950 shadow-[0_0_45px_rgba(100,130,255,.48)]" />
                <div><div className="c3-kicker text-blue-200">HIS UNIVERSE</div><h2 className="c3-title mt-1 text-4xl text-white">YOU.</h2></div>
              </div>
              <div className="space-y-5">{hisTraits.map((trait, i) => <article key={trait.title} className="c3-his border-b border-white/[.09] pb-4 last:border-0" style={{ animationDelay: `${1.1 + i * 1.35}s` }}><h3 className="text-sm font-semibold text-blue-100">{trait.title}</h3><p className="mt-2 text-xs leading-6 text-white/60">{trait.note}</p></article>)}</div>
            </div>

            <div className="c3-her-panel relative rounded-[30px] border border-fuchsia-200/20 bg-gradient-to-b from-fuchsia-500/[.15] via-[#211127]/80 to-[#100914]/90 p-5 sm:p-7">
              <div className="mb-7 flex items-center gap-4">
                <div className="c3-float h-14 w-14 rounded-full bg-gradient-to-br from-pink-100 via-fuchsia-500 to-purple-950 shadow-[0_0_45px_rgba(229,92,196,.48)]" style={{ animationDelay: '1.2s' }} />
                <div><div className="c3-kicker text-pink-200">HER UNIVERSE</div><h2 className="c3-title mt-1 text-4xl text-white">HER.</h2></div>
              </div>
              <div className="space-y-5">{herTraits.map((trait, i) => <article key={trait.title} className="c3-her border-b border-white/[.09] pb-4 last:border-0" style={{ animationDelay: `${9.8 + i * 1.35}s` }}><h3 className="text-sm font-semibold text-pink-100">{trait.title}</h3><p className="mt-2 text-xs leading-6 text-white/60">{trait.note}</p></article>)}</div>
            </div>
          </section>

          <section className="relative mb-16 overflow-hidden rounded-[34px] border border-white/10 bg-[#090817]/75 px-5 py-10 sm:px-9">
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="c3-smoke absolute -left-20 top-0 h-64 w-72 rounded-full bg-fuchsia-500/45" />
              <div className="c3-smoke absolute -right-20 bottom-0 h-64 w-72 rounded-full bg-blue-500/45" style={{ animationDelay: '2s' }} />
              <div className="c3-smoke absolute left-[34%] top-[22%] h-52 w-80 rounded-full bg-violet-400/35" style={{ animationDelay: '1s' }} />
              <div className="c3-orbit absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/15" />
            </div>
            <div className="relative z-10 mb-9 text-center">
              <div className="c3-kicker mb-3">WHEN TWO WORLDS FIND EACH OTHER</div>
              <h2 className="c3-title text-4xl sm:text-6xl">And then… <span className="text-fuchsia-200">there is us.</span></h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/60">One of you, then the other. Different little pieces, slowly finding their place in the same universe.</p>
              <div className="mx-auto mt-7 flex h-28 max-w-sm items-center justify-center">
                <div className="c3-merge h-20 w-20 rounded-full bg-gradient-to-br from-pink-200 via-fuchsia-500 to-violet-900 shadow-[0_0_65px_rgba(229,92,196,.55)]" />
                <Sparkles className="mx-2 h-7 w-7 text-white/70" />
                <div className="c3-merge h-20 w-20 rounded-full bg-gradient-to-br from-sky-100 via-indigo-500 to-blue-950 shadow-[0_0_65px_rgba(100,130,255,.55)]" style={{ animationDelay: '1.4s' }} />
              </div>
            </div>
            <div className="relative z-10 grid gap-4 sm:grid-cols-2">
              {mixedTraits.map((item, i) => <article key={item.title} className="c3-mix c3-glass rounded-[24px] p-5" style={{ animationDelay: `${19.2 + i * 1.05}s` }}>
                <div className={`mb-3 inline-flex rounded-full px-3 py-1 text-[9px] tracking-[.2em] ${item.tint === 'blue' ? 'bg-blue-300/15 text-blue-100' : 'bg-pink-300/15 text-pink-100'}`}>{item.side}</div>
                <h3 className="font-serif text-2xl text-[#f5e9ff]">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-white/60">{item.note}</p>
              </article>)}
            </div>
          </section>

          <section className="relative mb-12">
            <div className="pointer-events-none absolute inset-x-[10%] top-16 h-64 rounded-full bg-gradient-to-r from-fuchsia-600/30 via-violet-500/35 to-blue-600/30 blur-[90px]" />
            <div className="relative mx-auto mb-9 max-w-3xl text-center">
              <div className="c3-kicker mb-3">THE UNIVERSE YOU CREATE TOGETHER</div>
              <h2 className="c3-title text-4xl sm:text-6xl">Why you fit in a way<br/><span className="text-fuchsia-200">that is yours.</span></h2>
              <p className="mt-4 text-sm leading-7 text-white/60">And when all those little pieces come together, this is what they say about you two.</p>
            </div>

            <div className="relative mx-auto mb-10 max-w-3xl overflow-hidden rounded-[32px] border border-fuchsia-100/20 bg-[#090817]/70 p-2 shadow-[0_25px_100px_rgba(122,73,180,.22)]">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(233,151,255,.25),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(94,132,255,.22),transparent_55%)]" />
              <div className="pointer-events-none absolute -left-10 top-1/3 h-48 w-48 rounded-full bg-fuchsia-500/45 blur-[65px]" />
              <div className="pointer-events-none absolute -right-10 bottom-1/4 h-48 w-48 rounded-full bg-blue-500/45 blur-[65px]" />
              <img src={photo} alt="The two of you together" className="c3-photo relative z-10 max-h-[560px] w-full rounded-[26px] object-contain" />
            </div>

            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-fuchsia-200/20 bg-fuchsia-300/[.07] px-4 py-2 text-[10px] tracking-[.24em] text-fuchsia-100"><Heart className="h-3.5 w-3.5" /> YOUR COMPATIBILITY</div>
              <p className="c3-title mb-8 text-3xl leading-tight text-[#f7e8f5] sm:text-4xl">You are not perfect because you are the same.<br/><span className="text-fuchsia-200">You are beautiful because you can meet in the middle.</span></p>
              <div className="space-y-4 text-left">
                {report.map((item, i) => {
                  const Icon = item.icon;
                  return <article key={item.title} className="c3-report c3-glass rounded-[24px] p-5 sm:p-6" style={{ animationDelay: `${29 + i * .8}s` }}>
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-300/20 to-indigo-300/20 text-fuchsia-100"><Icon className="h-5 w-5" /></div>
                      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-serif text-2xl text-white">{item.title}</h3><span className="text-[9px] tracking-[.12em] text-fuchsia-200/75">{item.status}</span></div><p className="mt-2 text-xs leading-6 text-white/60">{item.detail}</p></div>
                    </div>
                  </article>;
                })}
              </div>
              <p className="mt-9 font-serif text-2xl leading-relaxed text-[#f3e2f5] sm:text-3xl">“Two different universes. One connection worth choosing, understanding, and growing into.”</p>
              <label className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[.06] px-5 py-3 text-xs text-white/70 transition hover:bg-white/10">Change photograph<input type="file" accept="image/*" onChange={choosePhoto} className="sr-only" /></label>
              <p className="mt-2 text-[10px] text-white/30">{photoName}</p>
            </div>
          </section>

          <footer className="pb-8 text-center">
            <div className="mb-4 flex items-center justify-center gap-2 text-fuchsia-100/60"><Stars className="h-4 w-4" /><span className="text-[10px] tracking-[.28em]">STILL BECOMING · STILL CHOOSING</span><Stars className="h-4 w-4" /></div>
            <button onClick={onReturnToRoad} className="inline-flex items-center gap-3 rounded-full border border-fuchsia-100/25 bg-gradient-to-r from-fuchsia-500/25 to-indigo-500/25 px-7 py-3.5 text-xs font-semibold tracking-wide text-white transition hover:scale-[1.02]">BACK TO OUR STARS <ArrowRight className="h-4 w-4" /></button>
          </footer>
        </div>
      </main>
    </section>
  );
}

import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Orbit,
  Sparkles,
  Sun,
  Moon,
  ShieldCheck,
  MessageCircle,
  Compass,
  Stars,
} from 'lucide-react';
import { ChapterChrome } from './ChapterChrome';

interface Chapter3ChaosProps {
  onReturnToRoad: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

const chapters = [
  { eyebrow: '01 / THE ORBIT', title: 'Different,\nbut in sync.', subtitle: 'We don’t have to be the same to fit together.' },
  { eyebrow: '02 / THE BALANCE', title: 'Your strengths.\nMy strengths.', subtitle: 'Some things match. Some things balance. Both matter.' },
  { eyebrow: '03 / THE SAFE PLACE', title: 'A place to\nbe ourselves.', subtitle: 'The little things that make being together feel like home.' },
  { eyebrow: '04 / THE EVERYDAY', title: 'Our kind of\nuniverse.', subtitle: 'Not just big moments. The ordinary ones, too.' },
];

export function Chapter3Chaos({ onReturnToRoad, audioOn, onToggleAudio }: Chapter3ChaosProps) {
  const [scene, setScene] = useState(0);
  const [detail, setDetail] = useState('balance');

  const next = () => setScene((value) => Math.min(value + 1, 4));
  const previous = () => setScene((value) => Math.max(value - 1, 0));

  return (
    <section className="relative flex h-full w-full flex-col overflow-hidden bg-[#070817] text-white">
      <style>{`
        @keyframes orbitA { from { transform: rotate(0deg) translateX(92px) rotate(0deg); } to { transform: rotate(360deg) translateX(92px) rotate(-360deg); } }
        @keyframes orbitB { from { transform: rotate(180deg) translateX(145px) rotate(-180deg); } to { transform: rotate(540deg) translateX(145px) rotate(-540deg); } }
        @keyframes breathe { 0%,100% { transform: scale(.96); opacity:.72 } 50% { transform: scale(1.06); opacity:1 } }
        @keyframes rise { from { opacity:0; transform:translateY(18px) scale(.985) } to { opacity:1; transform:translateY(0) scale(1) } }
        @keyframes shimmer { 0%,100% { opacity:.35 } 50% { opacity:.9 } }
        @keyframes drift { 0%,100% { transform:translate3d(0,0,0) } 50% { transform:translate3d(0,-11px,0) } }
        .c3-enter { animation: rise .65s cubic-bezier(.2,.75,.2,1) both; }
        .c3-orbit-a { animation: orbitA 17s linear infinite; }
        .c3-orbit-b { animation: orbitB 24s linear infinite; }
        .c3-breathe { animation: breathe 5s ease-in-out infinite; }
        .c3-drift { animation: drift 6s ease-in-out infinite; }
        .c3-shimmer { animation: shimmer 3.5s ease-in-out infinite; }
        .c3-glass { background:linear-gradient(145deg,rgba(255,255,255,.105),rgba(255,255,255,.025)); border:1px solid rgba(224,207,255,.15); box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 18px 55px rgba(0,0,0,.2); backdrop-filter:blur(18px); }
        .c3-kicker { color:#c8b7ed; font-size:10px; letter-spacing:.28em; text-transform:uppercase; }
        .c3-title { font-family:Georgia,serif; font-weight:500; letter-spacing:-.045em; line-height:1.02; }
        .c3-action { transition:transform .2s ease,box-shadow .2s ease,background .2s ease; }
        .c3-action:hover { transform:translateY(-2px); box-shadow:0 12px 32px rgba(174,133,255,.22); }
        .c3-action:active { transform:scale(.98); }
        @media(prefers-reduced-motion:reduce){.c3-orbit-a,.c3-orbit-b,.c3-breathe,.c3-drift,.c3-shimmer{animation:none!important}.c3-enter{animation:none!important}}
      `}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-36 -top-32 h-[420px] w-[420px] rounded-full bg-violet-700/20 blur-[115px]" />
        <div className="absolute -right-40 top-[28%] h-[430px] w-[430px] rounded-full bg-fuchsia-600/10 blur-[125px]" />
        <div className="absolute -bottom-48 left-[28%] h-[440px] w-[440px] rounded-full bg-indigo-500/15 blur-[120px]" />
        {Array.from({ length: 34 }, (_, i) => (
          <span key={i} className="absolute h-[2px] w-[2px] rounded-full bg-white/70 c3-shimmer" style={{ left: `${(i * 37 + 9) % 100}%`, top: `${(i * 61 + 7) % 100}%`, animationDelay: `${(i % 7) * .4}s`, opacity: .25 + (i % 4) * .12 }} />
        ))}
      </div>

      <ChapterChrome chapterId={3} onReturnToRoad={onReturnToRoad} audioOn={audioOn} onToggleAudio={onToggleAudio} tone="soft" />

      <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 pb-5 pt-2 sm:px-7">
        <div className="mb-4 flex w-full max-w-5xl items-center justify-between gap-3">
          <div className="c3-kicker">CHAPTER III · WHY US</div>
          <div className="flex items-center gap-1.5" aria-label={`Part ${Math.min(scene + 1, 4)} of 4`}>
            {chapters.map((item, index) => (
              <span key={item.eyebrow} className={`h-1 rounded-full transition-all duration-500 ${scene === index ? 'w-8 bg-[#e9d2a2]' : scene > index ? 'w-4 bg-violet-300/70' : 'w-4 bg-white/15'}`} />
            ))}
          </div>
        </div>

        {scene === 0 && (
          <div className="c3-enter flex w-full max-w-5xl flex-1 flex-col items-center justify-center text-center">
            <div className="relative mb-7 flex h-[250px] w-full max-w-[430px] items-center justify-center sm:h-[310px]">
              <div className="absolute h-[190px] w-[300px] rotate-[-18deg] rounded-[50%] border border-violet-200/20 sm:h-[230px] sm:w-[360px]" />
              <div className="absolute h-[145px] w-[340px] rotate-[24deg] rounded-[50%] border border-fuchsia-100/10 sm:h-[175px] sm:w-[400px]" />
              <div className="c3-breathe absolute h-36 w-36 rounded-full bg-violet-500/20 blur-3xl sm:h-48 sm:w-48" />
              <div className="absolute h-28 w-28 rounded-full sm:h-36 sm:w-36" style={{ background:'radial-gradient(circle at 30% 25%,#f5d9ff 0%,#bd80e8 34%,#603a9b 70%,#24173e 100%)', boxShadow:'0 0 65px #b77cff66,inset -18px -18px 30px #1b103d99' }} />
              <div className="absolute h-20 w-20 translate-x-24 -translate-y-8 rounded-full sm:h-24 sm:w-24 sm:translate-x-32" style={{ background:'radial-gradient(circle at 30% 25%,#fff0c9 0%,#e6b36d 38%,#a45d75 72%,#40213f 100%)', boxShadow:'0 0 55px #ffcf8b66,inset -14px -14px 24px #32182d88' }} />
              <div className="c3-orbit-a absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff0b8] shadow-[0_0_22px_7px_rgba(255,226,155,.65)]" />
              <div className="c3-orbit-b absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-100 shadow-[0_0_18px_5px_rgba(238,185,255,.65)]" />
              <Sparkles className="absolute right-[13%] top-[12%] h-5 w-5 text-[#f4dba9] c3-drift" />
              <Stars className="absolute bottom-[13%] left-[12%] h-5 w-5 text-violet-200/80 c3-drift" />
            </div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200/20 bg-white/[.055] px-4 py-2 text-[10px] tracking-[.24em] text-violet-100/80">
              <Orbit className="h-3.5 w-3.5" /> A LITTLE STUDY OF US
            </div>
            <h1 className="c3-title text-5xl sm:text-7xl">WHY <span className="bg-gradient-to-r from-[#f7dfad] via-[#e7c5ff] to-[#bca5ff] bg-clip-text text-transparent">US?</span></h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-[#d8cbea]/75 sm:text-base">Not because we're identical. Because of the way our differences, little habits and favourite moments fit together.</p>
            <button onClick={next} className="c3-action mt-8 inline-flex items-center gap-3 rounded-full border border-[#e8d4aa]/35 bg-gradient-to-r from-violet-500/30 to-fuchsia-500/25 px-7 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_0_35px_rgba(172,105,255,.15)]">
              DISCOVER OUR ORBIT <ArrowRight className="h-4 w-4" />
            </button>
            <div className="mt-5 text-[10px] tracking-[.22em] text-white/30">FOUR LITTLE WINDOWS INTO US</div>
          </div>
        )}

        {scene === 1 && (
          <div className="c3-enter w-full max-w-5xl flex-1">
            <div className="mb-6 text-center">
              <div className="c3-kicker mb-3">{chapters[0].eyebrow}</div>
              <h2 className="c3-title whitespace-pre-line text-4xl sm:text-6xl">{chapters[0].title}</h2>
              <p className="mt-3 text-sm text-violet-100/65">{chapters[0].subtitle}</p>
            </div>
            <div className="grid gap-3 md:grid-cols-[1fr_180px_1fr] md:items-stretch">
              <div className="c3-glass rounded-[26px] p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-300/15 text-2xl">🌙</div>
                  <div><div className="c3-kicker">YOUR SIDE</div><div className="font-serif text-2xl">You</div></div>
                </div>
                <div className="space-y-3">
                  <Trait label="The organised one" note="You like having things sorted." />
                  <Trait label="The date initiator" note="You say, “I wanna go on a dateee.”" />
                  <Trait label="The overthinker" note="You feel things deeply." />
                  <Trait label="The adaptable one" note="Your social energy depends on the people." />
                </div>
              </div>
              <div className="relative flex min-h-[130px] items-center justify-center">
                <div className="absolute h-28 w-28 rounded-full border border-dashed border-violet-200/30 c3-breathe" />
                <div className="absolute h-20 w-20 rounded-full bg-gradient-to-br from-violet-400/25 to-amber-300/20 blur-xl" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-[#17152d]/90 shadow-[0_0_45px_rgba(196,158,255,.2)]">
                  <Heart className="h-7 w-7 fill-[#edc9f3]/80 text-[#edc9f3]" />
                </div>
                <span className="absolute bottom-0 text-[9px] tracking-[.2em] text-[#d8c4ed]/55">SHARED ORBIT</span>
              </div>
              <div className="c3-glass rounded-[26px] p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-200/15 text-2xl">☀️</div>
                  <div><div className="c3-kicker">HIS SIDE</div><div className="font-serif text-2xl">Him</div></div>
                </div>
                <div className="space-y-3">
                  <Trait label="The patient one" note="He often brings the calm." />
                  <Trait label="The date planner" note="He takes your idea and plans the rest." />
                  <Trait label="The adventurous one" note="He brings a little more spontaneity." />
                  <Trait label="The detail rememberer" note="He remembers the tiny things." />
                </div>
              </div>
            </div>
            <div className="c3-glass mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl px-5 py-4 text-center sm:flex-row sm:gap-4">
              <span className="text-2xl">✨</span>
              <p className="text-sm text-[#f2e7ff]">You bring the idea. He plans the adventure. <span className="text-[#e9cfa0]">That’s a pretty good system.</span></p>
            </div>
          </div>
        )}

        {scene === 2 && (
          <div className="c3-enter w-full max-w-5xl flex-1">
            <div className="mb-6 text-center">
              <div className="c3-kicker mb-3">{chapters[1].eyebrow}</div>
              <h2 className="c3-title whitespace-pre-line text-4xl sm:text-6xl">{chapters[1].title}</h2>
              <p className="mt-3 text-sm text-violet-100/65">{chapters[1].subtitle}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button onClick={() => setDetail('balance')} className={`c3-glass rounded-[26px] p-5 text-left transition-all ${detail === 'balance' ? 'ring-1 ring-violet-200/60 bg-violet-300/[.09]' : 'opacity-75 hover:opacity-100'}`}>
                <div className="mb-3 flex items-center justify-between"><span className="c3-kicker">THE WAY WE BALANCE</span><Orbit className="h-5 w-5 text-violet-200" /></div>
                <div className="font-serif text-2xl">Different strengths</div>
                <div className="mt-4 flex items-center gap-2"><span className="rounded-full bg-violet-300/15 px-3 py-2 text-xs">You · organised</span><span className="text-violet-200/50">+</span><span className="rounded-full bg-amber-200/15 px-3 py-2 text-xs">Him · adventurous</span></div>
                <p className="mt-4 text-xs leading-6 text-white/55">One brings structure; the other brings spontaneity.</p>
              </button>
              <button onClick={() => setDetail('same')} className={`c3-glass rounded-[26px] p-5 text-left transition-all ${detail === 'same' ? 'ring-1 ring-amber-100/60 bg-amber-200/[.07]' : 'opacity-75 hover:opacity-100'}`}>
                <div className="mb-3 flex items-center justify-between"><span className="c3-kicker">THE THINGS WE SHARE</span><Heart className="h-5 w-5 text-rose-200" /></div>
                <div className="font-serif text-2xl">Same wavelength</div>
                <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-white/10 px-3 py-2 text-xs">Humour</span><span className="rounded-full bg-white/10 px-3 py-2 text-xs">Affection</span><span className="rounded-full bg-white/10 px-3 py-2 text-xs">Romance</span><span className="rounded-full bg-white/10 px-3 py-2 text-xs">Future goals</span></div>
                <p className="mt-4 text-xs leading-6 text-white/55">Some of your favourite things are things you both love.</p>
              </button>
            </div>
            <div className="c3-glass mt-3 min-h-[170px] rounded-[26px] p-5 sm:p-6">
              {detail === 'balance' ? (
                <div className="c3-enter grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                  <div className="text-center"><div className="text-4xl">🌙</div><div className="mt-2 font-serif text-xl">You</div><p className="mt-1 text-xs text-white/55">The one who gets things moving.</p></div>
                  <div className="flex items-center justify-center gap-3 text-[#e8d2a7]"><span className="h-px w-8 bg-current/40" /><Heart className="h-5 w-5" /><span className="h-px w-8 bg-current/40" /></div>
                  <div className="text-center"><div className="text-4xl">☀️</div><div className="mt-2 font-serif text-xl">Him</div><p className="mt-1 text-xs text-white/55">The one who helps you slow down and explore.</p></div>
                </div>
              ) : (
                <div className="c3-enter text-center">
                  <div className="mb-3 flex justify-center gap-3 text-3xl"><span>😂</span><span>💗</span><span>🌠</span></div>
                  <p className="font-serif text-2xl text-[#f4e6c9]">Both dramatic. Both romantic. Both a little ridiculous.</p>
                  <p className="mt-2 text-sm text-white/55">And somehow, you can talk for hours — or enjoy the quiet together.</p>
                </div>
              )}
            </div>
            <div className="mt-4 text-center text-[10px] tracking-[.18em] text-white/35">TAP EACH CARD TO EXPLORE YOUR CONNECTION</div>
          </div>
        )}

        {scene === 3 && (
          <div className="c3-enter w-full max-w-5xl flex-1">
            <div className="mb-6 text-center">
              <div className="c3-kicker mb-3">{chapters[2].eyebrow}</div>
              <h2 className="c3-title whitespace-pre-line text-4xl sm:text-6xl">{chapters[2].title}</h2>
              <p className="mt-3 text-sm text-violet-100/65">{chapters[2].subtitle}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="c3-glass rounded-[26px] p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-3"><ShieldCheck className="h-6 w-6 text-violet-200" /><span className="c3-kicker">WHAT I FIND WITH YOU</span></div>
                <div className="space-y-4">
                  <RevealItem icon="🫶" title="A little less worry" text="Knowing you're beside me makes the hard things feel less heavy." />
                  <RevealItem icon="✨" title="A little more confidence" text="I feel braver knowing I have you in my corner." />
                  <RevealItem icon="🏡" title="Room to be me" text="I don't have to edit my personality. I can just be myself." />
                </div>
              </div>
              <div className="c3-glass rounded-[26px] p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-3"><Heart className="h-6 w-6 text-rose-200" /><span className="c3-kicker">WHAT I HOPE YOU FIND WITH ME</span></div>
                <div className="space-y-4">
                  <RevealItem icon="🤍" title="A safe place" text="You never have to pretend you're okay when you're not." />
                  <RevealItem icon="🌙" title="Someone to lean on" text="You can be soft, silly, quiet or vulnerable with me." />
                  <RevealItem icon="🕯️" title="Care that goes both ways" text="I want to listen, understand and show up for you too." />
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-2xl border border-[#e8d3a8]/20 bg-[#e8d3a8]/[.055] px-5 py-4 text-center">
              <p className="font-serif text-xl text-[#f3dfb8] sm:text-2xl">“I don't just want you beside me. I want you to feel you can be yourself beside me, too.”</p>
            </div>
          </div>
        )}

        {scene === 4 && (
          <div className="c3-enter flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center">
            <div className="relative mb-7 flex h-44 w-full max-w-sm items-center justify-center">
              <div className="absolute h-40 w-64 rounded-[50%] border border-violet-200/20 rotate-[-18deg]" />
              <div className="absolute h-32 w-72 rounded-[50%] border border-amber-100/15 rotate-[18deg]" />
              <div className="c3-breathe absolute h-28 w-28 rounded-full bg-fuchsia-300/20 blur-2xl" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-violet-300/30 to-fuchsia-400/10 shadow-[0_0_50px_rgba(199,154,255,.24)]"><Heart className="h-9 w-9 fill-[#f2d8e8] text-[#f2d8e8]" /></div>
              <Sun className="absolute left-[12%] top-[20%] h-7 w-7 text-[#f5d9a7] c3-drift" />
              <Moon className="absolute bottom-[14%] right-[13%] h-7 w-7 text-violet-200 c3-drift" />
            </div>
            <div className="c3-kicker mb-4">{chapters[3].eyebrow}</div>
            <h2 className="c3-title text-4xl sm:text-6xl">Our kind of<br/><span className="bg-gradient-to-r from-[#f6dca8] via-[#e8c9ff] to-[#bba9ff] bg-clip-text text-transparent">universe.</span></h2>
            <div className="mt-7 grid w-full max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4">
              <Moment icon="🌃" title="Long talks" sub="and late-night stories" />
              <Moment icon="😂" title="Inside jokes" sub="that make no sense to others" />
              <Moment icon="🍟" title="Simple dates" sub="that become favourite days" />
              <Moment icon="🌍" title="Big dreams" sub="and ordinary little plans" />
            </div>
            <div className="c3-glass mt-5 max-w-2xl rounded-[24px] px-6 py-5">
              <p className="font-serif text-xl leading-relaxed text-[#f5e8d2] sm:text-2xl">Maybe “made for each other” doesn't mean being perfect.</p>
              <p className="mt-2 text-sm leading-6 text-white/65">Maybe it means finding someone you can laugh with, grow with, be completely yourself with — and keep choosing to understand.</p>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button onClick={() => setScene(0)} className="c3-action inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[.06] px-5 py-3 text-sm text-white"><ArrowLeft className="h-4 w-4" /> EXPERIENCE AGAIN</button>
              <button onClick={onReturnToRoad} className="c3-action inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_35px_rgba(147,91,220,.25)]">BACK TO OUR STARS <ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}

        {scene > 0 && scene < 4 && (
          <div className="mt-6 flex w-full max-w-5xl items-center justify-between border-t border-white/[.08] pt-4">
            <button onClick={previous} className="c3-action inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.04] px-4 py-2.5 text-xs text-white/75"><ArrowLeft className="h-3.5 w-3.5" /> BACK</button>
            <span className="text-[10px] tracking-[.2em] text-white/35">0{scene + 1} / 04</span>
            <button onClick={next} className="c3-action inline-flex items-center gap-2 rounded-full border border-violet-200/30 bg-violet-300/10 px-5 py-2.5 text-xs font-semibold text-white">CONTINUE <ArrowRight className="h-3.5 w-3.5" /></button>
          </div>
        )}
      </main>
    </section>
  );
}

function Trait({ label, note }: { label: string; note: string }) {
  return <div className="flex gap-3 border-b border-white/[.07] pb-3 last:border-0 last:pb-0"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e7cda2] shadow-[0_0_10px_2px_rgba(231,205,162,.35)]" /><div><div className="text-sm font-medium text-white/90">{label}</div><div className="mt-1 text-xs leading-5 text-white/48">{note}</div></div></div>;
}

function RevealItem({ icon, title, text }: { icon: string; title: string; text: string }) {
  return <div className="flex gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[.07] text-lg">{icon}</div><div><div className="text-sm font-semibold text-white/90">{title}</div><p className="mt-1 text-xs leading-5 text-white/55">{text}</p></div></div>;
}

function Moment({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  return <div className="c3-glass rounded-2xl px-3 py-4"><div className="text-2xl">{icon}</div><div className="mt-2 text-sm font-semibold text-white/90">{title}</div><div className="mt-1 text-[10px] leading-4 text-white/45">{sub}</div></div>;
}

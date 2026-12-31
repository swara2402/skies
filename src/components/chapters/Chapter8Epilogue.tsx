import { ArrowRight, Sparkles } from 'lucide-react';
import { ChapterChrome } from './ChapterChrome';

interface Chapter8EpilogueProps {
  onReturnToRoad: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

const memoryImages = [
  { src: 'memory8_pic1.png', caption: 'A little moment worth keeping.' },
  { src: 'memory8_pic2.png', caption: 'One of the many reasons to smile.' },
  { src: 'memory8_pic3.png', caption: 'A memory from our little universe.' },
  { src: 'memory8_pic4.png', caption: 'A year made of little moments.' },
];

/** The true final page: four saved moments, then a gentle year-end note. */
export function Chapter8Epilogue({
  onReturnToRoad,
  audioOn,
  onToggleAudio,
}: Chapter8EpilogueProps) {
  return (
    <section
      className="relative h-full w-full overflow-hidden bg-[#070a18] text-[#f3f0ff]"
      aria-label="Chapter VIII: A Few More Memories"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 4%,rgba(196,157,174,.19),transparent 38%),radial-gradient(ellipse at 12% 55%,rgba(74,113,174,.13),transparent 38%),radial-gradient(ellipse at 88% 78%,rgba(183,153,125,.10),transparent 36%),linear-gradient(180deg,#070a18 0%,#101326 54%,#080b18 100%)' }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-45"
        style={{ backgroundImage: 'radial-gradient(1px 1px at 8% 18%,#fff,transparent),radial-gradient(1.5px 1.5px at 22% 42%,#d9d1ff,transparent),radial-gradient(1px 1px at 76% 16%,#fff,transparent),radial-gradient(1px 1px at 91% 58%,#d9d1ff,transparent),radial-gradient(1px 1px at 63% 82%,#fff,transparent)' }} />

      <ChapterChrome chapterId={8} onReturnToRoad={onReturnToRoad} audioOn={audioOn} onToggleAudio={onToggleAudio} />

      <div className="relative z-10 h-full overflow-y-auto quiet-scroll px-5 pb-20 pt-[calc(5.5rem+env(safe-area-inset-top))] sm:px-10 sm:pt-24">
        <header className="mx-auto max-w-3xl text-center animate-blur-in">
          <p className="text-[10px] font-medium uppercase tracking-[.34em] text-[#dfc6c8]/80">Chapter VIII · The little things</p>
          <h1 className="font-display mt-4 text-5xl font-medium leading-[.98] tracking-[-.045em] text-[#fbf8ff] sm:text-7xl">A Few More Memories<span className="text-[#d7b8b0]">.</span></h1>
          <p className="mx-auto mt-5 max-w-xl font-display text-lg italic leading-relaxed text-[#e5dce8]/85 sm:text-2xl">
            Before the year slips away, a few more moments I wanted to leave here.
          </p>
          <div className="mx-auto mt-7 flex items-center justify-center gap-3 text-[9px] uppercase tracking-[.28em] text-[#cbb9c5]/55">
            <span className="h-px w-8 bg-[#d7b8b0]/35" />
            Little pieces of 2026
            <span className="h-px w-8 bg-[#d7b8b0]/35" />
          </div>
        </header>

        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 items-start gap-x-4 gap-y-8 sm:mt-14 sm:gap-x-9 sm:gap-y-14">
          {memoryImages.map((memory, index) => (
            <figure key={memory.src} className={`animate-rise-fade ${index % 2 === 1 ? 'mt-8 sm:mt-14' : ''}`}
              style={{ animationDelay: `${index * 150}ms` }}>
              <div className="relative overflow-hidden rounded-[3px] border border-[#ead8d0]/20 bg-[#171a2b]/70 p-2 shadow-[0_22px_58px_rgba(0,0,0,.34)] sm:p-3">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[.08] via-transparent to-[#d7b8b0]/[.06]" />
                <img src={`${import.meta.env.BASE_URL}images/${memory.src}`} alt={memory.caption}
                  loading={index < 2 ? 'eager' : 'lazy'} decoding="async"
                  className="relative z-[1] max-h-[52vh] w-full object-contain" />
              </div>
              <figcaption className="mt-3 text-center font-display text-sm italic leading-relaxed text-[#e0d4e2]/78 sm:mt-4 sm:text-base">
                {memory.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mx-auto mt-20 max-w-3xl text-center animate-rise-fade">
          <div className="mx-auto mb-7 flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#d8b9b0]/55" />
            <Sparkles className="h-4 w-4 text-[#e2c6bd]/85" aria-hidden="true" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#d8b9b0]/55" />
          </div>
          <p className="text-[9px] font-medium uppercase tracking-[.34em] text-[#d8c2c7]/65">As 2026 comes to a close</p>
          <h2 className="font-display mt-4 text-3xl italic leading-tight text-[#fbf3ee] sm:text-5xl">
            And just like that, another year becomes a memory.
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-[2] text-[#d1cede]/82 sm:text-base">
            Thank you for being a part of some of my favourite moments of 2026. I hope you carry the good parts of this year with you, and that the next one brings you new places to see, things to be proud of, plenty of laughter, and a little more peace in all the right places.
          </p>
          <p className="mx-auto mt-5 max-w-xl font-display text-xl italic leading-relaxed text-[#e8d5d0] sm:text-2xl">
            Happy New Year. May 2027 be a beautiful year for you. ♡
          </p>
          <p className="mt-7 text-[9px] uppercase tracking-[.3em] text-[#bcb4cb]/50">A little note, with warmth</p>
        </div>

        <footer className="mx-auto mt-14 max-w-2xl pb-4 text-center">
          <button type="button" onClick={onReturnToRoad}
            className="group inline-flex items-center gap-3 rounded-full border border-[#e4c9c0]/35 bg-[#d7b8b0]/[.08] px-6 py-3 text-[10px] font-medium tracking-[.18em] text-[#f5eaf0] transition-all duration-300 hover:border-[#ead6d0]/65 hover:bg-[#d7b8b0]/[.15]">
            <span>BACK TO THE ROAD</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </section>
  );
}

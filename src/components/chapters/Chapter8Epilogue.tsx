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

/** A quiet final page: a few photographs and a simple New Year wish. */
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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 5%, rgba(142,119,210,.2), transparent 42%), radial-gradient(ellipse at 12% 55%, rgba(74,113,174,.13), transparent 38%), linear-gradient(180deg,#070a18 0%,#0b1024 54%,#080b18 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(1px 1px at 8% 18%,#fff,transparent),radial-gradient(1.5px 1.5px at 22% 42%,#d9d1ff,transparent),radial-gradient(1px 1px at 76% 16%,#fff,transparent),radial-gradient(1px 1px at 91% 58%,#d9d1ff,transparent),radial-gradient(1px 1px at 63% 82%,#fff,transparent)',
        }}
      />

      <ChapterChrome
        chapterId={8}
        onReturnToRoad={onReturnToRoad}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
      />

      <div className="relative z-10 h-full overflow-y-auto quiet-scroll px-5 pb-16 pt-[calc(5.5rem+env(safe-area-inset-top))] sm:px-10 sm:pt-24">
        <header className="mx-auto max-w-3xl text-center animate-blur-in">
          <p className="text-[10px] font-medium uppercase tracking-[.3em] text-[#c7baff]/80">
            Chapter VIII · A little afterword
          </p>
          <h1 className="font-display mt-4 text-5xl font-medium leading-[.98] tracking-[-.035em] text-[#fbf8ff] sm:text-7xl">
            A Few More Memories.
          </h1>
          <p className="mx-auto mt-5 max-w-xl font-display text-lg italic leading-relaxed text-[#d8d5eb]/85 sm:text-2xl">
            Just a few little moments I wanted to keep here.
          </p>
        </header>

        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 items-start gap-x-4 gap-y-8 sm:mt-14 sm:gap-x-8 sm:gap-y-12">
          {memoryImages.map((memory, index) => (
            <figure
              key={memory.src}
              className={`animate-rise-fade ${index % 2 === 1 ? 'mt-8 sm:mt-14' : ''}`}
              style={{ animationDelay: `${index * 130}ms` }}
            >
              <img
                src={`${import.meta.env.BASE_URL}images/${memory.src}`}
                alt={memory.caption}
                loading={index < 2 ? 'eager' : 'lazy'}
                decoding="async"
                className="max-h-[52vh] w-full object-contain"
              />
              <figcaption className="mt-3 text-center font-display text-sm italic leading-relaxed text-[#d9d2ee]/75 sm:mt-4 sm:text-base">
                {memory.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <footer className="mx-auto mt-16 max-w-2xl pb-4 text-center animate-rise-fade">
          <Sparkles className="mx-auto h-5 w-5 text-[#d4c6ff]/80" aria-hidden="true" />
          <p className="font-display mt-5 text-2xl italic leading-relaxed text-[#f2edff] sm:text-3xl">
            Some moments are small, but they stay with us.
          </p>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-[1.9] text-[#c6c5dc]/80">
            That’s all this page is — a few photographs, a few smiles, and a little reminder that even ordinary days can leave lovely memories behind.
          </p>
          <p className="mt-8 font-display text-xl italic text-[#d8c8ff]">
            Wishing you a beautiful 2027. ♡
          </p>
          <button
            type="button"
            onClick={onReturnToRoad}
            className="mx-auto mt-9 inline-flex items-center gap-3 rounded-full border border-[#d8c8ff]/35 bg-[#a995e8]/10 px-6 py-3 text-xs font-medium tracking-[.12em] text-[#f5f0ff] transition-all duration-300 hover:border-[#e4d9ff]/65 hover:bg-[#a995e8]/20"
          >
            <span>BACK TO THE ROAD</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </section>
  );
}

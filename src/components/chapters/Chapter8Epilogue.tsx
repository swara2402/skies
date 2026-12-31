import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ChapterChrome } from './ChapterChrome';

interface Chapter8EpilogueProps {
  onReturnToRoad: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

const memoryImages = Array.from({ length: 8 }, (_, index) =>
  `memory8_pic${String(index).padStart(2, '0')}.jpg`,
);

/**
 * A quiet epilogue after the seven road chapters. Images are progressive:
 * the page automatically reveals each photo when its matching file is added
 * under public/images, so missing future uploads never show broken frames.
 */
export function Chapter8Epilogue({
  onReturnToRoad,
  audioOn,
  onToggleAudio,
}: Chapter8EpilogueProps) {
  const [loadedImages, setLoadedImages] = useState<string[]>([]);

  return (
    <section
      className="relative h-full w-full overflow-hidden bg-[#070a18] text-[#f3f0ff]"
      aria-label="Chapter VIII: Beyond the Last Page"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 5%, rgba(142,119,210,.24), transparent 42%), radial-gradient(ellipse at 12% 55%, rgba(74,113,174,.16), transparent 38%), radial-gradient(ellipse at 88% 70%, rgba(173,104,155,.13), transparent 40%), linear-gradient(180deg,#070a18 0%,#0b1024 54%,#080b18 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'radial-gradient(1px 1px at 8% 18%,#fff,transparent),radial-gradient(1.5px 1.5px at 22% 42%,#d9d1ff,transparent),radial-gradient(1px 1px at 76% 16%,#fff,transparent),radial-gradient(1px 1px at 91% 58%,#d9d1ff,transparent),radial-gradient(1px 1px at 63% 82%,#fff,transparent),radial-gradient(1px 1px at 38% 91%,#d9d1ff,transparent)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[18%] h-[min(70vw,42rem)] w-[min(70vw,42rem)] -translate-x-1/2 rounded-full border border-[#c6b8ff]/[.07]" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[22%] h-[min(58vw,35rem)] w-[min(58vw,35rem)] -translate-x-1/2 rounded-full border border-[#c6b8ff]/[.05]" />

      <ChapterChrome
        chapterId={8}
        onReturnToRoad={onReturnToRoad}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
      />

      <div className="relative z-10 h-full overflow-y-auto quiet-scroll px-5 pb-16 pt-[calc(5.5rem+env(safe-area-inset-top))] sm:px-10 sm:pt-24">
        <header className="mx-auto max-w-4xl text-center animate-blur-in">
          <p className="text-[10px] font-medium uppercase tracking-[.3em] text-[#c7baff]/80">
            Chapter VIII · After the last page
          </p>
          <h1 className="font-display mt-4 text-5xl font-medium leading-[.98] tracking-[-.035em] text-[#fbf8ff] sm:text-7xl">
            Beyond the Last Page.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl font-display text-lg italic leading-relaxed text-[#d8d5eb]/85 sm:text-2xl">
            The road brought us here. The memories are what make it stay.
          </p>
          <div className="mx-auto mt-7 h-px w-24 bg-gradient-to-r from-transparent via-[#d8c8ff]/65 to-transparent" />
        </header>

        <div className="mx-auto mt-10 grid max-w-5xl gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-14">
          <div className="animate-rise-fade">
            <p className="text-[9px] font-semibold uppercase tracking-[.28em] text-[#c7baff]/75">A little more to remember</p>
            <div className="mt-5 space-y-5 font-display text-xl leading-[1.55] text-[#eeeafa] sm:text-2xl">
              <p>Some stories don’t fit inside seven chapters. Some moments deserve a page of their own.</p>
              <p>So here are a few more pieces of our little universe — the ordinary days, the unexpected smiles, and the memories I never wanted to rush past.</p>
              <p className="text-[#d5c8ff]">Not every story needs a perfect ending to mean something. Sometimes, it is enough that it was real.</p>
            </div>
            <p className="mt-7 max-w-md text-xs leading-[1.9] text-[#b9bfd7]/75">
              And wherever the next road leads, I hope it brings you soft mornings, unexpected happiness, and all the little things that make you feel alive.
            </p>
          </div>

          <div className="relative min-h-[280px] sm:min-h-[390px]">
            <div aria-hidden="true" className="absolute inset-4 rounded-[2rem] bg-[#9a82d8]/10 blur-3xl" />
            {memoryImages.map((filename, index) => (
              <figure
                key={filename}
                className={`relative overflow-hidden rounded-[1.35rem] border border-white/10 bg-white/[.035] shadow-[0_24px_70px_rgba(0,0,0,.32)] transition-all duration-700 ${index === 0 ? 'mx-auto max-w-[29rem] rotate-[-1.5deg]' : 'mx-auto mt-5 max-w-[29rem]'} ${loadedImages.includes(filename) ? 'block animate-rise-fade' : 'hidden'}`}
              >
                <img
                  src={`${import.meta.env.BASE_URL}images/${filename}`}
                  alt={`A memory from our story, photograph ${index + 1}`}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  onLoad={() => setLoadedImages((current) => current.includes(filename) ? current : [...current, filename])}
                  onError={() => setLoadedImages((current) => current.filter((item) => item !== filename))}
                  className="max-h-[68vh] w-full object-contain"
                />
                {index === 0 && (
                  <figcaption className="px-4 py-3 text-center font-display text-sm italic tracking-wide text-[#e9e2ff]/80">
                    One more little piece of us.
                  </figcaption>
                )}
              </figure>
            ))}
            {loadedImages.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-[#c7baff]/20 bg-white/[.025] px-8 text-center">
                <Sparkles className="h-6 w-6 text-[#c7baff]/70" aria-hidden="true" />
                <p className="mt-4 font-display text-xl italic text-[#eeeafa]/85">A few more memories are waiting to be placed here.</p>
                <p className="mt-2 text-[10px] tracking-[.16em] text-[#aeb4d0]/55">YOUR PHOTOGRAPHS WILL APPEAR HERE</p>
              </div>
            )}
          </div>
        </div>

        <footer className="mx-auto mt-14 max-w-3xl pb-4 text-center animate-rise-fade">
          <Sparkles className="mx-auto h-5 w-5 text-[#d4c6ff]/80" aria-hidden="true" />
          <p className="font-display mt-4 text-2xl italic leading-relaxed text-[#f2edff] sm:text-3xl">
            The last page is only the end of this little book.
            <span className="block text-[#c7baff]">It doesn’t have to be the end of the wonder.</span>
          </p>
          <p className="mt-5 text-[9px] uppercase tracking-[.3em] text-[#aeb4d0]/65">Keep a little wonder with you</p>
          <button
            type="button"
            onClick={onReturnToRoad}
            className="mx-auto mt-8 inline-flex items-center gap-3 rounded-full border border-[#d8c8ff]/35 bg-gradient-to-r from-[#a995e8]/20 via-[#6c7bbd]/15 to-[#a995e8]/20 px-6 py-3 text-xs font-medium tracking-[.12em] text-[#f5f0ff] shadow-[0_10px_34px_rgba(116,96,190,.16)] transition-all duration-300 hover:border-[#e4d9ff]/65 hover:bg-[#a995e8]/25"
          >
            <span>BACK TO OUR ROAD</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </section>
  );
}

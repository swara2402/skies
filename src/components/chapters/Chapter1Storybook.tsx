import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ImagePlus } from 'lucide-react';
import { ASSETS } from '../../data/defaultStory';
import type { ChapterId, SkiesStoryData } from '../../types/story';
import { ChapterChrome } from './ChapterChrome';

interface Chapter1StorybookProps {
  data: SkiesStoryData['chapter1'];
  onReturnToRoad: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onOpenEditor: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

const GOLDEN_MOTES = [
  { left: '22%', bottom: '32%', size: 4, delay: '0s', dur: '5.2s', drift: '-14px' },
  { left: '34%', bottom: '28%', size: 3, delay: '1.1s', dur: '4.6s', drift: '18px' },
  { left: '46%', bottom: '30%', size: 5, delay: '0.4s', dur: '5.8s', drift: '-8px' },
  { left: '54%', bottom: '27%', size: 3.5, delay: '2.0s', dur: '4.9s', drift: '14px' },
  { left: '66%', bottom: '33%', size: 4.5, delay: '1.6s', dur: '5.4s', drift: '-20px' },
  { left: '76%', bottom: '29%', size: 3, delay: '2.8s', dur: '4.4s', drift: '10px' },
  { left: '29%', bottom: '38%', size: 2.5, delay: '3.2s', dur: '5.1s', drift: '22px' },
  { left: '61%', bottom: '37%', size: 3, delay: '0.8s', dur: '5.6s', drift: '-16px' },
  { left: '41%', bottom: '42%', size: 2.5, delay: '2.4s', dur: '4.8s', drift: '8px' },
  { left: '71%', bottom: '40%', size: 3.5, delay: '3.6s', dur: '5.3s', drift: '-12px' },
];

export function Chapter1Storybook({
  data,
  onReturnToRoad,
  onSelectChapter,
  onOpenEditor,
  audioOn,
  onToggleAudio,
}: Chapter1StorybookProps) {
  const [isOpen, setIsOpen] = useState(false);
  // Number of physical leaves turned past the cover (0 = viewing Leaf 0 front on right, pages.length = reached back cover)
  const [turnedCount, setTurnedCount] = useState(0);
  const [coverErr, setCoverErr] = useState(false);

  const pages = data.pages;
  const maxTurns = pages.length;

  const turnNext = () => {
    if (!isOpen) {
      setIsOpen(true);
      setTurnedCount(0);
      return;
    }
    if (turnedCount < maxTurns - 1) {
      setTurnedCount((c) => c + 1);
    }
  };

  const turnPrev = () => {
    if (!isOpen) return;
    if (turnedCount > 0) {
      setTurnedCount((c) => c - 1);
    } else {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') turnNext();
      else if (e.key === 'ArrowLeft') turnPrev();
      else if ((e.key === 'Enter' || e.key === ' ') && !isOpen) {
        e.preventDefault();
        setIsOpen(true);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Render subtle golden dust motes rising out of the floating book
  const renderGoldenMotes = () => (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {GOLDEN_MOTES.map((m, i) => (
        <span
          key={i}
          style={
            {
              position: 'absolute',
              left: m.left,
              bottom: m.bottom,
              width: m.size,
              height: m.size,
              borderRadius: '999px',
              background: 'radial-gradient(circle, #fff3c4 0%, #f2bd5c 60%, transparent 100%)',
              boxShadow: '0 0 12px rgba(248, 204, 108, 0.9)',
              '--drift-x': m.drift,
              animation: `goldenMoteFloat ${m.dur} ease-in-out ${m.delay} infinite`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );

  return (
    <section
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 48%, rgba(212, 152, 68, 0.2), rgba(20, 16, 26, 0.92) 48%, #04060e 100%)',
      }}
      aria-label="Chapter 1: Where It All Began"
    >
      {/* Distant quiet stars behind the floating tome */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(1.3px 1.3px at 12% 20%, #fff4d8, transparent), radial-gradient(1px 1px at 26% 12%, #ffffff, transparent), radial-gradient(1.4px 1.4px at 82% 18%, #ffe9ba, transparent), radial-gradient(1.1px 1.1px at 90% 42%, #ffffff, transparent), radial-gradient(1px 1px at 18% 72%, #ffe3ad, transparent), radial-gradient(1.2px 1.2px at 78% 78%, #ffffff, transparent)',
        }}
      />

      <ChapterChrome
        chapterId={1}
        onReturnToRoad={onReturnToRoad}
        onSelectChapter={onSelectChapter}
        onOpenEditor={onOpenEditor}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        tone="soft"
      />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 sm:px-8 pb-8 pt-1 overflow-y-auto quiet-scroll">
        {/* Quiet Header */}
        <div className="mb-5 sm:mb-7 text-center animate-rise-fade">
          <p className="text-xs tracking-[0.18em] text-[#e8c682]/85">Chapter I</p>
          <h1 className="font-display mt-1 text-3xl sm:text-5xl font-medium tracking-tight text-[#fff5df]">
            Where It All Began
          </h1>
        </div>

        {/* Floating Golden Book Stage */}
        <div className="relative flex w-full max-w-5xl flex-col items-center justify-center min-h-[420px] sm:min-h-[470px]">
          {/* Soft warm light pool directly beneath floating book */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 h-12 w-72 sm:w-[460px] rounded-full transition-all duration-700"
            style={{
              background: isOpen
                ? 'radial-gradient(ellipse, rgba(244, 194, 96, 0.34) 0%, transparent 72%)'
                : 'radial-gradient(ellipse, rgba(226, 174, 82, 0.28) 0%, transparent 70%)',
              filter: 'blur(12px)',
            }}
          />

          {/* Volumetric golden light rays pouring upwards out of the book */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[78%] mx-auto max-w-xl transition-opacity duration-1000"
            style={{
              background:
                'radial-gradient(ellipse at 50% 72%, rgba(255, 214, 128, 0.38) 0%, rgba(235, 168, 72, 0.14) 36%, transparent 72%)',
              opacity: isOpen ? 0.92 : 0.62,
              transformOrigin: 'center bottom',
              animation: 'goldenBeamPulse 6.5s ease-in-out infinite',
            }}
          />

          {renderGoldenMotes()}

          {!isOpen ? (
            /* CLOSED ANCIENT FLOATING BOOK */
            <div
              className="relative flex flex-col items-center"
              style={{
                perspective: '1800px',
                animation: 'levitateBook 5.8s ease-in-out infinite',
              }}
            >
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="group relative h-[335px] w-[248px] sm:h-[410px] sm:w-[300px] cursor-pointer focus-visible:rounded-xl"
                aria-label="Click to open the floating book"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Golden light bleeding out between aged page edges */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 top-3 bottom-3 w-5 rounded-r-md"
                  style={{
                    background:
                      'linear-gradient(90deg, #b89862 0%, #f5dc9f 35%, #e8c77a 75%, #ffe9ad 100%)',
                    boxShadow: '6px 0 28px rgba(248, 200, 96, 0.85), inset 0 0 6px rgba(92, 62, 24, 0.45)',
                    transform: 'rotateY(65deg)',
                    transformOrigin: 'left center',
                  }}
                />

                {/* Aged leather front cover */}
                <div className="relative h-full w-full overflow-hidden rounded-r-xl rounded-l-sm border border-[#d6b36d]/45 shadow-[0_32px_70px_rgba(0,0,0,0.82),0_0_55px_rgba(235,180,76,0.28)] transition-transform duration-500 group-hover:scale-[1.03]">
                  {!coverErr ? (
                    <img
                      src={ASSETS.storybookCover}
                      alt="Ancient celestial hardcover book"
                      referrerPolicy="no-referrer"
                      onError={() => setCoverErr(true)}
                      className="h-full w-full object-cover sepia-[0.28] contrast-[1.06] brightness-[0.82]"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-[#2b2019] via-[#1c1614] to-[#110d0c]" />
                  )}

                  {/* Warm antique brass corner brackets */}
                  <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-6 w-6 border-r-2 border-t-2 border-[#e0be78]/70" />
                  <span aria-hidden="true" className="absolute right-2.5 bottom-2.5 h-6 w-6 border-r-2 border-b-2 border-[#e0be78]/70" />
                  <span aria-hidden="true" className="absolute left-3.5 top-2.5 h-6 w-6 border-l-2 border-t-2 border-[#e0be78]/45" />
                  <span aria-hidden="true" className="absolute left-3.5 bottom-2.5 h-6 w-6 border-l-2 border-b-2 border-[#e0be78]/45" />

                  {/* Raised antique spine ridges */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#120d0a]/90 via-[#b0884c]/25 to-transparent"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#130d09]/88 via-[#1f160f]/22 to-[#140e0b]/42" />

                  {/* Embossed Gold Title */}
                  <div className="absolute inset-0 flex flex-col items-center justify-between p-7 text-center">
                    <span className="text-[10px] tracking-[0.26em] text-[#efd493]/85">Chapter I</span>
                    <div>
                      <h2
                        className="font-display text-3xl sm:text-[38px] font-medium leading-[1.08] text-[#fae7b8]"
                        style={{ textShadow: '0 2px 18px rgba(242, 186, 78, 0.5)' }}
                      >
                        Where It All Began
                      </h2>
                      <div className="mx-auto mt-4 h-px w-16 bg-gradient-to-r from-transparent via-[#e8c67c]/80 to-transparent" />
                      <p className="font-display mt-3 text-sm italic text-[#edd8aa]/80">
                        {data.coverSubtitle}
                      </p>
                    </div>
                    <span className="text-xs tracking-[0.12em] text-[#f5dba0] transition-opacity duration-300 group-hover:text-white">
                      Click to open
                    </span>
                  </div>
                </div>
              </button>
            </div>
          ) : (
            /* OPEN 3D REAL PAGE-TURNING BOOK (with stacked real hinged leaves!) */
            <div className="w-full max-w-[880px] animate-scale-in">
              <div
                className="relative mx-auto flex h-[390px] sm:h-[445px] w-full items-stretch justify-center rounded-2xl p-2 sm:p-3"
                style={{
                  perspective: '2200px',
                  animation: 'levitateBook 8.5s ease-in-out infinite',
                }}
              >
                {/* Aged dark leather backing board */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl border border-[#c9a15a]/45 bg-gradient-to-b from-[#2c211a] via-[#1c1512] to-[#120d0b] shadow-[0_42px_90px_rgba(0,0,0,0.85),0_0_80px_rgba(242,190,92,0.28)]"
                />

                {/* Golden radiant seam glow spilling upward from the open center spine */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-24 z-20"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 50%, rgba(255, 224, 148, 0.36) 0%, transparent 72%)',
                  }}
                />

                {/* Open Book Spread: Mobile shows clean single active leaf; Desktop shows true hinged 3D leaves */}
                <div className="relative z-10 hidden md:block h-full w-1/2">
                  {/* Static left foundation paper (dedication / opening flyleaf) */}
                  <div
                    onClick={turnPrev}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') turnPrev();
                    }}
                    title="Turn to previous page"
                    className="h-full w-full rounded-l-lg p-9 flex flex-col justify-between cursor-pointer select-none shadow-[inset_-24px_0_38px_rgba(62,42,18,0.28)]"
                    style={{
                      background:
                        'radial-gradient(ellipse at 80% 35%, #f3e4c3 0%, #e4cfa3 55%, #ceb180 100%)',
                      color: '#2c2015',
                    }}
                  >
                    <div>
                      <p className="text-[11px] tracking-[0.2em] text-[#6d5232]">Opening Leaf</p>
                      <div className="mt-3 h-px w-12 bg-[#8d6b3d]/55" />
                      <h2 className="font-display mt-5 text-3xl font-medium text-[#2c1e12]">
                        Where It All Began
                      </h2>
                      <p className="font-display mt-4 text-lg italic leading-[1.7] text-[#4a3520]">
                        {data.dedication}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#6f5434]">
                      <span>Turn back ←</span>
                      <span className="font-display italic">Skies</span>
                    </div>
                  </div>
                </div>

                {/* Right-hand 3D Hinged Real Page Stack (Desktop) */}
                <div
                  className="relative z-10 hidden md:block h-full w-1/2"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Base back aged endpaper */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-r-lg shadow-[inset_22px_0_36px_rgba(62,42,18,0.28)]"
                    style={{
                      background:
                        'radial-gradient(ellipse at 20% 40%, #efe0be 0%, #d9c090 62%, #c4a471 100%)',
                    }}
                  />

                  {pages.map((pg, idx) => {
                    const isTurned = idx < turnedCount;
                    const backPg = pages[idx];
                    const nextPg = pages[idx + 1];
                    const zIndex = isTurned ? idx + 1 : pages.length - idx;

                    return (
                      <div
                        key={pg.id}
                        style={{
                          transformStyle: 'preserve-3d',
                          transformOrigin: 'left center',
                          transform: isTurned ? 'rotateY(-180deg)' : 'rotateY(0deg)',
                          transition: 'transform 950ms cubic-bezier(0.645, 0.045, 0.355, 1)',
                          zIndex,
                        }}
                        className="absolute inset-0 cursor-pointer select-none"
                      >
                        {/* Front face (Right side when unturned) */}
                        <div
                          onClick={turnNext}
                          className="book-face absolute inset-0 rounded-r-lg p-9 flex flex-col justify-between border-l border-[#a88a5c]/35 shadow-[inset_20px_0_32px_rgba(62,42,18,0.22),inset_-3px_0_8px_rgba(92,66,30,0.22)]"
                          style={{
                            background:
                              'radial-gradient(ellipse at 25% 32%, #f9eed4 0%, #e8d4ac 58%, #d1b583 100%)',
                            color: '#2b1e12',
                          }}
                        >
                          <div>
                            <div className="flex items-center justify-between text-[11px] tracking-[0.18em] text-[#6d5131]">
                              <span>{pg.momentLabel}</span>
                              <span className="tabular-nums">
                                {idx + 1} / {pages.length}
                              </span>
                            </div>
                            <div className="mt-3 h-px w-12 bg-[#8d6b3d]/50" />
                            <h2 className="font-display mt-5 text-[32px] font-medium leading-tight text-[#271a0e]">
                              {pg.heading}
                            </h2>
                            <p className="mt-4 font-display text-[17px] leading-[1.64] text-[#3a2a1b] whitespace-pre-line">
                              <span className="float-left mr-2 mt-0.5 text-4xl font-medium leading-[0.82] text-[#7a5426]">
                                {pg.body.charAt(0)}
                              </span>
                              {pg.body.slice(1)}
                            </p>
                            {pg.photoDataUrl ? (
                              <figure className="mt-4 clear-both">
                                <img
                                  src={pg.photoDataUrl}
                                  alt={pg.photoCaption || pg.heading}
                                  className="h-28 w-full rounded object-cover border border-[#8d6b3d]/35 shadow-sm sepia-[0.12]"
                                />
                                {pg.photoCaption && (
                                  <figcaption className="mt-1 text-center font-display text-xs italic text-[#5e4629]">
                                    {pg.photoCaption}
                                  </figcaption>
                                )}
                              </figure>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenEditor();
                                }}
                                className="mt-4 clear-both flex w-full items-center gap-2 rounded border border-dashed border-[#8d6b3d]/45 bg-[#ecdcb8]/45 px-3 py-2 text-left text-[11px] text-[#5f472a] hover:bg-[#e5d0a3]/60 transition-colors cursor-pointer"
                              >
                                <ImagePlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>Add photo &amp; description for this page</span>
                              </button>
                            )}
                          </div>
                          <div className="flex items-center justify-between border-t border-[#a58657]/35 pt-3 text-xs text-[#6f5434]">
                            <span className="italic">{pg.footnote}</span>
                            <span>{idx < pages.length - 1 ? 'Turn page →' : 'Last page'}</span>
                          </div>
                        </div>

                        {/* Back face (Left side after turning) */}
                        <div
                          onClick={turnPrev}
                          className="book-face book-face-back absolute inset-0 rounded-l-lg p-9 flex flex-col justify-between border-r border-[#a88a5c]/35 shadow-[inset_-22px_0_34px_rgba(62,42,18,0.24)]"
                          style={{
                            background:
                              'radial-gradient(ellipse at 75% 32%, #f4e6c6 0%, #e1ca9d 60%, #c8ab79 100%)',
                            color: '#2b1e12',
                          }}
                        >
                          <div>
                            <p className="text-[11px] tracking-[0.18em] text-[#6d5131]">
                              {backPg.momentLabel} · Turned
                            </p>
                            <div className="mt-3 h-px w-10 bg-[#8d6b3d]/45" />
                            <p className="font-display mt-5 text-2xl italic text-[#3b2918]">
                              {backPg.heading}
                            </p>
                            {nextPg && (
                              <p className="mt-4 text-xs leading-relaxed text-[#6b5031]">
                                On the facing page: {nextPg.heading}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center justify-between border-t border-[#a58657]/30 pt-3 text-xs text-[#6f5434]">
                            <span>← Turn back</span>
                            <span className="tabular-nums">{idx + 1}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Mobile Single Folio Page with clean flip transition */}
                <div className="relative z-10 flex md:hidden h-full w-full">
                  {(() => {
                    const pg = pages[Math.min(turnedCount, pages.length - 1)];
                    return (
                      <article
                        key={pg.id}
                        onClick={turnNext}
                        className="animate-blur-in flex h-full w-full flex-col justify-between rounded-xl p-6 shadow-[inset_10px_0_24px_rgba(62,42,18,0.22)] cursor-pointer"
                        style={{
                          background:
                            'radial-gradient(ellipse at 30% 25%, #f9eed4 0%, #e6d1a6 60%, #ceb280 100%)',
                          color: '#2b1e12',
                        }}
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] tracking-[0.16em] text-[#6d5131]">
                            <span>{pg.momentLabel}</span>
                            <span className="tabular-nums">
                              {Math.min(turnedCount, pages.length - 1) + 1} / {pages.length}
                            </span>
                          </div>
                          <h2 className="font-display mt-4 text-3xl font-medium leading-tight text-[#271a0e]">
                            {pg.heading}
                          </h2>
                          <p className="mt-3 font-display text-[17px] leading-[1.64] text-[#3a2a1b] whitespace-pre-line">
                            {pg.body}
                          </p>
                          {pg.photoDataUrl ? (
                            <figure className="mt-3">
                              <img
                                src={pg.photoDataUrl}
                                alt={pg.photoCaption || pg.heading}
                                className="h-28 w-full rounded object-cover border border-[#8d6b3d]/35"
                              />
                              {pg.photoCaption && (
                                <figcaption className="mt-1 text-center font-display text-xs italic text-[#5e4629]">
                                  {pg.photoCaption}
                                </figcaption>
                              )}
                            </figure>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenEditor();
                              }}
                              className="mt-3 flex w-full items-center gap-2 rounded border border-dashed border-[#8d6b3d]/45 bg-[#ecdcb8]/45 px-3 py-2 text-left text-[11px] text-[#5f472a] cursor-pointer"
                            >
                              <ImagePlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Add photo &amp; description</span>
                            </button>
                          )}
                        </div>
                        <div className="flex items-center justify-between border-t border-[#a58657]/35 pt-3 text-xs text-[#6f5434]">
                          <span className="italic">{pg.footnote}</span>
                          <span>Tap to turn →</span>
                        </div>
                      </article>
                    );
                  })()}
                </div>
              </div>

              {/* Quiet Controls Beneath the Open Book */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setTurnedCount(0);
                  }}
                  className="rounded-full border border-[#e8c682]/30 px-4 py-2 text-xs font-medium text-[#f2dfb4] hover:bg-[#e8c682]/10 transition-colors cursor-pointer"
                >
                  Close Book
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={turnPrev}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-2 text-xs text-[#f2e8d4] hover:bg-white/8 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Prev
                  </button>
                  <span className="text-xs text-[#e0cda4] tabular-nums min-w-[3.2rem] text-center">
                    {Math.min(turnedCount, pages.length - 1) + 1} / {pages.length}
                  </span>
                  <button
                    type="button"
                    disabled={turnedCount >= pages.length - 1}
                    onClick={turnNext}
                    className="inline-flex items-center gap-1 rounded-full border border-[#e8c682]/45 bg-[#e8c682]/14 px-4 py-2 text-xs font-medium text-[#fff4d8] hover:bg-[#e8c682]/22 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Next Page
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

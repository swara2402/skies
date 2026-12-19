import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImagePlus, X } from 'lucide-react';
import { ASSETS } from '../../data/defaultStory';
import type { ChapterId, MemoryStar, SkiesStoryData } from '../../types/story';
import { ChapterChrome } from './ChapterChrome';

interface Chapter2MemoriesProps {
  data: SkiesStoryData['chapter2'];
  onReturnToRoad: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onOpenEditor: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

export function Chapter2Memories({
  data,
  onReturnToRoad,
  onSelectChapter,
  onOpenEditor,
  audioOn,
  onToggleAudio,
}: Chapter2MemoriesProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [bgErr, setBgErr] = useState(false);
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const stars = data.stars;
  const selectedIndex = selectedId ? stars.findIndex((s) => s.id === selectedId) : -1;
  const selectedStar: MemoryStar | null = selectedIndex >= 0 ? stars[selectedIndex] : null;
  const hoveredStar = hoveredId ? stars.find((s) => s.id === hoveredId) ?? null : null;

  // Render hundreds of natural twinkling background stars with realistic color temperatures
  useEffect(() => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = ['#ffffff', '#dbe8ff', '#fff0d8', '#e5dcff', '#c9e0ff'];
    const field = Array.from({ length: 280 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.4 + Math.random() * 1.45,
      baseAlpha: 0.25 + Math.random() * 0.65,
      speed: 0.7 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const draw = (time: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const sec = time * 0.001;

      for (let i = 0; i < field.length; i += 1) {
        const s = field[i];
        const alpha = s.baseAlpha * (0.62 + 0.38 * Math.sin(sec * s.speed + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selectedStar) return;
      if (e.key === 'Escape') setSelectedId(null);
      else if (e.key === 'ArrowRight') setSelectedId(stars[(selectedIndex + 1) % stars.length].id);
      else if (e.key === 'ArrowLeft') setSelectedId(stars[(selectedIndex - 1 + stars.length) % stars.length].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedStar, selectedIndex, stars]);

  return (
    <section
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#050311]"
      aria-label="Chapter 2: Our Memories"
    >
      {/* Real Astrophotography Milky Way Night Sky */}
      <div
        className="absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={
          selectedStar
            ? {
                transform: `scale(1.12) translate3d(${(50 - selectedStar.x) * 0.14}%, ${(50 - selectedStar.y) * 0.12}%, 0)`,
                filter: 'blur(3px) brightness(0.62)',
              }
            : { transform: 'scale(1)', filter: 'blur(0px) brightness(1)' }
        }
      >
        {!bgErr ? (
          <img
            src={ASSETS.milkyWayBg}
            alt="Real Milky Way night sky"
            referrerPolicy="no-referrer"
            onError={() => setBgErr(true)}
            className="h-full w-full object-cover opacity-90"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_52%_42%,rgba(104,76,168,0.4),#050311_74%)]" />
        )}
        <canvas
          ref={skyCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04030e]/55 via-transparent to-[#04030c]/72"
        />
      </div>

      <ChapterChrome
        chapterId={2}
        onReturnToRoad={onReturnToRoad}
        onSelectChapter={onSelectChapter}
        onOpenEditor={onOpenEditor}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        tone="soft"
      />

      {/* Quiet minimal title — never crowds the real stars */}
      <div
        className={`relative z-10 px-6 text-center transition-opacity duration-500 ${
          selectedStar ? 'opacity-20 pointer-events-none' : 'opacity-100 animate-rise-fade'
        }`}
      >
        <p className="text-xs tracking-[0.16em] text-[#d6c9ff]/75">Chapter II</p>
        <h1 className="font-display mt-1 text-3xl sm:text-5xl font-medium tracking-tight text-[#f8f5ff]">
          Our Memories
        </h1>
        <p className="mx-auto mt-1.5 max-w-md text-xs text-[#cdc4e6]/80">
          Tap any bright star glowing across the sky.
        </p>
      </div>

      {/* Eight Real Stars Placed Organically Inside the Sky (NO artificial lines or boxy labels!) */}
      <div
        className={`relative z-10 flex-1 w-full transition-opacity duration-500 ${
          selectedStar ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        {stars.map((star, idx) => {
          const isHovered = hoveredId === star.id;
          const isActive = selectedId === star.id;
          const core = star.size === 'lg' ? 8 : 6.5;

          return (
            <button
              key={star.id}
              type="button"
              onClick={() => setSelectedId(star.id)}
              onMouseEnter={() => setHoveredId(star.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === star.id ? null : prev))}
              onFocus={() => setHoveredId(star.id)}
              onBlur={() => setHoveredId((prev) => (prev === star.id ? null : prev))}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              aria-label={`Toggle memory star ${star.index}: ${star.title}`}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center p-6 cursor-pointer focus-visible:rounded-full"
            >
              {/* Soft natural star aura + fine diffraction spikes */}
              <span
                aria-hidden="true"
                className="relative flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-150"
                style={{
                  width: core * 7,
                  height: core * 7,
                  animation: `twinkleSoft ${3.2 + (idx % 4) * 0.7}s ease-in-out ${idx * 0.4}s infinite`,
                }}
              >
                <span
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${star.tint}aa 0%, ${star.tint}32 28%, transparent 66%)`,
                    opacity: isHovered || isActive ? 1 : 0.85,
                  }}
                />
                {/* Long slender realistic optical spikes */}
                <span
                  className="absolute h-px w-[115%]"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${star.tint}e0, transparent)`,
                    opacity: isHovered ? 0.95 : 0.62,
                  }}
                />
                <span
                  className="absolute w-px h-[115%]"
                  style={{
                    background: `linear-gradient(180deg, transparent, ${star.tint}e0, transparent)`,
                    opacity: isHovered ? 0.95 : 0.62,
                  }}
                />
                <span
                  className="rounded-full bg-white"
                  style={{
                    width: core,
                    height: core,
                    boxShadow: `0 0 18px 3px ${star.tint}, 0 0 38px 6px ${star.tint}55`,
                  }}
                />
              </span>
            </button>
          );
        })}

        {/* Quiet ephemeral tooltip ONLY on hover (keeps night sky pure & uncluttered!) */}
        {hoveredStar && (
          <div className="pointer-events-none fixed bottom-7 left-1/2 -translate-x-1/2 text-center animate-rise-fade">
            <p className="font-display text-2xl text-[#fffaff] drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
              {hoveredStar.title}
            </p>
            <p className="text-xs text-[#cfc0f2]/85">{hoveredStar.whenLabel}</p>
          </div>
        )}
      </div>

      {/* Side-by-Side Image + Story Reveal Box When a Star is Toggled */}
      {selectedStar && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-8 bg-[#050312]/55 animate-blur-in"
          role="dialog"
          aria-modal="true"
          aria-label={selectedStar.title}
          onClick={() => setSelectedId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-4xl grid-cols-1 md:grid-cols-12 overflow-hidden rounded-2xl border border-[#dfd2ff]/22 bg-[#0d0920]/94 shadow-[0_40px_110px_rgba(0,0,0,0.8)]"
          >
            {/* Left / Top: Memory Image */}
            <div className="relative md:col-span-7 min-h-[240px] sm:min-h-[340px] md:min-h-[420px] overflow-hidden bg-[#0a0618]">
              {selectedStar.photoDataUrl ? (
                <div className="relative h-full w-full">
                  <img
                    src={selectedStar.photoDataUrl}
                    alt={selectedStar.photoCaption || selectedStar.title}
                    className="h-full w-full object-cover"
                  />
                  {selectedStar.photoCaption && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050312]/90 via-[#050312]/55 to-transparent px-5 pb-4 pt-10">
                      <p className="font-display text-base italic text-[#f1eaff]">
                        {selectedStar.photoCaption}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(null);
                    onOpenEditor();
                  }}
                  className="flex h-full w-full flex-col items-center justify-center px-8 text-center transition-colors hover:bg-white/[0.03] cursor-pointer"
                  style={{
                    background: `radial-gradient(ellipse at 50% 45%, ${selectedStar.tint}32, rgba(11, 7, 28, 0.98) 72%)`,
                  }}
                >
                  <ImagePlus className="h-7 w-7 text-[#d7c7ff]/80" aria-hidden="true" />
                  <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#cfc3eb]/88">
                    Tap here to add a real photo &amp; description for {selectedStar.label} in the Story Editor.
                  </p>
                </button>
              )}
            </div>

            {/* Right: Quiet Story Side-Box */}
            <div className="relative md:col-span-5 flex flex-col justify-between p-6 sm:p-8 border-t md:border-t-0 md:border-l border-white/10">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close memory and return to sky"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/16 text-[#e4dcff] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pr-8">
                <p className="text-[11px] tracking-[0.16em] text-[#cbb6fc]/85">
                  {selectedStar.label} · {selectedStar.whenLabel}
                </p>
                <h2 className="font-display mt-2.5 text-3xl font-medium leading-tight text-[#faf6ff]">
                  {selectedStar.title}
                </h2>
                <div className="mt-4 h-px w-10 bg-[#c7baff]/40" />
                <p className="mt-4 text-[15px] leading-[1.82] text-[#dfd7f5]/92 whitespace-pre-line max-h-[220px] overflow-y-auto quiet-scroll">
                  {selectedStar.note}
                </p>
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="text-xs text-[#cbb8ff] hover:text-white transition-colors cursor-pointer"
                >
                  Back to sky
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId(stars[(selectedIndex - 1 + stars.length) % stars.length].id)}
                    aria-label="Previous star"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#ece5ff] hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedId(stars[(selectedIndex + 1) % stars.length].id)}
                    aria-label="Next star"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#ece5ff] hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

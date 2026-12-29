import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, X, Grid3X3 } from 'lucide-react';
import { ASSETS } from '../../data/defaultStory';
import type { ChapterId, MemoryStar, SkiesStoryData } from '../../types/story';
import { ChapterChrome } from './ChapterChrome';

interface Chapter2MemoriesProps {
  data: SkiesStoryData['chapter2'];
  onReturnToRoad: () => void;
  onOpenEditor: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

export function Chapter2Memories({
  data,
  onReturnToRoad,
  onOpenEditor,
  audioOn,
  onToggleAudio,
}: Chapter2MemoriesProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [showGallery, setShowGallery] = useState(false);
  const [bgErr, setBgErr] = useState(false);
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const stars = data.stars;
  const selectedIndex = selectedId ? stars.findIndex((s) => s.id === selectedId) : -1;
  const selectedStar: MemoryStar | null = selectedIndex >= 0 ? stars[selectedIndex] : null;
  const hoveredStar = hoveredId ? stars.find((s) => s.id === hoveredId) ?? null : null;

  const tooltipWidth = 288;
  const tooltipHeight = 280;

  const getTooltipPosition = () => {
    if (!hoveredStar) return { left: '50%', top: '50%' };
    const starX = hoveredStar.x * window.innerWidth / 100;
    const starY = hoveredStar.y * window.innerHeight / 100;

    let left = starX - tooltipWidth / 2;
    let top = starY - tooltipHeight - 20;

    left = Math.max(16, Math.min(left, window.innerWidth - tooltipWidth - 16));
    top = Math.max(16, Math.min(top, window.innerHeight - tooltipHeight - 16));

    return { left: `${left}px`, top: `${top}px` };
  };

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
    const field = Array.from({ length: 320 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.35 + Math.random() * 1.3,
      baseAlpha: 0.2 + Math.random() * 0.6,
      speed: 0.6 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const shootingStars: Array<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number }> = [];

    const draw = (time: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const sec = time * 0.001;

      if (Math.random() < 0.003 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.4,
          vx: 8 + Math.random() * 12,
          vy: 6 + Math.random() * 10,
          life: 0,
          maxLife: 40 + Math.random() * 30,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.life++;
        if (s.life > s.maxLife) {
          shootingStars.splice(i, 1);
          continue;
        }
        const alpha = 1 - s.life / s.maxLife;
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 4, s.y - s.vy * 4);
        ctx.stroke();
        s.x += s.vx;
        s.y += s.vy;
      }

      for (let i = 0; i < field.length; i += 1) {
        const s = field[i];
        const alpha = s.baseAlpha * (0.6 + 0.4 * Math.sin(sec * s.speed + s.phase));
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

  const tooltipPos = getTooltipPosition();

  return (
    <section
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#050311]"
      aria-label="Chapter 2: Our Memories"
    >
      <div
        className="absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={
          selectedStar
            ? {
                transform: `scale(1.08) translate3d(${(50 - selectedStar.x) * 0.1}%, ${(50 - selectedStar.y) * 0.08}%, 0)`,
                filter: 'blur(2px) brightness(0.55)',
              }
            : { transform: 'scale(1)', filter: 'blur(0px) brightness(1)' }
        }
      >
        {!bgErr ? (
          <img loading="lazy" decoding="async"
            src={ASSETS.milkyWayBg}
            alt="Real Milky Way night sky"
            referrerPolicy="no-referrer"
            onError={() => setBgErr(true)}
            className="h-full w-full object-cover opacity-85"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_52%_42%,rgba(104,76,168,0.35),#050311_74%)]" />
        )}
        <canvas
          ref={skyCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04030e]/50 via-transparent to-[#04030c]/70"
        />
      </div>

      <ChapterChrome
        chapterId={2}
        onReturnToRoad={onReturnToRoad}
        onOpenEditor={onOpenEditor}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        tone="soft"
      />

      <div
        className={`relative z-10 px-6 text-center transition-opacity duration-500 ${
          selectedStar || showGallery ? 'opacity-15 pointer-events-none' : 'opacity-100'
        }`}
      >
        <p className="text-xs tracking-[0.16em] text-[#d6c9ff]/70">Chapter II</p>
        <h1 className="font-display mt-1 text-3xl sm:text-5xl font-medium tracking-tight text-[#f8f5ff]">
          Our Memories
        </h1>
        <p className="mx-auto mt-1.5 max-w-md text-xs text-[#cdc4e6]/75">
          Hover over the stars to see our memories.
        </p>
      </div>

      <div
        className={`relative z-10 flex-1 w-full transition-opacity duration-500 ${
          selectedStar || showGallery ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        {stars.map((star) => {
          const isHovered = hoveredId === star.id;

          return (
            <button
              key={star.id}
              type="button"
              onClick={() => setSelectedId(star.id)}
              onMouseEnter={() => setHoveredId(star.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(star.id)}
              onBlur={() => setHoveredId(null)}
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                transform: `translate(-50%, -50%) scale(${isHovered ? 2.2 : 1})`,
                transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                zIndex: isHovered ? 50 : 10,
              }}
              aria-label={`View memory: ${star.title}`}
              className="group absolute cursor-pointer focus-visible:outline-none"
            >
              <div
                className="relative w-3 h-3 rounded-full"
                style={{
                  background: isHovered
                    ? 'radial-gradient(circle, rgba(255,230,180,1) 0%, rgba(255,200,120,0.6) 40%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(220,230,255,0.5) 40%, transparent 70%)',
                  boxShadow: isHovered
                    ? '0 0 30px rgba(255,220,150,0.8), 0 0 60px rgba(255,200,120,0.4)'
                    : '0 0 10px rgba(255,255,255,0.6)',
                }}
              />
            </button>
          );
        })}

        {hoveredStar && (
          <div
            className="fixed z-50 pointer-events-none"
            style={{
              left: tooltipPos.left,
              top: tooltipPos.top,
              width: `${tooltipWidth}px`,
            }}
          >
            <div className="bg-[#0d0920]/95 border border-[#dfd2ff]/20 rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden">
              {hoveredStar.photoDataUrl && (
                <img loading="lazy" decoding="async"
                  src={hoveredStar.photoDataUrl}
                  alt={hoveredStar.photoCaption || hoveredStar.title}
                  className="w-full h-36 bg-[#080516] object-contain"
                />
              )}
              <div className="p-3">
                <p className="text-[10px] tracking-[0.16em] text-[#cbb6fc]/80">
                  {hoveredStar.label} · {hoveredStar.whenLabel}
                </p>
                <h3 className="font-display mt-1 text-base font-medium text-[#faf6ff]">
                  {hoveredStar.title}
                </h3>
                {hoveredStar.photoCaption && (
                  <p className="mt-1.5 text-xs italic text-[#e1daf5]/90">
                    {hoveredStar.photoCaption}
                  </p>
                )}
                <p className="mt-1.5 text-xs leading-relaxed text-[#dfd7f5]/80 line-clamp-2">
                  {hoveredStar.note}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        className={`relative z-20 px-6 pb-6 transition-opacity duration-500 ${
          selectedStar || showGallery ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => setShowGallery(true)}
          className="mx-auto flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-5 py-2.5 text-xs text-[#eef4ff] hover:bg-black/40 hover:border-white/30 transition-colors duration-200 cursor-pointer"
        >
          <Grid3X3 className="h-3.5 w-3.5" />
          <span>View all memories</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>

      {showGallery && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-8 bg-[#050312]/80 animate-blur-in overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="All memories gallery"
          onClick={() => setShowGallery(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#dfd2ff]/20 bg-[#0d0920]/95 shadow-[0_40px_110px_rgba(0,0,0,0.85)] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[11px] tracking-[0.16em] text-[#cbb6fc]/80">All Memories</p>
                <h2 className="font-display mt-1 text-2xl font-medium text-[#faf6ff]">Our Memories</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGallery(false)}
                aria-label="Close gallery"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#e4dcff] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {stars.map((star) => (
                <div
                  key={star.id}
                  className="flex min-h-[190px] overflow-hidden rounded-xl border border-white/10 bg-[#0a0618]/50"
                >
                  {star.photoDataUrl && (
                    <img loading="lazy" decoding="async"
                      src={star.photoDataUrl}
                      alt={star.photoCaption || star.title}
                      className="h-auto min-h-[190px] w-[42%] shrink-0 self-stretch bg-[#080516] object-contain"
                    />
                  )}
                  <div className="min-w-0 flex-1 self-center p-3 sm:p-4">
                    <p className="text-[10px] tracking-[0.16em] text-[#cbb6fc]/80">
                      {star.label} · {star.whenLabel}
                    </p>
                    <h3 className="font-display mt-1 text-base font-medium text-[#faf6ff]">
                      {star.title}
                    </h3>
                    {star.photoCaption && (
                      <p className="mt-1.5 text-xs italic text-[#e1daf5]/90">
                        {star.photoCaption}
                      </p>
                    )}
                    <p className="mt-2 text-xs leading-relaxed text-[#dfd7f5]/85">
                      {star.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedStar && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-8 bg-[#050312]/60 animate-blur-in"
          role="dialog"
          aria-modal="true"
          aria-label={selectedStar.title}
          onClick={() => setSelectedId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-5xl grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] max-h-[88vh] overflow-hidden rounded-2xl border border-[#dfd2ff]/20 bg-[#0d0920]/95 shadow-[0_40px_110px_rgba(0,0,0,0.85)]"
          >
            <div className="relative min-h-[320px] sm:min-h-[420px] overflow-hidden bg-[#0a0618]">
              {selectedStar.photoDataUrl && (
                <div className="relative h-full w-full">
                  <img loading="lazy" decoding="async"
                    src={selectedStar.photoDataUrl}
                    alt={selectedStar.photoCaption || selectedStar.title}
                    className="absolute inset-0 h-full w-full bg-[#0a0618] object-contain"
                  />
                  {selectedStar.photoCaption && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050312]/95 via-[#050312]/60 to-transparent px-5 pb-4 pt-12">
                      <p className="font-display text-base italic text-[#f1eaff]">
                        {selectedStar.photoCaption}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="relative flex min-h-0 flex-col justify-between overflow-y-auto p-3 pt-12 sm:p-6 border-l border-white/10 quiet-scroll">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close memory and return to sky"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#e4dcff] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pr-8">
                <p className="text-[11px] tracking-[0.16em] text-[#cbb6fc]/80">
                  {selectedStar.label} · {selectedStar.whenLabel}
                </p>
                <h2 className="font-display mt-2 text-xl sm:text-3xl font-medium leading-tight text-[#faf6ff]">
                  {selectedStar.title}
                </h2>
                <div className="mt-4 h-px w-10 bg-[#c7baff]/35" />
                <p className="mt-3 text-xs sm:text-[15px] leading-[1.7] text-[#dfd7f5]/90 whitespace-pre-line overflow-y-auto quiet-scroll">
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
                    aria-label="Previous memory"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#ece5ff] hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedId(stars[(selectedIndex + 1) % stars.length].id)}
                    aria-label="Next memory"
                    className="inline-flex h-8 w-8 items-center rounded-full border border-white/15 text-[#ece5ff] hover:bg-white/10 cursor-pointer"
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
import { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, Sparkles, X } from 'lucide-react';
import { ASSETS } from '../../data/defaultStory';
import type { ChapterId, SkiesStoryData } from '../../types/story';
import { ChapterChrome } from './ChapterChrome';

interface Chapter4MoonProps {
  data: SkiesStoryData['chapter4'];
  onReturnToRoad: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onOpenEditor: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paintRealisticMoon(canvas: HTMLCanvasElement, size: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.44;
  const rand = mulberry32(19690720);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const baseGrad = ctx.createRadialGradient(
    cx - r * 0.24,
    cy - r * 0.22,
    r * 0.08,
    cx,
    cy,
    r * 1.06,
  );
  baseGrad.addColorStop(0, '#f8f9fb');
  baseGrad.addColorStop(0.45, '#dde1e9');
  baseGrad.addColorStop(0.76, '#b7bfcd');
  baseGrad.addColorStop(0.94, '#8892a4');
  baseGrad.addColorStop(1, '#5a6376');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const ang = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * r;
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist;
    const pr = 1 + rand() * 3.8;
    const bright = rand() > 0.48;
    ctx.fillStyle = bright
      ? `rgba(255,255,255,${0.025 + rand() * 0.04})`
      : `rgba(60,68,84,${0.025 + rand() * 0.045})`;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  const maria: Array<[number, number, number, number, number, number]> = [
    [-0.36, -0.22, 0.34, 0.28, -0.25, 0.42],
    [-0.14, -0.34, 0.23, 0.19, 0.12, 0.45],
    [0.14, -0.25, 0.16, 0.13, -0.1, 0.38],
    [0.32, -0.05, 0.17, 0.14, 0.25, 0.42],
    [0.44, 0.06, 0.1, 0.09, 0.0, 0.36],
    [0.52, -0.18, 0.08, 0.06, 0.35, 0.4],
    [-0.18, 0.14, 0.14, 0.11, -0.4, 0.34],
    [-0.36, 0.18, 0.11, 0.09, 0.2, 0.32],
  ];

  for (const [mx, my, rx, ry, rot, alpha] of maria) {
    ctx.save();
    ctx.translate(cx + mx * r, cy + my * r);
    ctx.rotate(rot);
    const mGrad = ctx.createRadialGradient(0, 0, r * 0.02, 0, 0, r * Math.max(rx, ry));
    mGrad.addColorStop(0, `rgba(74, 82, 98, ${alpha})`);
    mGrad.addColorStop(0.62, `rgba(88, 96, 114, ${alpha * 0.72})`);
    mGrad.addColorStop(1, 'rgba(110, 118, 134, 0)');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * r, ry * r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Tycho & Copernicus ray systems
  for (const [rxp, ryp, strength] of [
    [-0.08, 0.56, 0.92],
    [-0.28, -0.02, 0.55],
  ] as Array<[number, number, number]>) {
    const ox = cx + rxp * r;
    const oy = cy + ryp * r;
    for (let k = 0; k < 24; k++) {
      const ang = (k / 24) * Math.PI * 2 + (rand() - 0.5) * 0.14;
      const len = r * (0.28 + rand() * 0.65) * strength;
      const rg = ctx.createLinearGradient(ox, oy, ox + Math.cos(ang) * len, oy + Math.sin(ang) * len);
      rg.addColorStop(0, `rgba(255,255,255,${0.25 * strength})`);
      rg.addColorStop(0.4, `rgba(245,248,255,${0.1 * strength})`);
      rg.addColorStop(1, 'rgba(245,248,255,0)');
      ctx.strokeStyle = rg;
      ctx.lineWidth = 0.8 + rand() * 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(ang) * len, oy + Math.sin(ang) * len);
      ctx.stroke();
    }
  }

  const drawCrater = (px: number, py: number, cr: number, depth = 1) => {
    const bowl = ctx.createRadialGradient(px - cr * 0.28, py - cr * 0.28, cr * 0.08, px, py, cr);
    bowl.addColorStop(0, `rgba(54, 62, 78, ${0.32 * depth})`);
    bowl.addColorStop(0.7, `rgba(104, 112, 128, ${0.14 * depth})`);
    bowl.addColorStop(1, 'rgba(235, 240, 248, 0.04)');
    ctx.fillStyle = bowl;
    ctx.beginPath();
    ctx.arc(px, py, cr, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(252, 253, 255, ${0.28 * depth})`;
    ctx.lineWidth = Math.max(0.6, cr * 0.14);
    ctx.beginPath();
    ctx.arc(px, py, cr * 0.96, -0.3, Math.PI * 0.85);
    ctx.stroke();
  };

  drawCrater(cx - 0.08 * r, cy + 0.56 * r, r * 0.048, 1.35);
  drawCrater(cx - 0.28 * r, cy - 0.02 * r, r * 0.042, 1.25);
  drawCrater(cx - 0.52 * r, cy + 0.01 * r, r * 0.024, 1.0);
  drawCrater(cx + 0.22 * r, cy + 0.44 * r, r * 0.036, 0.95);
  for (let i = 0; i < 90; i++) {
    const ang = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * r * 0.92;
    drawCrater(
      cx + Math.cos(ang) * dist,
      cy + Math.sin(ang) * dist,
      1.6 + Math.pow(rand(), 2.2) * (r * 0.036),
      0.55 + rand() * 0.55,
    );
  }

  const term = ctx.createRadialGradient(
    cx - r * 0.34,
    cy - r * 0.16,
    r * 0.38,
    cx + r * 0.2,
    cy + r * 0.12,
    r * 1.15,
  );
  term.addColorStop(0, 'rgba(255,255,255,0.06)');
  term.addColorStop(0.58, 'rgba(20,28,48,0)');
  term.addColorStop(0.84, 'rgba(10,16,32,0.28)');
  term.addColorStop(1, 'rgba(4,7,18,0.62)');
  ctx.fillStyle = term;
  ctx.fillRect(0, 0, size, size);

  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(232, 240, 255, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function Chapter4Moon({
  data,
  onReturnToRoad,
  onSelectChapter,
  onOpenEditor,
  audioOn,
  onToggleAudio,
}: Chapter4MoonProps) {
  const moonCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [bgErr, setBgErr] = useState(false);
  const [showPortraitStory, setShowPortraitStory] = useState(false);

  useEffect(() => {
    if (moonCanvasRef.current) {
      paintRealisticMoon(moonCanvasRef.current, 520);
    }
  }, []);

  const stars = useMemo(() => {
    const rand = mulberry32(42429);
    const tints = ['#ffffff', '#dceeff', '#f5ecff', '#cfe0ff'];
    return Array.from({ length: 135 }, (_, i) => ({
      id: i,
      left: `${rand() * 100}%`,
      top: `${rand() * 88}%`,
      size: 0.9 + Math.pow(rand(), 2.2) * 2.1,
      opacity: 0.25 + rand() * 0.68,
      tint: tints[i % tints.length],
      delay: `${rand() * 5}s`,
      duration: `${2.8 + rand() * 4.2}s`,
    }));
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 18;
    const ny = (e.clientY / window.innerHeight - 0.5) * 12;
    setParallax({ x: -nx, y: -ny });
  };

  return (
    <section
      onMouseMove={handleMove}
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#030612]"
      aria-label="Chapter 4: How I See You"
    >
      {/* Real deep moonlit night sky */}
      <div
        className="pointer-events-none absolute inset-[-24px] transition-transform duration-700 ease-out"
        style={{ transform: `translate3d(${parallax.x * 0.35}px, ${parallax.y * 0.35}px, 0) scale(1.04)` }}
      >
        {!bgErr ? (
          <img
            src={ASSETS.lunarBackdrop}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBgErr(true)}
            className="h-full w-full object-cover opacity-32 mix-blend-screen"
          />
        ) : null}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 34%, rgba(88, 118, 174, 0.24), transparent 52%), radial-gradient(ellipse at 20% 24%, rgba(132, 116, 186, 0.14), transparent 46%), linear-gradient(180deg, #020510 0%, #061024 58%, #040917 100%)',
          }}
        />
      </div>

      {/* Dense twinkling starfield */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {stars.map((s) => (
          <span
            key={s.id}
            style={{
              position: 'absolute',
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              borderRadius: '9999px',
              backgroundColor: s.tint,
              opacity: s.opacity,
              animation: `twinkleSoft ${s.duration} ease-in-out ${s.delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* Subtle distant mountain silhouette horizon anchoring the real night sky */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[18vh] w-full opacity-95"
      >
        <path
          d="M0 165 L160 120 L310 148 L490 95 L680 142 L860 108 L1040 138 L1210 86 L1360 128 L1440 112 L1440 220 L0 220 Z"
          fill="#060d1c"
        />
        <path
          d="M0 185 L220 152 L440 176 L720 138 L980 168 L1260 144 L1440 166 L1440 220 L0 220 Z"
          fill="#02050d"
        />
      </svg>

      <ChapterChrome
        chapterId={4}
        onReturnToRoad={onReturnToRoad}
        onSelectChapter={onSelectChapter}
        onOpenEditor={onOpenEditor}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        tone="soft"
      />

      {/* Real Full Moon floating calmly in the night sky */}
      <div
        className={`relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-10 transition-all duration-700 ease-out ${
          showPortraitStory ? 'opacity-25 scale-95 blur-[3px] pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        <div className="text-center mb-6 animate-rise-fade">
          <p className="text-[11px] tracking-[0.2em] text-[#cbd8f4]/78 uppercase">
            Chapter IV · How I See You
          </p>
          <h1 className="font-display mt-1.5 text-3xl sm:text-5xl font-medium italic text-[#f2f6ff] drop-shadow-[0_4px_26px_rgba(190,214,255,0.28)]">
            {data.salutation}
          </h1>
        </div>

        <div className="relative flex items-center justify-center">
          {/* Outer silver lunar corona */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full"
            style={{
              width: 'min(84vw, 500px)',
              height: 'min(84vw, 500px)',
              background:
                'radial-gradient(circle, rgba(218, 232, 255, 0.28) 26%, rgba(154, 182, 232, 0.11) 50%, transparent 72%)',
              transform: `translate3d(${parallax.x * 0.6}px, ${parallax.y * 0.6}px, 0)`,
            }}
          />

          {/* Interactive Full Moon button toggling the picture & story */}
          <button
            type="button"
            onClick={() => setShowPortraitStory(true)}
            aria-label="Open photo and story of him"
            className="group relative rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dce8ff]/60 transition-transform duration-700 ease-out"
            style={{
              width: 'min(60vw, 310px)',
              height: 'min(60vw, 310px)',
              transform: `translate3d(${parallax.x * 0.72}px, ${parallax.y * 0.72}px, 0)`,
            }}
          >
            <canvas
              ref={moonCanvasRef}
              className="h-full w-full rounded-full drop-shadow-[0_0_58px_rgba(220,234,255,0.38)] transition-transform duration-500 group-hover:scale-[1.03]"
            />

            {/* Soft night cloud drifting gently across the moon */}
            <span
              aria-hidden="true"
              className="animate-cloud-drift pointer-events-none absolute inset-x-[-18%] top-[56%] h-[20%] rounded-full opacity-35 blur-2xl"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(16, 26, 48, 0.82) 45%, rgba(16, 26, 48, 0.45) 72%, transparent 100%)',
              }}
            />
          </button>
        </div>

        {/* Toggle button directly under the moon */}
        <button
          type="button"
          onClick={() => setShowPortraitStory(true)}
          className="mt-9 inline-flex items-center gap-2 rounded-full border border-[#dce8ff]/30 bg-[#071226]/72 px-6 py-2.5 text-xs font-medium tracking-[0.08em] text-[#eef4ff] shadow-[0_14px_40px_rgba(0,0,0,0.5)] transition-all hover:border-[#dce8ff]/65 hover:bg-[#0d2042]/88 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#c7d9fa]" aria-hidden="true" />
          <span>See him under the moon</span>
        </button>
      </div>

      {/* Split Photo + Story Reveal ("the person in the pic" & his story right beside it) */}
      {showPortraitStory && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#020612]/62 px-4 sm:px-8 py-6 backdrop-blur-[6px] animate-blur-in"
          onClick={() => setShowPortraitStory(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Photo and story"
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-5xl max-h-[88vh] grid-cols-1 md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] overflow-hidden rounded-3xl border border-[#dce8ff]/20 bg-[#050c1d]/92 shadow-[0_32px_96px_rgba(0,0,0,0.72),0_0_70px_rgba(186,212,255,0.12)] animate-soft-scale"
          >
            <button
              type="button"
              onClick={() => setShowPortraitStory(false)}
              aria-label="Close photo and return to the moon"
              className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/16 bg-[#060e22]/80 text-[#dce8ff] hover:bg-white/12 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Left Column: Portrait Photo */}
            <div className="relative flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_30%,rgba(148,180,236,0.18),rgba(4,9,22,0.98)_75%)] p-6 sm:p-8 border-b md:border-b-0 md:border-r border-white/10">
              {data.photoDataUrl ? (
                <figure className="w-full max-w-sm">
                  <div className="overflow-hidden rounded-2xl border border-[#dce8ff]/22 shadow-[0_18px_48px_rgba(0,0,0,0.65)]">
                    <img
                      src={data.photoDataUrl}
                      alt={data.photoCaption || 'Portrait under moonlight'}
                      className="max-h-[62vh] w-full bg-[#050c1d] object-contain"
                    />
                  </div>
                  {data.photoCaption && (
                    <figcaption className="mt-3 text-center font-display text-base italic text-[#c9d9f5]/85">
                      {data.photoCaption}
                    </figcaption>
                  )}
                </figure>
              ) : (
                <div className="flex flex-col items-center justify-center text-center w-full max-w-sm aspect-[4/5] max-h-[46vh] rounded-2xl border border-dashed border-[#dce8ff]/24 bg-[#071126]/65 px-6 py-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#dce8ff]/20 bg-white/[0.04] text-[#c7daf8] mb-4">
                    <ImagePlus className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="font-display text-xl text-[#eef4ff]">Add his photo here</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#b9cbe9]/78">
                    Upload a real photograph in the Story Editor so it appears here right beside your words.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPortraitStory(false);
                      onOpenEditor();
                    }}
                    className="mt-5 rounded-full border border-[#dce8ff]/35 bg-[#dce8ff]/10 px-4 py-2 text-xs font-medium text-[#f2f7ff] hover:bg-[#dce8ff]/20 transition-colors cursor-pointer"
                  >
                    Open Story Editor
                  </button>
                </div>
              )}
            </div>

            {/* Right Column: Story of the Person in the Pic */}
            <div className="flex flex-col justify-center overflow-y-auto quiet-scroll px-6 py-8 sm:px-10 sm:py-10">
              <p className="text-[11px] tracking-[0.2em] text-[#bdd0f0]/75 uppercase">
                Chapter IV · How I See You
              </p>
              <h2 className="font-display mt-2 text-3xl sm:text-4xl font-medium italic text-[#f5f8ff]">
                {data.salutation}
              </h2>

              <div className="mt-5 h-px w-14 bg-[#dce8ff]/28" />

              <p className="mt-6 font-display text-xl sm:text-[23px] leading-[1.52] text-[#f2f6ff]">
                {data.leadLine}
              </p>

              <div className="mt-5 space-y-4 text-sm sm:text-[15px] leading-[1.86] text-[#d2def4]/92">
                {data.paragraphs.map((p, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {p}
                  </p>
                ))}
              </div>

              {data.closing && (
                <p className="mt-7 font-display text-lg italic text-[#cddcf7]/85">
                  {data.closing}
                </p>
              )}

              <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowPortraitStory(false)}
                  className="rounded-full border border-white/16 px-4 py-1.5 text-xs text-[#d6e4fb] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Back to the moon
                </button>
                {data.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowPortraitStory(false);
                      onOpenEditor();
                    }}
                    className="text-xs text-[#b5c9eb]/78 hover:text-white transition-colors cursor-pointer"
                  >
                    Edit photo or story
                  </button>
                )}
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}

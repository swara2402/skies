import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, ImagePlus, RotateCcw, Sparkles, Star, Moon, ArrowRight } from 'lucide-react';
import type { ChapterId, SkiesStoryData } from '../../types/story';
import { ChapterChrome } from './ChapterChrome';

interface Chapter3ConstellationsProps {
  data: SkiesStoryData['chapter3'];
  onUpdateConstellationTitle: (id: string, title: string) => void;
  onReturnToRoad: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onOpenEditor: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

interface SkyCoord {
  az: number;
  el: number;
  dirLabel: string;
}

const CONSTELLATION_COORDS: SkyCoord[] = [
  { az: -62, el: 8, dirLabel: 'NW' },
  { az: 0, el: 14, dirLabel: 'N' },
  { az: 62, el: 4, dirLabel: 'NE' },
  { az: -52, el: -22, dirLabel: 'SW' },
  { az: 0, el: -26, dirLabel: 'S' },
  { az: 52, el: -24, dirLabel: 'SE' },
];

const AZ_MIN = -88;
const AZ_MAX = 88;
const EL_MIN = -28;
const EL_MAX = 28;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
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

export function Chapter3Constellations({
  data,
  onUpdateConstellationTitle,
  onReturnToRoad,
  onSelectChapter,
  onOpenEditor,
  audioOn,
  onToggleAudio,
}: Chapter3ConstellationsProps) {
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number; az: number; el: number }>({
    x: 0,
    y: 0,
    az: 0,
    el: 0,
  });

  const targetRef = useRef<{ az: number; el: number }>({
    az: 0,
    el: 0,
  });
  const smoothRef = useRef<{ az: number; el: number }>({
    az: 0,
    el: 0,
  });

  const [viewAngles, setViewAngles] = useState<{ az: number; el: number }>({
    az: 0,
    el: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [clickedOrder, setClickedOrder] = useState<Record<string, number[]>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [nameDraft, setNameDraft] = useState('');
  const [showFinalReveal, setShowFinalReveal] = useState(false);
  const [revealPhase, setRevealPhase] = useState(0);
  const [selectedConstellation, setSelectedConstellation] = useState<string | null>(null);

  const skyStars = useMemo(() => {
    const rand = mulberry32(314159);
    const tints = ['#ffffff', '#e6f2ff', '#d4f6ea', '#f4e6ff', '#ffe9cf', '#c8e6ff', '#e8d4ff'];
    return Array.from({ length: 800 }, () => ({
      az: -140 + rand() * 280,
      el: -55 + rand() * 110,
      r: 0.45 + Math.pow(rand(), 2.8) * 2.4,
      alpha: 0.2 + rand() * 0.78,
      speed: 0.4 + rand() * 1.6,
      phase: rand() * Math.PI * 2,
      tint: tints[Math.floor(rand() * tints.length)],
      depth: rand(),
    }));
  }, []);

  const nebulaClouds = useMemo(() => {
    const rand = mulberry32(42);
    return Array.from({ length: 12 }, () => ({
      az: -120 + rand() * 240,
      el: -40 + rand() * 80,
      rx: 40 + rand() * 80,
      ry: 25 + rand() * 50,
      color: ['rgba(148, 130, 238, 0.08)', 'rgba(64, 212, 174, 0.07)', 'rgba(180, 120, 220, 0.06)', 'rgba(100, 180, 255, 0.07)'][Math.floor(rand() * 4)],
      phase: rand() * Math.PI * 2,
    }));
  }, []);

  const shootingStars = useRef<Array<{ t: number; az: number; el: number; speed: number; trail: number }>>([]);

  const lockInfo = useMemo(() => {
    let bestIdx = 0;
    let bestDist = Infinity;
    data.constellations.forEach((_, idx) => {
      const c = CONSTELLATION_COORDS[idx] ?? { az: (idx - 2.5) * 45, el: 0 };
      const d = Math.hypot(viewAngles.az - c.az, (viewAngles.el - c.el) * 1.3);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    return {
      idx: bestIdx,
      dist: bestDist,
      locked: bestDist < 28,
    };
  }, [data.constellations, viewAngles]);

  const active = data.constellations[lockInfo.idx] ?? data.constellations[0];
  const activeCoord = CONSTELLATION_COORDS[lockInfo.idx] ?? CONSTELLATION_COORDS[0];
  const sequence = clickedOrder[active.id] ?? [];
  const isRevealed = Boolean(revealed[active.id]) || sequence.length >= active.stars.length;

  useEffect(() => {
    setNameDraft(active.title);
  }, [active.id, active.title]);

  const allRevealed = useMemo(() => {
    return data.constellations.every((c) => Boolean(revealed[c.id]));
  }, [data.constellations, revealed]);

  useEffect(() => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastEmit = 0;
    let lastShoot = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const t = now * 0.001;
      const ease = draggingRef.current ? 0.26 : 0.09;
      smoothRef.current.az += (targetRef.current.az - smoothRef.current.az) * ease;
      smoothRef.current.el += (targetRef.current.el - smoothRef.current.el) * ease;

      const az = smoothRef.current.az;
      const el = smoothRef.current.el;

      if (now - lastEmit > 16) {
        lastEmit = now;
        setViewAngles((prev) => {
          if (Math.abs(prev.az - az) < 0.05 && Math.abs(prev.el - el) < 0.05) return prev;
          return { az, el };
        });
      }

      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#010308');
      skyGrad.addColorStop(0.4, '#040a1a');
      skyGrad.addColorStop(0.7, '#071228');
      skyGrad.addColorStop(1, '#0a1a30');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      const degToPx = Math.min(width, height) / 52;
      const cx = width * 0.5;
      const cy = height * 0.44;

      nebulaClouds.forEach((cloud) => {
        const sx = cx + (cloud.az - az) * degToPx;
        const sy = cy - (cloud.el - el) * degToPx;
        const pulse = Math.sin(t * 0.15 + cloud.phase) * 0.3 + 0.7;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(cloud.rx, cloud.ry) * degToPx * pulse);
        g.addColorStop(0, cloud.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(sx, sy, cloud.rx * degToPx * pulse, cloud.ry * degToPx * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const auroraShiftX = -az * (width / 160);
      const auroraShiftY = el * (height / 150);
      const auroraBands = [
        { baseX: width * 0.3, baseY: height * 0.25, rx: width * 0.45, ry: height * 0.26, c: 'rgba(64, 212, 174, 0.16)' },
        { baseX: width * 0.7, baseY: height * 0.32, rx: width * 0.4, ry: height * 0.24, c: 'rgba(148, 130, 238, 0.13)' },
        { baseX: width * 0.5, baseY: height * 0.2, rx: width * 0.5, ry: height * 0.2, c: 'rgba(104, 232, 200, 0.12)' },
        { baseX: width * 0.25, baseY: height * 0.4, rx: width * 0.35, ry: height * 0.18, c: 'rgba(180, 140, 220, 0.1)' },
      ];
      auroraBands.forEach((b, i) => {
        const bx = b.baseX + auroraShiftX * (0.4 + i * 0.1) + Math.sin(t * 0.25 + i * 2.2) * 40;
        const by = b.baseY + auroraShiftY * 0.45 + Math.cos(t * 0.2 + i * 1.5) * 16;
        const g = ctx.createRadialGradient(bx, by, 10, bx, by, Math.max(b.rx, b.ry));
        g.addColorStop(0, b.c);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(b.rx, b.ry), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      const centralAz = 0;
      const centralEl = 0;
      const star1X = cx + (centralAz - az - 8) * degToPx;
      const star1Y = cy - (centralEl - el + 5) * degToPx;
      const star2X = cx + (centralAz - az + 8) * degToPx;
      const star2Y = cy - (centralEl - el - 5) * degToPx;

      const connectionGlow = allRevealed ? Math.sin(t * 0.8) * 0.3 + 0.7 : 0.3;
      if (allRevealed || selectedConstellation) {
        ctx.save();
        ctx.globalAlpha = connectionGlow * 0.6;
        ctx.strokeStyle = 'rgba(140, 240, 210, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(star1X, star1Y);
        ctx.lineTo(star2X, star2Y);
        ctx.stroke();
        ctx.restore();
      }

      const star1Pulse = Math.sin(t * 1.5) * 0.25 + 0.75;
      const star2Pulse = Math.sin(t * 1.3 + 1) * 0.25 + 0.75;

      const star1Glow = ctx.createRadialGradient(star1X, star1Y, 0, star1X, star1Y, 25 * star1Pulse);
      star1Glow.addColorStop(0, 'rgba(255, 240, 200, 0.9)');
      star1Glow.addColorStop(0.3, 'rgba(255, 220, 150, 0.4)');
      star1Glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
      ctx.fillStyle = star1Glow;
      ctx.beginPath();
      ctx.arc(star1X, star1Y, 25 * star1Pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff8e8';
      ctx.beginPath();
      ctx.arc(star1X, star1Y, 5 * star1Pulse, 0, Math.PI * 2);
      ctx.fill();

      const star2Glow = ctx.createRadialGradient(star2X, star2Y, 0, star2X, star2Y, 22 * star2Pulse);
      star2Glow.addColorStop(0, 'rgba(200, 220, 255, 0.9)');
      star2Glow.addColorStop(0.3, 'rgba(150, 180, 255, 0.4)');
      star2Glow.addColorStop(1, 'rgba(100, 150, 255, 0)');
      ctx.fillStyle = star2Glow;
      ctx.beginPath();
      ctx.arc(star2X, star2Y, 22 * star2Pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8f0ff';
      ctx.beginPath();
      ctx.arc(star2X, star2Y, 4.5 * star2Pulse, 0, Math.PI * 2);
      ctx.fill();

      const moonAz = 40;
      const moonEl = 30;
      const moonX = cx + (moonAz - az) * degToPx;
      const moonY = cy - (moonEl - el) * degToPx;
      if (moonX > -50 && moonX < width + 50 && moonY > -50 && moonY < height + 50) {
        const moonGlow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 45);
        moonGlow.addColorStop(0, 'rgba(210, 225, 245, 0.15)');
        moonGlow.addColorStop(0.5, 'rgba(180, 200, 230, 0.05)');
        moonGlow.addColorStop(1, 'rgba(150, 180, 220, 0)');
        ctx.fillStyle = moonGlow;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dce6fa';
        ctx.beginPath();
        ctx.arc(moonX, moonY, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const s of skyStars) {
        const sx = cx + (s.az - az) * degToPx;
        const sy = cy - (s.el - el) * degToPx;
        if (sx < -30 || sx > width + 30 || sy < -30 || sy > height + 30) continue;
        const tw = 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
        ctx.globalAlpha = s.alpha * tw;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (now - lastShoot > 4000 + Math.random() * 6000) {
        lastShoot = now;
        shootingStars.current.push({
          t: 0,
          az: -100 + Math.random() * 200,
          el: -30 + Math.random() * 60,
          speed: 0.8 + Math.random() * 1.2,
          trail: 0,
        });
      }

      shootingStars.current = shootingStars.current.filter((star) => {
        star.t += 0.016 * star.speed;
        if (star.t > 1) return false;
        const sx = cx + (star.az + star.t * 60 - az) * degToPx;
        const sy = cy - (star.el - star.t * 30 - el) * degToPx;
        ctx.save();
        ctx.globalAlpha = (1 - star.t) * 0.8;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx - 20, sy - 10);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return true;
      });

      const horOffset = -az * 3.5;
      const baseRidgeY = height * 0.89 + el * 2.6;
      ctx.fillStyle = '#02060e';
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = -200; x <= width + 200; x += 80) {
        const worldX = x - horOffset;
        const wave = Math.sin(worldX * 0.007) * 22 + Math.cos(worldX * 0.018) * 11;
        ctx.lineTo(x, baseRidgeY + wave);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [skyStars, nebulaClouds, allRevealed, selectedConstellation]);

  const slewTo = useCallback((idx: number) => {
    const c = CONSTELLATION_COORDS[idx] ?? { az: (idx - 2.5) * 45, el: 0 };
    targetRef.current = { az: c.az, el: c.el };
  }, []);

  const rotateBy = useCallback((dAz: number, dEl = 0) => {
    targetRef.current = {
      az: clamp(targetRef.current.az + dAz, AZ_MIN, AZ_MAX),
      el: clamp(targetRef.current.el + dEl, EL_MIN, EL_MAX),
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input, [data-star-dot="true"]')) return;
    draggingRef.current = true;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      az: targetRef.current.az,
      el: targetRef.current.el,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const sensitivity = 0.24;
    targetRef.current = {
      az: clamp(dragStartRef.current.az - dx * sensitivity, AZ_MIN, AZ_MAX),
      el: clamp(dragStartRef.current.el + dy * sensitivity, EL_MIN, EL_MAX),
    };
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    setIsDragging(false);
  };

  const projectedConstellations = useMemo(() => {
    const degToSvg = 6.4;
    return data.constellations.map((c, cIdx) => {
      const coord = CONSTELLATION_COORDS[cIdx] ?? { az: (cIdx - 2.5) * 45, el: 0 };
      const xs = c.stars.map((s) => s.x);
      const ys = c.stars.map((s) => s.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const span = Math.max(maxX - minX, maxY - minY, 1);

      const centerX = 200 + (coord.az - viewAngles.az) * degToSvg;
      const centerY = 200 - (coord.el - viewAngles.el) * degToSvg;

      const lensStars = c.stars.map((s) => ({
        ...s,
        lx: centerX + ((s.x - (minX + maxX) / 2) / span) * 200,
        ly: centerY + ((s.y - (minY + maxY) / 2) / span) * 200,
      }));

      return { id: c.id, cIdx, coord, centerX, centerY, lensStars, links: c.links };
    });
  }, [data.constellations, viewAngles]);

  const userLinks: Array<[number, number]> = [];
  for (let i = 0; i < sequence.length - 1; i += 1) {
    userLinks.push([sequence[i], sequence[i + 1]]);
  }

  const handleStarClick = (constellationId: string, starIdx: number) => {
    setClickedOrder((prev) => {
      const current = prev[constellationId] ?? [];
      if (current[current.length - 1] === starIdx) return prev;
      const next = current.includes(starIdx) ? current : [...current, starIdx];
      return { ...prev, [constellationId]: next };
    });
  };

  const handleSaveName = (val: string) => {
    setNameDraft(val);
    onUpdateConstellationTitle(active.id, val);
  };

  const compassDeg = ((Math.round(viewAngles.az) % 360) + 360) % 360;

  const triggerFinalReveal = useCallback(() => {
    setShowFinalReveal(true);
    setRevealPhase(1);
    const phaseTimer1 = setTimeout(() => setRevealPhase(2), 1500);
    const phaseTimer2 = setTimeout(() => setRevealPhase(3), 3000);
    const phaseTimer3 = setTimeout(() => setRevealPhase(4), 4500);
    return () => {
      clearTimeout(phaseTimer1);
      clearTimeout(phaseTimer2);
      clearTimeout(phaseTimer3);
    };
  }, []);

  const closeFinalReveal = useCallback(() => {
    setShowFinalReveal(false);
    setRevealPhase(0);
  }, []);

  return (
    <section
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative flex h-full w-full flex-col overflow-hidden bg-[#010308] select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-label="Chapter 3: What Makes Us Special"
    >
      <canvas ref={skyCanvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 22%, rgba(1,3,8,0.65) 55%, rgba(1,2,6,0.9) 100%)',
        }}
      />

      <ChapterChrome
        chapterId={3}
        onReturnToRoad={onReturnToRoad}
        onSelectChapter={onSelectChapter}
        onOpenEditor={onOpenEditor}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        tone="soft"
      />

      {showFinalReveal && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="max-w-lg text-center px-6 animate-blur-in">
            {revealPhase >= 1 && (
              <div className="animate-rise-fade">
                <Star className="mx-auto h-12 w-12 text-[#ffe8a8] mb-4" />
                <p className="font-display text-2xl sm:text-3xl text-white mb-4">
                  Out of all the stars in this universe
                </p>
              </div>
            )}
            {revealPhase >= 2 && (
              <p className="font-display text-xl sm:text-2xl text-[#8ef0d6] mb-4 animate-rise-fade" style={{ animationDelay: '0.3s' }}>
                somehow, we found each other.
              </p>
            )}
            {revealPhase >= 3 && (
              <p className="text-base sm:text-lg text-[#c6eae4] leading-relaxed mb-6 animate-rise-fade" style={{ animationDelay: '0.6s' }}>
                And maybe that's what makes us special. Not that we're perfect, but that we're two different people who created something that is ours.
              </p>
            )}
            {revealPhase >= 4 && (
              <button
                type="button"
                onClick={closeFinalReveal}
                className="inline-flex items-center gap-2 rounded-full border border-[#7be8cb]/50 bg-[#7be8cb]/15 px-6 py-3 text-sm text-[#eafff9] hover:bg-[#7be8cb]/25 cursor-pointer animate-rise-fade"
                style={{ animationDelay: '0.9s' }}
              >
                Continue exploring
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-4 sm:px-8 pb-6 pt-1 pointer-events-none overflow-y-auto quiet-scroll">
        <div className="text-center animate-rise-fade">
          <p className="text-[11px] tracking-[0.2em] text-[#8beed3]/85 uppercase">
            Chapter III · What Makes Us Special
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#c2dbd7]/80">
            {data.intro}
          </p>
        </div>

        <div className="my-2 flex flex-col items-center pointer-events-auto">
          <div className="relative flex items-center justify-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={() => rotateBy(-30, 0)}
              aria-label="Rotate telescope west"
              className="hidden sm:inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c7ab76]/30 bg-[#050c18]/78 text-[#e8d6b3] transition-all hover:border-[#e6cb94]/60 hover:bg-[#0e1b2d]/90 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="relative flex items-center justify-center">
              <svg
                viewBox="0 0 380 380"
                aria-hidden="true"
                className="pointer-events-none absolute h-[300px] w-[300px] sm:h-[360px] sm:w-[360px]"
                style={{
                  transform: `rotate(${-viewAngles.az * 1.1}deg)`,
                  transition: isDragging ? 'none' : 'transform 120ms linear',
                }}
              >
                <circle
                  cx="190"
                  cy="190"
                  r="182"
                  fill="none"
                  stroke="rgba(202, 174, 120, 0.28)"
                  strokeWidth="1"
                />
                {Array.from({ length: 36 }, (_, i) => {
                  const deg = i * 10;
                  const major = i % 3 === 0;
                  const rad = (deg * Math.PI) / 180;
                  const r1 = major ? 170 : 175;
                  const r2 = 182;
                  return (
                    <line
                      key={i}
                      x1={190 + Math.cos(rad) * r1}
                      y1={190 + Math.sin(rad) * r1}
                      x2={190 + Math.cos(rad) * r2}
                      y2={190 + Math.sin(rad) * r2}
                      stroke={major ? 'rgba(224, 198, 146, 0.55)' : 'rgba(202, 174, 120, 0.22)'}
                      strokeWidth={major ? 1.4 : 0.8}
                    />
                  );
                })}
              </svg>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
              >
                <span className="h-0 w-0 border-x-[5px] border-t-[7px] border-x-transparent border-t-[#e5c994]/90" />
              </div>

              <div
                className="relative h-[260px] w-[260px] sm:h-[310px] sm:w-[310px] rounded-full p-2.5 shadow-[0_32px_90px_rgba(0,0,0,0.92),0_0_64px_rgba(123,232,203,0.14)]"
                style={{
                  background:
                    'linear-gradient(145deg, #7c643f 0%, #2b241b 34%, #11151d 68%, #675234 100%)',
                }}
              >
                <div className="relative h-full w-full overflow-hidden rounded-full border border-[#8cf2d5]/26 bg-transparent shadow-[inset_0_0_46px_rgba(0,0,0,0.9)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 50%, rgba(110, 232, 198, 0.06) 0%, rgba(2, 10, 20, 0.14) 68%, rgba(0, 0, 0, 0.65) 100%)',
                    }}
                  />

                  <svg
                    viewBox="0 0 400 400"
                    className="relative z-10 h-full w-full"
                    role="group"
                    aria-label="Rotatable telescope constellation lens"
                  >
                    <defs>
                      <radialGradient id="teleStarGlow">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                        <stop offset="36%" stopColor="#8ef0d6" stopOpacity="0.72" />
                        <stop offset="100%" stopColor="#8ef0d6" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    <circle cx="200" cy="200" r="184" fill="none" stroke="rgba(195,228,225,0.14)" strokeWidth="1" />
                    <circle
                      cx="200"
                      cy="200"
                      r="128"
                      fill="none"
                      stroke={lockInfo.locked ? 'rgba(130, 240, 210, 0.25)' : 'rgba(195,228,225,0.08)'}
                      strokeDasharray="4 6"
                      strokeWidth="1"
                    />
                    <line x1="188" y1="200" x2="196" y2="200" stroke="rgba(220,240,235,0.28)" strokeWidth="1" />
                    <line x1="204" y1="200" x2="212" y2="200" stroke="rgba(220,240,235,0.28)" strokeWidth="1" />
                    <line x1="200" y1="188" x2="200" y2="196" stroke="rgba(220,240,235,0.28)" strokeWidth="1" />
                    <line x1="200" y1="204" x2="200" y2="212" stroke="rgba(220,240,235,0.28)" strokeWidth="1" />

                    {projectedConstellations.map((pc) => {
                      const isActive = pc.id === active.id;
                      const pcSeq = clickedOrder[pc.id] ?? [];
                      const pcRevealed = Boolean(revealed[pc.id]) || pcSeq.length >= pc.lensStars.length;

                      return (
                        <g key={pc.id}>
                          {pcRevealed &&
                            pc.links.map(([a, b], idx) => {
                              const sa = pc.lensStars[a];
                              const sb = pc.lensStars[b];
                              if (!sa || !sb) return null;
                              return (
                                <line
                                  key={`full-${idx}`}
                                  x1={sa.lx}
                                  y1={sa.ly}
                                  x2={sb.lx}
                                  y2={sb.ly}
                                  stroke="rgba(148, 244, 218, 0.88)"
                                  strokeWidth="1.9"
                                />
                              );
                            })}

                          {!pcRevealed &&
                            pcSeq.slice(0, -1).map((fromIdx, i) => {
                              const sa = pc.lensStars[fromIdx];
                              const sb = pc.lensStars[pcSeq[i + 1]];
                              if (!sa || !sb) return null;
                              return (
                                <line
                                  key={`user-${i}`}
                                  x1={sa.lx}
                                  y1={sa.ly}
                                  x2={sb.lx}
                                  y2={sb.ly}
                                  stroke="rgba(228, 255, 246, 0.92)"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                />
                              );
                            })}

                          {pc.lensStars.map((s, sIdx) => {
                            const connected = pcSeq.includes(sIdx) || pcRevealed;
                            return (
                              <g
                                key={sIdx}
                                data-star-dot="true"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!isActive) {
                                    slewTo(pc.cIdx);
                                  } else {
                                    handleStarClick(pc.id, sIdx);
                                  }
                                }}
                                role="button"
                                tabIndex={isActive && lockInfo.locked ? 0 : -1}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    handleStarClick(pc.id, sIdx);
                                  }
                                }}
                                aria-label={`Connect star ${sIdx + 1}`}
                                className="cursor-pointer focus:outline-none"
                              >
                                <circle cx={s.lx} cy={s.ly} r="22" fill="transparent" />
                                <circle
                                  cx={s.lx}
                                  cy={s.ly}
                                  r={connected ? 20 : isActive ? 14 : 9}
                                  fill="url(#teleStarGlow)"
                                  opacity={connected ? 0.95 : isActive ? 0.58 : 0.35}
                                />
                                <circle
                                  cx={s.lx}
                                  cy={s.ly}
                                  r={connected ? 5.6 : isActive ? 4.8 : 3.6}
                                  fill={connected ? '#ffffff' : '#c6eae4'}
                                />
                              </g>
                            );
                          })}
                        </g>
                      );
                    })}
                  </svg>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle at 28% 24%, rgba(255,255,255,0.11) 0%, transparent 44%)',
                      boxShadow: 'inset 0 0 18px rgba(108, 224, 212, 0.16)',
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => rotateBy(30, 0)}
              aria-label="Rotate telescope east"
              className="hidden sm:inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c7ab76]/30 bg-[#050c18]/78 text-[#e8d6b3] transition-all hover:border-[#e6cb94]/60 hover:bg-[#0e1b2d]/90 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c7ab76]/25 bg-[#050b16]/80 px-3 py-1 text-[11px] tabular-nums tracking-[0.08em] text-[#e5cfa4]/88">
              <Compass className="h-3 w-3" aria-hidden="true" />
              AZ {String(compassDeg).padStart(3, '0')}° · EL {viewAngles.el >= 0 ? '+' : ''}
              {Math.round(viewAngles.el)}°
            </span>

            {data.constellations.map((c, idx) => {
              const coord = CONSTELLATION_COORDS[idx] ?? { az: (idx - 2.5) * 45, el: 0 };
              const isSelected = idx === lockInfo.idx && lockInfo.locked;
              const isConstellationRevealed = Boolean(revealed[c.id]);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => slewTo(idx)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'border border-[#7be8cb]/55 bg-[#7be8cb]/18 text-[#eafff9]'
                      : isConstellationRevealed
                        ? 'border border-[#7be8cb]/35 bg-[#7be8cb]/10 text-[#c6eae4]'
                        : 'border border-white/14 bg-[#050b16]/65 text-[#bdd3d6]/85 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {coord.dirLabel} · {c.caption}
                </button>
              );
            })}

            {lockInfo.locked &&
              (!isRevealed ? (
                <button
                  type="button"
                  onClick={() => setRevealed((prev) => ({ ...prev, [active.id]: true }))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#050b16]/70 px-3 py-1 text-xs text-[#e3fff6] hover:bg-white/12 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Join all dots
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setClickedOrder((prev) => ({ ...prev, [active.id]: [] }));
                    setRevealed((prev) => ({ ...prev, [active.id]: false }));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/16 bg-[#050b16]/70 px-3 py-1 text-xs text-[#bdd3d6] hover:text-white cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Redraw
                </button>
              ))}

            {allRevealed && !showFinalReveal && (
              <button
                type="button"
                onClick={triggerFinalReveal}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ffe8a8]/40 bg-[#ffe8a8]/10 px-3 py-1 text-xs text-[#fff8e8] hover:bg-[#ffe8a8]/20 cursor-pointer whitespace-nowrap"
              >
                <Moon className="h-3 w-3" aria-hidden="true" />
                Our Universe
              </button>
            )}
          </div>
        </div>

        <div className="w-full max-w-xl text-center pointer-events-auto min-h-[120px]">
          {lockInfo.locked ? (
            <>
              <div className="mx-auto max-w-sm">
                <label className="sr-only" htmlFor={`const-name-${active.id}`}>
                  Name this constellation
                </label>
                <input
                  id={`const-name-${active.id}`}
                  value={nameDraft}
                  onChange={(e) => handleSaveName(e.target.value)}
                  placeholder="Write a name for this constellation..."
                  className="w-full border-b border-[#8ef0d6]/40 bg-transparent px-2 py-1.5 text-center font-display text-xl sm:text-2xl text-[#f3fffc] placeholder:text-[#9cb9b6]/60 focus:border-[#8ef0d6] focus:outline-none"
                />
              </div>

              <div className="mt-3">
                {isRevealed ? (
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-blur-in">
                    {active.photoDataUrl ? (
                      <figure className="shrink-0 w-28 sm:w-32 text-center">
                        <img
                          src={active.photoDataUrl}
                          alt={active.photoCaption || active.title}
                          className="h-24 w-full rounded-lg bg-[#06110f] object-contain border border-[#8ef0d6]/30 shadow-lg"
                        />
                        {active.photoCaption && (
                          <figcaption className="mt-1 text-[10px] italic text-[#bfe8e0]/85 line-clamp-2">
                            {active.photoCaption}
                          </figcaption>
                        )}
                      </figure>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenEditor}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#8ef0d6]/35 bg-[#050d1a]/65 px-3 py-1.5 text-[11px] text-[#b9e2dc]/85 hover:border-[#8ef0d6]/65 hover:text-white cursor-pointer whitespace-nowrap"
                      >
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add photo
                      </button>
                    )}
                    <p className="text-sm sm:text-[15px] leading-[1.75] text-[#d6ebe9] whitespace-pre-line drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                      {active.reflection}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[#a8c5c4]/88">
                    {activeCoord.dirLabel} locked · {sequence.length} / {active.stars.length} stars connected — tap the stars inside the lens.
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="pt-4 font-display text-lg italic text-[#bed6d8]/75">
              Keep rotating the telescope — or tap the direction buttons to aim at a constellation.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
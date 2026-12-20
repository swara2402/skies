import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Sparkles, X } from 'lucide-react';
import type { ChapterId, PromiseItem, SkiesStoryData } from '../../types/story';
import { ChapterChrome } from './ChapterChrome';

interface Chapter6PromisesProps {
  data: SkiesStoryData['chapter6'];
  reducedMotion: boolean;
  onReturnToRoad: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onOpenEditor: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
  tint: string;
}

interface FallingMeteor {
  id: number;
  promiseId: string | null;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tailLen: number;
  size: number;
  alpha: number;
  hue: string;
  caught?: boolean;
}

interface StardustBurst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
  color: string;
}

function createStarfield(count: number): BgStar[] {
  const tints = ['#ffffff', '#dceeff', '#cfe5ff', '#f3f7ff', '#e4dcff'];
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random(),
    y: Math.random() * 0.88,
    r: 0.6 + Math.pow(Math.random(), 2.2) * 1.9,
    alpha: 0.25 + Math.random() * 0.68,
    speed: 0.5 + Math.random() * 1.6,
    phase: Math.random() * Math.PI * 2,
    tint: tints[i % tints.length],
  }));
}

export function Chapter6Promises({
  data,
  reducedMotion,
  onReturnToRoad,
  onSelectChapter,
  onOpenEditor,
  audioOn,
  onToggleAudio,
}: Chapter6PromisesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const starsRef = useRef<BgStar[]>(createStarfield(160));
  const meteorsRef = useRef<FallingMeteor[]>([]);
  const burstsRef = useRef<StardustBurst[]>([]);
  const nextMeteorIdRef = useRef<number>(1);
  const nextPromiseCursorRef = useRef<number>(0);

  const [caughtIds, setCaughtIds] = useState<string[]>([]);
  const [witnessedIds, setWitnessedIds] = useState<string[]>([]);
  const [openPromise, setOpenPromise] = useState<PromiseItem | null>(null);
  const [cursorPointer, setCursorPointer] = useState(false);

  const promisesRef = useRef(data.promises);
  promisesRef.current = data.promises;

  const openPromiseRef = useRef<PromiseItem | null>(null);
  openPromiseRef.current = openPromise;

  const triggerBurst = useCallback((x: number, y: number) => {
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 45 + Math.random() * 140;
      burstsRef.current.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        r: 1.2 + Math.random() * 2.4,
        color: i % 2 === 0 ? '#ffffff' : '#a8dcff',
      });
    }
  }, []);

  const revealPromise = useCallback(
    (promise: PromiseItem, burstX?: number, burstY?: number) => {
      if (burstX !== undefined && burstY !== undefined) {
        triggerBurst(burstX, burstY);
      }
      setCaughtIds((prev) => (prev.includes(promise.id) ? prev : [...prev, promise.id]));
      setOpenPromise(promise);
    },
    [triggerBurst],
  );

  const catchNextPromise = useCallback(() => {
    const list = promisesRef.current;
    if (list.length === 0) return;

    // Prefer an active falling promise meteor on screen so clicking feels tied to the sky
    const livePromiseMeteor = meteorsRef.current.find((m) => m.promiseId && !m.caught);
    if (livePromiseMeteor && livePromiseMeteor.promiseId) {
      livePromiseMeteor.caught = true;
      const matched = list.find((p) => p.id === livePromiseMeteor.promiseId);
      if (matched) {
        revealPromise(matched, livePromiseMeteor.x, livePromiseMeteor.y);
        return;
      }
    }

    const uncaught = list.find((p) => !caughtIds.includes(p.id));
    const chosen = uncaught ?? list[nextPromiseCursorRef.current % list.length];
    nextPromiseCursorRef.current += 1;
    revealPromise(
      chosen,
      window.innerWidth * (0.35 + Math.random() * 0.3),
      window.innerHeight * (0.28 + Math.random() * 0.2),
    );
  }, [caughtIds, revealPromise]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = performance.now();
    let ambientTimer = 0.6;
    let promiseTimer = 0.2;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnMeteor = (isPromiseStar: boolean) => {
      const list = promisesRef.current;
      let promiseId: string | null = null;
      if (isPromiseStar && list.length > 0) {
        const chosen = list[nextPromiseCursorRef.current % list.length];
        nextPromiseCursorRef.current += 1;
        promiseId = chosen.id;
      }

      const startX = isPromiseStar
        ? width * (0.55 + Math.random() * 0.48)
        : width * (0.25 + Math.random() * 0.9);
      const startY = isPromiseStar
        ? -20 + Math.random() * (height * 0.28)
        : -30 + Math.random() * (height * 0.16);

      // Gentle graceful diagonal drift downward-left so promise stars are delightful to catch
      const speed = isPromiseStar ? 105 + Math.random() * 32 : 240 + Math.random() * 140;
      const angle = (Math.PI * (isPromiseStar ? 152 : 146)) / 180 + (Math.random() - 0.5) * 0.12;

      meteorsRef.current.push({
        id: nextMeteorIdRef.current++,
        promiseId,
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        tailLen: isPromiseStar ? 185 : 135,
        size: isPromiseStar ? 5.2 : 2.1,
        alpha: 0,
        hue: isPromiseStar ? '185, 226, 255' : '220, 236, 255',
      });
    };

    resize();
    window.addEventListener('resize', resize);

    // Seed two luminous promise meteors immediately so the sky feels alive right away
    if (!reducedMotion) {
      spawnMeteor(true);
      window.setTimeout(() => {
        if (meteorsRef.current.filter((m) => m.promiseId).length < 2) {
          spawnMeteor(true);
        }
      }, 900);
    }

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;

      // Deep Arctic midnight zenith sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#020611');
      skyGrad.addColorStop(0.55, '#07142e');
      skyGrad.addColorStop(1, '#0b1c3a');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Soft zenith starlight wash
      const wash = ctx.createRadialGradient(width * 0.52, height * 0.2, 20, width * 0.52, height * 0.2, width * 0.6);
      wash.addColorStop(0, 'rgba(116, 174, 240, 0.16)');
      wash.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      // Distant twinkling stars
      for (const s of starsRef.current) {
        const twinkle = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
        ctx.fillStyle = s.tint;
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion) {
        ambientTimer -= dt;
        promiseTimer -= dt;

        if (ambientTimer <= 0) {
          spawnMeteor(false);
          ambientTimer = 2.4 + Math.random() * 2.8;
        }
        const activePromiseCount = meteorsRef.current.filter((m) => m.promiseId && !m.caught).length;
        if (promiseTimer <= 0 && activePromiseCount < 3) {
          spawnMeteor(true);
          promiseTimer = 2.6 + Math.random() * 1.4;
        }

        // Update & draw falling shooting stars
        for (const m of meteorsRef.current) {
          if (m.caught) continue;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          m.alpha = Math.min(1, m.alpha + dt * 2.4);

          const mag = Math.hypot(m.vx, m.vy) || 1;
          const dx = m.vx / mag;
          const dy = m.vy / mag;
          const tx = m.x - dx * m.tailLen;
          const ty = m.y - dy * m.tailLen;

          const trail = ctx.createLinearGradient(m.x, m.y, tx, ty);
          trail.addColorStop(0, `rgba(255, 255, 255, ${m.alpha})`);
          trail.addColorStop(0.24, `rgba(${m.hue}, ${m.alpha * (m.promiseId ? 0.78 : 0.5)})`);
          trail.addColorStop(1, 'rgba(130, 195, 255, 0)');

          ctx.save();
          ctx.strokeStyle = trail;
          ctx.lineWidth = m.promiseId ? 3.2 : 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          // Luminous glowing head on interactive falling promise stars
          if (m.promiseId) {
            const pulse = 1 + 0.16 * Math.sin(t * 5.2 + m.id);
            const halo = ctx.createRadialGradient(m.x, m.y, 1, m.x, m.y, 34 * pulse);
            halo.addColorStop(0, `rgba(255, 255, 255, ${0.95 * m.alpha})`);
            halo.addColorStop(0.28, `rgba(170, 224, 255, ${0.52 * m.alpha})`);
            halo.addColorStop(1, 'rgba(140, 204, 255, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(m.x, m.y, 34 * pulse, 0, Math.PI * 2);
            ctx.fill();

            // Delicate 4-point star flare
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 * m.alpha})`;
            ctx.lineWidth = 1.25;
            const fl = 13 * pulse;
            ctx.beginPath();
            ctx.moveTo(m.x - fl, m.y);
            ctx.lineTo(m.x + fl, m.y);
            ctx.moveTo(m.x, m.y - fl);
            ctx.lineTo(m.x, m.y + fl);
            ctx.stroke();
          } else {
            ctx.fillStyle = `rgba(255,255,255,${m.alpha})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Cull off-screen / caught meteors
        meteorsRef.current = meteorsRef.current.filter(
          (m) => !m.caught && m.x > -240 && m.y < height + 240,
        );
      }

      // Stardust burst particles when a falling star is caught
      for (const b of burstsRef.current) {
        b.life += dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= 0.96;
        b.vy *= 0.96;
        const lifeT = 1 - b.life / b.maxLife;
        if (lifeT > 0) {
          ctx.save();
          ctx.globalAlpha = lifeT;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r * lifeT, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      burstsRef.current = burstsRef.current.filter((b) => b.life < b.maxLife);

      // Gentle silhouette ridge along the bottom edge
      ctx.fillStyle = '#030815';
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height * 0.91);
      ctx.lineTo(width * 0.24, height * 0.87);
      ctx.lineTo(width * 0.5, height * 0.92);
      ctx.lineTo(width * 0.78, height * 0.86);
      ctx.lineTo(width, height * 0.9);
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
  }, [reducedMotion]);

  const findPromiseMeteorAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    let closest: FallingMeteor | null = null;
    let minDist = 66; // Generous catch radius around glowing promise meteors
    for (const m of meteorsRef.current) {
      if (!m.promiseId || m.caught) continue;
      const d = Math.hypot(m.x - x, m.y - y);
      if (d < minDist) {
        minDist = d;
        closest = m;
      }
    }
    return closest;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (openPromiseRef.current) {
      setCursorPointer(false);
      return;
    }
    setCursorPointer(Boolean(findPromiseMeteorAt(e.clientX, e.clientY)));
  };

  const handleCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (openPromiseRef.current) return;
    const hit = findPromiseMeteorAt(e.clientX, e.clientY);
    if (hit && hit.promiseId) {
      hit.caught = true;
      const matched = data.promises.find((p) => p.id === hit.promiseId);
      if (matched) {
        revealPromise(matched, hit.x, hit.y);
      }
    }
  };

  const toggleWitness = (id: string) => {
    setWitnessedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#020611]"
      aria-label="Chapter 6: My Promise"
    >
      {/* Full-viewport live shooting-star canvas */}
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handleCanvasClick}
        className={`absolute inset-0 h-full w-full ${cursorPointer ? 'cursor-pointer' : 'cursor-default'}`}
      />

      <ChapterChrome
        chapterId={6}
        onReturnToRoad={onReturnToRoad}
        onSelectChapter={onSelectChapter}
        onOpenEditor={onOpenEditor}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        tone="soft"
      />

      <div className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-between px-5 sm:px-8 pb-8 pt-2">
        <div className="text-center animate-rise-fade">
          <p className="text-[11px] tracking-[0.2em] text-[#a5d6fc]/82 uppercase">
            Chapter VI · My Promise
          </p>
          <p className="mx-auto mt-1.5 max-w-lg text-xs sm:text-sm text-[#cce0f6]/80">
            {data.intro}
          </p>
        </div>

        {/* Bottom Quiet Catch Prompt & Caught Promises Strip */}
        <div className="pointer-events-auto flex flex-col items-center gap-3.5 text-center">
          <button
            type="button"
            onClick={catchNextPromise}
            className="inline-flex items-center gap-2 rounded-full border border-[#bce2ff]/35 bg-[#071632]/72 px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-[#f0f7ff] shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-all hover:border-[#bce2ff]/65 hover:bg-[#0d244d]/85 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#a8dcff]" aria-hidden="true" />
            <span>
              {reducedMotion
                ? 'Open a promise star'
                : 'Click a falling star — or catch one here'}
            </span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {data.promises.map((p) => {
              const caught = caughtIds.includes(p.id);
              const kept = witnessedIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => revealPromise(p)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                    kept
                      ? 'border-[#7be8cb]/45 bg-[#7be8cb]/12 text-[#e8fff8]'
                      : caught
                        ? 'border-[#b6e2ff]/40 bg-[#b6e2ff]/12 text-[#eef6ff]'
                        : 'border-white/14 bg-black/25 text-[#b6cce8]/75 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {kept && <Check className="h-3 w-3" aria-hidden="true" />}
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Starlight Promise Reveal opened directly from a caught shooting star */}
      {openPromise && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#020612]/62 px-5 backdrop-blur-[6px] animate-blur-in"
          onClick={() => setOpenPromise(null)}
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto quiet-scroll text-center px-6 py-8 sm:px-10 sm:py-10 rounded-3xl border border-[#c8e8ff]/24 bg-[radial-gradient(circle_at_50%_0%,rgba(148,208,255,0.18),rgba(4,12,28,0.92)_68%)] shadow-[0_0_90px_rgba(146,208,255,0.22)] animate-soft-scale"
          >
            <button
              type="button"
              onClick={() => setOpenPromise(null)}
              aria-label="Close promise and return to shooting stars"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/14 text-[#cfe4fc] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div
              aria-hidden="true"
              className="mx-auto mb-5 h-3 w-3 rounded-full bg-white shadow-[0_0_24px_8px_rgba(176,226,255,0.75)]"
            />
            <p className="text-[11px] tracking-[0.2em] text-[#a5d7fc]/88 uppercase">
              {openPromise.label}
            </p>
            <h2 className="font-display mt-2.5 text-3xl sm:text-4xl font-medium text-[#f5faff]">
              {openPromise.title}
            </h2>
            <p className="mt-5 font-display text-lg sm:text-[22px] leading-[1.7] text-[#dcebf9]/94 whitespace-pre-line">
              {openPromise.body}
            </p>
            {openPromise.photoDataUrl ? (
              <figure className="mx-auto mt-5 max-w-xs">
                <img
                  src={openPromise.photoDataUrl}
                  alt={openPromise.photoCaption || openPromise.title}
                  className="max-h-[42vh] w-full rounded-xl bg-[#020b19] object-contain border border-[#c8e8ff]/24 shadow-lg"
                />
                {openPromise.photoCaption && (
                  <figcaption className="mt-2 font-display text-sm italic text-[#cde3f8]/85">
                    {openPromise.photoCaption}
                  </figcaption>
                )}
              </figure>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpenPromise(null);
                  onOpenEditor();
                }}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#bce2ff]/32 bg-white/[0.03] px-3.5 py-1.5 text-[11px] text-[#c7e0f7]/80 hover:border-[#bce2ff]/60 hover:text-white transition-colors cursor-pointer"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                Add photo &amp; description
              </button>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => toggleWitness(openPromise.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  witnessedIds.includes(openPromise.id)
                    ? 'border-[#7be8cb]/50 bg-[#7be8cb]/16 text-[#ecfffa]'
                    : 'border-white/18 text-[#dbeafd] hover:bg-white/10'
                }`}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {witnessedIds.includes(openPromise.id) ? 'Kept' : 'Keep this promise'}
              </button>
              <button
                type="button"
                onClick={() => setOpenPromise(null)}
                className="inline-flex items-center gap-2 rounded-full border border-[#bce2ff]/35 bg-[#bce2ff]/12 px-4 py-2 text-xs font-medium text-[#f0f7ff] hover:bg-[#bce2ff]/22 transition-colors cursor-pointer"
              >
                Watch the sky
              </button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}

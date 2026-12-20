import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImagePlus } from 'lucide-react';
import type { ChapterId, SkiesStoryData } from '../../types/story';
import { ChapterChrome } from './ChapterChrome';

interface Chapter5EclipseProps {
  data: SkiesStoryData['chapter5'];
  onReturnToRoad: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onOpenEditor: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
}

const PHASE_ANCHORS = [0.22, 0.5, 0.72, 0.96];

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

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function Chapter5Eclipse({
  data,
  onReturnToRoad,
  onSelectChapter,
  onOpenEditor,
  audioOn,
  onToggleAudio,
}: Chapter5EclipseProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetProgressRef = useRef<number>(PHASE_ANCHORS[0]);
  const smoothProgressRef = useRef<number>(PHASE_ANCHORS[0]);

  const [progress, setProgress] = useState<number>(PHASE_ANCHORS[0]);
  const phases = data.phases;

  // Map normalized eclipse progress (0..1) to the nearest canonical phase index
  const activePhaseIdx = useMemo(() => {
    if (progress < 0.37) return 0;
    if (progress < 0.61) return 1;
    if (progress < 0.84) return 2;
    return 3;
  }, [progress]);

  const active = phases[activePhaseIdx] ?? phases[0];

  const stars = useMemo(() => {
    const rand = mulberry32(20240408);
    return Array.from({ length: 140 }, () => ({
      x: rand(),
      y: rand() * 0.82,
      r: 0.6 + rand() * 1.4,
      twinkle: rand() * Math.PI * 2,
      speed: 0.6 + rand() * 1.4,
    }));
  }, []);

  const streamers = useMemo(() => {
    const rand = mulberry32(9911);
    return Array.from({ length: 24 }, (_, i) => {
      const baseAngle = (i / 24) * Math.PI * 2;
      // Stronger equatorial plumes resembling real solar eclipse corona geometry
      const equatorialBias = Math.pow(Math.abs(Math.cos(baseAngle)), 1.6);
      return {
        angle: baseAngle + (rand() - 0.5) * 0.14,
        length: 1.45 + equatorialBias * 1.4 + rand() * 0.55,
        width: 0.16 + equatorialBias * 0.16 + rand() * 0.08,
        alpha: 0.18 + equatorialBias * 0.22 + rand() * 0.12,
      };
    });
  }, []);

  useEffect(() => {
    targetProgressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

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

    const draw = (timeMs: number) => {
      const t = timeMs * 0.001;
      // Smoothly ease the moon disc toward the scrubbed or clicked target
      smoothProgressRef.current += (targetProgressRef.current - smoothProgressRef.current) * 0.07;
      const p = smoothProgressRef.current;

      // Normalized distance from exact totality center (p = 0.5)
      const distFromTotality = Math.abs(p - 0.5);
      // 1 at exact totality, 0 outside ~0.26
      const totality = clamp01(1 - distFromTotality / 0.11);
      // 1 during near-totality crown window
      const coronaFactor = clamp01(1 - distFromTotality / 0.24);
      // Diamond-ring flare peaks right as moon edge clears/touches solar limb (|p-0.5| ≈ 0.095)
      const diamondPeak = Math.exp(-Math.pow((distFromTotality - 0.085) / 0.032, 2));
      const isRestoring = p >= 0.5;

      // Dynamic sky color shift: cool dusk -> deep pitch-blue totality -> warm restored dawn
      const restoreT = clamp01((p - 0.62) / 0.36);
      const skyTopR = Math.round(lerp(lerp(20, 3, coronaFactor), 38, restoreT));
      const skyTopG = Math.round(lerp(lerp(24, 5, coronaFactor), 42, restoreT));
      const skyTopB = Math.round(lerp(lerp(42, 13, coronaFactor), 64, restoreT));

      const skyBotR = Math.round(lerp(lerp(72, 18, coronaFactor), 124, restoreT));
      const skyBotG = Math.round(lerp(lerp(56, 17, coronaFactor), 92, restoreT));
      const skyBotB = Math.round(lerp(lerp(66, 30, coronaFactor), 76, restoreT));

      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, `rgb(${skyTopR}, ${skyTopG}, ${skyTopB})`);
      skyGrad.addColorStop(0.68, `rgb(${Math.round(lerp(skyTopR, skyBotR, 0.58))}, ${Math.round(lerp(skyTopG, skyBotG, 0.58))}, ${Math.round(lerp(skyTopB, skyBotB, 0.58))})`);
      skyGrad.addColorStop(1, `rgb(${skyBotR}, ${skyBotG}, ${skyBotB})`);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Stars emerge vividly during totality and fade back as sunlight returns
      const starVis = clamp01(0.18 + coronaFactor * 0.85 - restoreT * 0.72);
      if (starVis > 0.02) {
        for (const s of stars) {
          const twinkle = 0.72 + 0.28 * Math.sin(t * s.speed + s.twinkle);
          ctx.fillStyle = `rgba(244, 240, 236, ${starVis * twinkle * 0.85})`;
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Eclipse geometry positioned slightly above center
      const sunX = width * 0.5;
      const sunY = height * (height < 640 ? 0.34 : 0.37);
      const sunR = Math.max(58, Math.min(width, height) * 0.145);

      // Warm horizon atmospheric glow under the eclipse
      const horizonGlow = ctx.createRadialGradient(
        sunX,
        height * 0.86,
        sunR * 0.3,
        sunX,
        height * 0.86,
        width * 0.65,
      );
      horizonGlow.addColorStop(
        0,
        `rgba(244, 182, 128, ${lerp(0.12, 0.32, restoreT) * (1 - totality * 0.55)})`,
      );
      horizonGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, width, height);

      // Broad ambient solar scatter halo
      const outerHalo = ctx.createRadialGradient(sunX, sunY, sunR * 0.9, sunX, sunY, sunR * 4.4);
      outerHalo.addColorStop(0, `rgba(255, 224, 184, ${0.38 + restoreT * 0.2})`);
      outerHalo.addColorStop(0.28, `rgba(240, 174, 124, ${0.14 + coronaFactor * 0.14})`);
      outerHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 4.4, 0, Math.PI * 2);
      ctx.fill();

      // Authentic pearlescent corona streamers radiating during eclipse totality
      if (coronaFactor > 0.02) {
        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.globalCompositeOperation = 'screen';
        for (const st of streamers) {
          const breathe = 1 + 0.04 * Math.sin(t * 0.8 + st.angle * 3);
          const len = sunR * st.length * breathe;
          const halfW = sunR * st.width;
          ctx.save();
          ctx.rotate(st.angle + Math.sin(t * 0.15) * 0.015);
          const sg = ctx.createLinearGradient(sunR * 0.78, 0, len, 0);
          sg.addColorStop(0, `rgba(255, 248, 236, ${st.alpha * coronaFactor * 1.45})`);
          sg.addColorStop(0.32, `rgba(255, 218, 182, ${st.alpha * coronaFactor * 0.72})`);
          sg.addColorStop(1, 'rgba(255, 190, 145, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(sunR * 0.78, -halfW * 0.42);
          ctx.quadraticCurveTo(len * 0.48, -halfW * 0.58, len, 0);
          ctx.quadraticCurveTo(len * 0.48, halfW * 0.58, sunR * 0.78, halfW * 0.42);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // Luminous solar photosphere
      const sunGrad = ctx.createRadialGradient(
        sunX - sunR * 0.15,
        sunY - sunR * 0.15,
        sunR * 0.1,
        sunX,
        sunY,
        sunR,
      );
      sunGrad.addColorStop(0, '#fffdf7');
      sunGrad.addColorStop(0.55, '#fde4be');
      sunGrad.addColorStop(0.88, '#efb680');
      sunGrad.addColorStop(1, '#d98952');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();

      // Thin ruby/amber chromosphere rim visible around totality
      if (coronaFactor > 0.15) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 142, 108, ${coronaFactor * 0.72})`;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = 'rgba(255, 128, 92, 0.85)';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR + 0.8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Moving lunar disc across the sun (-2.5*sunR → 0 → +2.8*sunR)
      const moonOffsetX = (p - 0.5) * sunR * 4.65;
      const moonX = sunX + moonOffsetX;
      const moonY = sunY - Math.sin((p - 0.5) * Math.PI) * sunR * 0.08;
      const moonR = sunR * 1.02;

      const moonGrad = ctx.createRadialGradient(
        moonX,
        moonY,
        moonR * 0.4,
        moonX,
        moonY,
        moonR,
      );
      moonGrad.addColorStop(0, '#04040a');
      moonGrad.addColorStop(0.88, '#070712');
      moonGrad.addColorStop(1, '#100d1a');
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // Crisp inner white-gold corona rim right around the eclipsing moon edge
      if (coronaFactor > 0.12) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 240, 220, ${coronaFactor * 0.85})`;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = 'rgba(255, 212, 166, 0.9)';
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR + 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Diamond-ring flare & Baily's beads as the limb emerges or disappears
      if (diamondPeak > 0.08) {
        const flareAngle = isRestoring ? Math.PI : 0; // Right side before totality, left side after
        const fx = sunX + Math.cos(flareAngle) * sunR * 0.99;
        const fy = sunY + Math.sin(flareAngle) * sunR * 0.99;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const dGrad = ctx.createRadialGradient(fx, fy, 1, fx, fy, sunR * (0.68 + diamondPeak * 0.45));
        dGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * diamondPeak})`);
        dGrad.addColorStop(0.18, `rgba(255, 228, 185, ${0.65 * diamondPeak})`);
        dGrad.addColorStop(0.55, `rgba(242, 168, 118, ${0.22 * diamondPeak})`);
        dGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = dGrad;
        ctx.beginPath();
        ctx.arc(fx, fy, sunR * (0.68 + diamondPeak * 0.45), 0, Math.PI * 2);
        ctx.fill();

        // Delicate cross starburst spike on diamond ring
        ctx.strokeStyle = `rgba(255, 248, 232, ${0.72 * diamondPeak})`;
        ctx.lineWidth = 1.4;
        const spike = sunR * 0.72 * diamondPeak;
        ctx.beginPath();
        ctx.moveTo(fx - spike, fy);
        ctx.lineTo(fx + spike, fy);
        ctx.moveTo(fx, fy - spike * 0.65);
        ctx.lineTo(fx, fy + spike * 0.65);
        ctx.stroke();

        // Two tiny Baily's beads along the curved limb
        for (const delta of [-0.26, 0.24]) {
          const bx = sunX + Math.cos(flareAngle + delta) * sunR * 0.99;
          const by = sunY + Math.sin(flareAngle + delta) * sunR * 0.99;
          const bg = ctx.createRadialGradient(bx, by, 0, bx, by, 8);
          bg.addColorStop(0, `rgba(255, 252, 240, ${0.75 * diamondPeak})`);
          bg.addColorStop(1, 'rgba(255, 200, 140, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(bx, by, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Layered Arctic mountain ridge silhouette anchoring the bottom horizon
      const ridgeY = height * 0.78;
      ctx.fillStyle = `rgb(${Math.round(lerp(10, 4, totality))}, ${Math.round(lerp(11, 5, totality))}, ${Math.round(lerp(22, 12, totality))})`;
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, ridgeY + 26);
      ctx.lineTo(width * 0.14, ridgeY - 12);
      ctx.lineTo(width * 0.28, ridgeY + 18);
      ctx.lineTo(width * 0.44, ridgeY - 8);
      ctx.lineTo(width * 0.56, ridgeY + 12);
      ctx.lineTo(width * 0.72, ridgeY - 24);
      ctx.lineTo(width * 0.87, ridgeY + 8);
      ctx.lineTo(width, ridgeY - 6);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Closer darker ridge
      ctx.fillStyle = '#04040a';
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, ridgeY + 52);
      ctx.lineTo(width * 0.22, ridgeY + 26);
      ctx.lineTo(width * 0.48, ridgeY + 46);
      ctx.lineTo(width * 0.76, ridgeY + 20);
      ctx.lineTo(width, ridgeY + 42);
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
  }, [stars, streamers]);

  const jumpToPhase = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(phases.length - 1, idx));
    setProgress(PHASE_ANCHORS[safeIdx] ?? 0.5);
  };

  return (
    <section
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#05050c]"
      aria-label="Chapter 5: My Mistakes & I'm Sorry"
    >
      {/* Full-bleed live cinematic solar eclipse canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      <ChapterChrome
        chapterId={5}
        onReturnToRoad={onReturnToRoad}
        onSelectChapter={onSelectChapter}
        onOpenEditor={onOpenEditor}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        tone="soft"
      />

      {/* Quiet Header Floating Near Top */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-5 sm:px-8 pb-7 pt-1 pointer-events-none">
        <div className="text-center animate-rise-fade">
          <p className="text-[11px] tracking-[0.2em] text-[#f2c49e]/82 uppercase">
            Chapter V · My Mistakes &amp; I&apos;m Sorry
          </p>
          <p className="mx-auto mt-1 max-w-lg text-xs text-[#e0d3c8]/72">{data.intro}</p>
        </div>

        {/* Floating story text & scrubbable shadow path anchored over the dark horizon */}
        <div className="pointer-events-auto w-full max-w-2xl text-center">
          <article key={active.id} className="animate-blur-in">
            <p className="text-[11px] tracking-[0.18em] text-[#f0be96]/82">
              {active.phaseName} · {activePhaseIdx + 1} / {phases.length}
            </p>
            <h2 className="font-display mt-1.5 text-3xl sm:text-4xl font-medium text-[#fcf5ee] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
              {active.heading}
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-sm sm:text-[15px] leading-[1.82] text-[#e7dbd2]/92 whitespace-pre-line drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
              {active.body}
            </p>
            {active.photoDataUrl ? (
              <figure className="mx-auto mt-4 flex max-w-md items-center justify-center gap-3 rounded-xl border border-[#f2c39d]/20 bg-[#0b0912]/65 p-2 text-left">
                <img
                  src={active.photoDataUrl}
                  alt={active.photoCaption || active.heading}
                  className="h-20 w-20 shrink-0 rounded-lg bg-[#0b0912] object-contain"
                />
                {active.photoCaption && (
                  <figcaption className="text-xs italic leading-snug text-[#ebd8c8]/88">
                    {active.photoCaption}
                  </figcaption>
                )}
              </figure>
            ) : (
              <button
                type="button"
                onClick={onOpenEditor}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#f2c39d]/30 bg-black/25 px-3 py-1 text-[11px] text-[#e8cfc0]/75 hover:border-[#f2c39d]/55 hover:text-white transition-colors cursor-pointer"
              >
                <ImagePlus className="h-3 w-3" aria-hidden="true" />
                Add photo &amp; description
              </button>
            )}
          </article>

          {/* Continuous Eclipse Shadow Scrubbing Slider */}
          <div className="mt-6 flex flex-col items-center gap-3">
            <div className="relative w-full max-w-md px-1">
              <label htmlFor="eclipse-slider" className="sr-only">
                Move through the solar eclipse
              </label>
              <input
                id="eclipse-slider"
                type="range"
                min={0.04}
                max={0.98}
                step={0.005}
                value={progress}
                onChange={(e) => setProgress(parseFloat(e.target.value))}
                className="h-1 w-full appearance-none rounded-full bg-white/20 accent-[#f2c39d] cursor-pointer"
              />
              <div className="mt-2 flex items-center justify-between text-[10px] tracking-[0.12em] text-[#d8c8bc]/72">
                {phases.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => jumpToPhase(idx)}
                    className={`transition-colors cursor-pointer whitespace-nowrap ${
                      idx === activePhaseIdx ? 'text-[#fff3e6] font-medium' : 'hover:text-white'
                    }`}
                  >
                    {p.phaseName}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={activePhaseIdx === 0}
                onClick={() => jumpToPhase(activePhaseIdx - 1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-4 py-1.5 text-xs font-medium text-[#efe5dc] transition-colors hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back
              </button>
              <button
                type="button"
                disabled={activePhaseIdx === phases.length - 1}
                onClick={() => jumpToPhase(activePhaseIdx + 1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#f2c39d]/45 bg-[#f2c39d]/14 px-4 py-1.5 text-xs font-medium text-[#fff4e8] transition-colors hover:bg-[#f2c39d]/26 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                {activePhaseIdx < phases.length - 1 ? 'Restore Light' : 'Light Restored'}
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

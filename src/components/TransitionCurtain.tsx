import type { ChapterMeta } from '../types/story';

interface TransitionCurtainProps {
  active: boolean;
  styleType: ChapterMeta['transitionStyle'] | 'road-return';
  label?: string;
}

const BACKGROUNDS: Record<TransitionCurtainProps['styleType'], string> = {
  'book-fold':
    'radial-gradient(ellipse at 50% 50%, rgba(44, 38, 30, 0.96) 0%, rgba(9, 12, 22, 0.99) 75%)',
  'cosmic-zoom':
    'radial-gradient(ellipse at 50% 45%, rgba(108, 68, 186, 0.95) 0%, rgba(8, 4, 22, 1) 70%)',
  'aurora-veil':
    'linear-gradient(160deg, rgba(14, 52, 54, 0.97) 0%, rgba(16, 26, 56, 0.99) 52%, rgba(46, 28, 76, 0.98) 100%)',
  'lunar-mist':
    'radial-gradient(ellipse at 50% 36%, rgba(188, 206, 238, 0.85) 0%, rgba(18, 26, 48, 0.98) 54%, #040814 100%)',
  'eclipse-shadow':
    'radial-gradient(circle at 50% 46%, rgba(235, 168, 120, 0.45) 0%, rgba(6, 5, 12, 1) 44%)',
  'starlight-streak':
    'linear-gradient(135deg, rgba(10, 26, 54, 0.99) 0%, rgba(16, 42, 82, 0.97) 50%, rgba(4, 10, 24, 1) 100%)',
  'midnight-still':
    'radial-gradient(ellipse at 50% 45%, rgba(34, 28, 64, 0.97) 0%, rgba(3, 5, 14, 1) 72%)',
  'road-return':
    'radial-gradient(ellipse at 50% 40%, rgba(20, 38, 72, 0.96) 0%, rgba(4, 8, 20, 1) 72%)',
};

export function TransitionCurtain({ active, styleType, label }: TransitionCurtainProps) {
  if (!active) return null;

  const isAurora = styleType === 'aurora-veil';
  const isEclipse = styleType === 'eclipse-shadow';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-auto overflow-hidden"
      style={{
        animation: 'curtainFadePulse 810ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        willChange: 'opacity',
        backgroundColor: '#040814',
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: BACKGROUNDS[styleType],
          animation: isAurora
            ? 'curtainAuroraSweep 810ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
            : isEclipse
              ? 'curtainEclipseSweep 810ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
              : 'curtainDepthSweep 810ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
          willChange: 'transform, opacity',
        }}
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 45%, transparent 18%, rgba(2,5,13,.48) 100%)',
          opacity: 0.8,
        }}
      />

      {label && (
        <p className="relative z-10 font-display text-2xl sm:text-4xl font-medium tracking-wide text-[#f2f5ff]/92 text-center px-6 animate-rise-fade">
          {label}
        </p>
      )}
    </div>
  );
}

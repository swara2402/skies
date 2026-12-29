import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';

interface ChapterChromeProps {
  chapterId: number;
  onReturnToRoad: () => void;
  onOpenEditor?: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
  tone?: 'dark' | 'soft';
}

/**
 * Minimal floating utilities only. The full-width chapter masthead and
 * progress strip were taking valuable vertical space away from each scene.
 */
export function ChapterChrome({
  onReturnToRoad,
  audioOn,
  onToggleAudio,
  tone = 'dark',
}: ChapterChromeProps) {
  const surfaceBtn =
    tone === 'soft'
      ? 'border border-white/20 bg-black/30 text-[#eef4ff] hover:bg-black/50 hover:border-white/35'
      : 'border border-white/14 bg-[#060c1d]/55 text-[#e6eeff] hover:bg-[#0b1530]/75 hover:border-white/28';

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-3 px-3 pt-[max(12px,env(safe-area-inset-top))] sm:px-6">
      <button
        type="button"
        onClick={onReturnToRoad}
        aria-label="Return to road"
        className={`pointer-events-auto inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-2 text-[10px] sm:text-xs font-medium tracking-wide transition-colors duration-200 whitespace-nowrap cursor-pointer backdrop-blur-sm ${surfaceBtn}`}
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Return to Road</span>
      </button>
      <button
        type="button"
        onClick={onToggleAudio}
        aria-label={audioOn ? 'Mute ambient sound' : 'Play ambient sound'}
        className={`pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 cursor-pointer backdrop-blur-sm ${surfaceBtn}`}
      >
        {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}

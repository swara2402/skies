import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS } from '../../data/defaultStory';
import type { ChapterId } from '../../types/story';

interface ChapterChromeProps {
  chapterId: ChapterId;
  onReturnToRoad: () => void;
  onOpenEditor?: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
  tone?: 'dark' | 'soft';
}

export function ChapterChrome({
  chapterId,
  onReturnToRoad,
  audioOn,
  onToggleAudio,
  tone = 'dark',
}: ChapterChromeProps) {
  const meta = CHAPTERS.find((c) => c.id === chapterId)!;
  const surfaceBtn =
    tone === 'soft'
      ? 'border border-white/20 bg-black/25 text-[#eef4ff] hover:bg-black/40 hover:border-white/35'
      : 'border border-white/14 bg-[#060c1d]/55 text-[#e6eeff] hover:bg-[#0b1530]/75 hover:border-white/28';

  return (
    <header className="relative z-30 flex items-center justify-between gap-2 px-3 sm:px-8 py-4 sm:py-5">
      <button
        type="button"
        onClick={onReturnToRoad}
        className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3.5 py-2 text-[10px] sm:text-xs font-medium tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${surfaceBtn}`}
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Return to Road</span>
      </button>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleAudio}
          aria-label={audioOn ? 'Mute ambient sound' : 'Play ambient sound'}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 shrink-0 cursor-pointer ${surfaceBtn}`}
        >
          {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </button>
      </div>
    </header>
  );
}

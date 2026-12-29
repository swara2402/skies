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
  const surfaceBtn =
    tone === 'soft'
      ? 'border border-white/20 bg-black/25 text-[#eef4ff] hover:bg-black/40 hover:border-white/35'
      : 'border border-white/14 bg-[#060c1d]/55 text-[#e6eeff] hover:bg-[#0b1530]/75 hover:border-white/28';

  return (
    <header className="relative z-40 isolate flex min-h-[68px] shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] bg-[linear-gradient(180deg,rgba(8,12,20,.82),rgba(8,12,20,.46))] px-3 pb-3 pt-[max(12px,env(safe-area-inset-top))] sm:px-8 sm:pb-4 sm:pt-5 backdrop-blur-md">
      <button
        type="button"
        onClick={onReturnToRoad}
        className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3.5 py-2 text-[10px] sm:text-xs font-medium tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${surfaceBtn}`}
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Return to Road</span>
      </button>

      <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 px-1">
        <div className="flex w-full max-w-[330px] items-center justify-between gap-1" aria-label={`Chapter ${chapterId} of 7`}>
          {CHAPTERS.map((chapter) => (
            <span
              key={chapter.id}
              className="h-[3px] flex-1 rounded-full transition-all duration-700"
              style={{
                backgroundColor: chapter.id <= chapterId ? chapter.accent : 'rgba(255,255,255,.16)',
                boxShadow: chapter.id === chapterId ? `0 0 10px ${chapter.accent}88` : 'none',
              }}
            />
          ))}
        </div>
        <span className="max-w-[118px] truncate text-[8px] tracking-[.12em] text-[#d7dfef]/78 sm:max-w-none sm:text-[9px] sm:tracking-[.2em]">{String(chapterId).padStart(2, '0')} / 07 · {CHAPTERS[chapterId - 1]?.title}</span>
      </div>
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

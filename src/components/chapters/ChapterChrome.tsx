import { ArrowLeft, ChevronLeft, ChevronRight, PenLine, Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS } from '../../data/defaultStory';
import type { ChapterId } from '../../types/story';

interface ChapterChromeProps {
  chapterId: ChapterId;
  onReturnToRoad: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onOpenEditor: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
  tone?: 'dark' | 'soft';
}

export function ChapterChrome({
  chapterId,
  onReturnToRoad,
  onSelectChapter,
  onOpenEditor,
  audioOn,
  onToggleAudio,
  tone = 'dark',
}: ChapterChromeProps) {
  const meta = CHAPTERS.find((c) => c.id === chapterId)!;
  const prevId = chapterId > 1 ? ((chapterId - 1) as ChapterId) : null;
  const nextId = chapterId < 7 ? ((chapterId + 1) as ChapterId) : null;

  const surfaceBtn =
    tone === 'soft'
      ? 'border border-white/20 bg-black/25 text-[#eef4ff] hover:bg-black/40 hover:border-white/35'
      : 'border border-white/14 bg-[#060c1d]/55 text-[#e6eeff] hover:bg-[#0b1530]/75 hover:border-white/28';

  return (
    <header className="relative z-30 flex items-center justify-between gap-4 px-4 sm:px-8 py-4 sm:py-5">
      {/* Left: Return to road */}
      <button
        type="button"
        onClick={onReturnToRoad}
        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${surfaceBtn}`}
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Return to Road</span>
      </button>

      {/* Center: Quiet chapter identity (no pill enclosure) */}
      <div className="hidden md:flex items-center gap-2.5 text-xs tracking-[0.06em] text-[#c7d5f0]/80 min-w-0">
        <span className="font-display text-sm italic text-[#e8e2ff]">{meta.roman}</span>
        <span aria-hidden="true" className="opacity-45">·</span>
        <span className="truncate font-medium text-[#eef4ff]/90">{meta.title}</span>
      </div>

      {/* Right: Editor, sound, chapter stepping */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenEditor}
          aria-label="Edit chapter text"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${surfaceBtn}`}
        >
          <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Edit</span>
        </button>

        <button
          type="button"
          onClick={onToggleAudio}
          aria-label={audioOn ? 'Mute ambient sound' : 'Play ambient sound'}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 shrink-0 cursor-pointer ${surfaceBtn}`}
        >
          {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </button>

        <div className="hidden sm:flex items-center gap-1 pl-1">
          <button
            type="button"
            disabled={!prevId}
            onClick={() => prevId && onSelectChapter(prevId)}
            aria-label="Previous chapter"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 shrink-0 ${
              prevId ? `${surfaceBtn} cursor-pointer` : 'border border-white/6 text-white/25 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!nextId}
            onClick={() => nextId && onSelectChapter(nextId)}
            aria-label="Next chapter"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 shrink-0 ${
              nextId ? `${surfaceBtn} cursor-pointer` : 'border border-white/6 text-white/25 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

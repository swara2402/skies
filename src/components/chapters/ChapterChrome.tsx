import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Pause, Play, Volume2, VolumeX } from 'lucide-react';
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

const CHAPTER_SONGS: Record<ChapterId, { title: string; src: string }> = {
  1: { title: 'Recording 01', src: import.meta.env.BASE_URL + 'chapter-01-saibo.opus' },
  2: { title: 'Recording 02', src: import.meta.env.BASE_URL + 'chapter-02-prem-ki-naiyya.opus' },
  3: { title: 'Recording 03', src: import.meta.env.BASE_URL + 'chapter-03-lat-lagayee.opus' },
  4: { title: 'Recording 04', src: import.meta.env.BASE_URL + 'chapter-04-kaun-tujhe.opus' },
  5: { title: 'Recording 05', src: import.meta.env.BASE_URL + 'chapter-05-agar-tum-saath-ho.opus' },
  6: { title: 'Recording 06', src: import.meta.env.BASE_URL + 'chapter-06-tere-liye.opus' },
  7: { title: 'Recording 07', src: import.meta.env.BASE_URL + 'chapter-07-dil-diyan-gallan.opus' },
};

export function ChapterChrome({
  chapterId,
  onReturnToRoad,
  audioOn,
  onToggleAudio,
  tone = 'dark',
}: ChapterChromeProps) {
  const meta = CHAPTERS.find((c) => c.id === chapterId)!;
  const song = CHAPTER_SONGS[chapterId];
  const songRef = useRef<HTMLAudioElement | null>(null);
  const [songPlaying, setSongPlaying] = useState(false);
  const [songError, setSongError] = useState(false);

  useEffect(() => {
    return () => {
      songRef.current?.pause();
    };
  }, []);

  const toggleSong = async () => {
    const audio = songRef.current;
    if (!audio || songError) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      await audio.play();
    } catch {
      setSongError(true);
      setSongPlaying(false);
    }
  };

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

      <div className="hidden md:flex items-center gap-2.5 text-xs tracking-[0.06em] text-[#c7d5f0]/80 min-w-0">
        <span className="font-display text-sm italic text-[#e8e2ff]">{meta.roman}</span>
        <span aria-hidden="true" className="opacity-45">·</span>
        <span className="truncate font-medium text-[#eef4ff]/90">{meta.title}</span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <audio
          ref={songRef}
          src={song.src}
          preload="none"
          onPlay={() => setSongPlaying(true)}
          onPause={() => setSongPlaying(false)}
          onEnded={() => setSongPlaying(false)}
          onError={() => {
            setSongError(true);
            setSongPlaying(false);
          }}
        />
        <button
          type="button"
          onClick={toggleSong}
          disabled={songError}
          aria-label={songError ? `${song.title} could not be loaded` : `${songPlaying ? 'Pause' : 'Play'} ${song.title}`}
          title={songError ? 'Recording could not be loaded' : song.title}
          className={`inline-flex max-w-[116px] sm:max-w-none items-center gap-1.5 rounded-full px-2.5 py-2 text-[10px] sm:text-xs font-medium tracking-wide transition-colors duration-200 shrink-0 ${surfaceBtn} ${songError ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {songPlaying ? <Pause className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
          <span className="truncate">{song.title}</span>
        </button>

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

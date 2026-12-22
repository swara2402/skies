import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';

const TRACKS = Array.from({ length: 7 }, (_, index) => ({
  title: `Recording ${String(index + 1).padStart(2, '0')}`,
  src: `${import.meta.env.BASE_URL}chapter-${String(index + 1).padStart(2, '0')}-${[
    'saibo',
    'prem-ki-naiyya',
    'lat-lagayee',
    'kaun-tujhe',
    'agar-tum-saath-ho',
    'tere-liye',
    'dil-diyan-gallan',
  ][index]}.opus`,
}));

interface SoundtrackContextValue {
  currentTrack: number;
  isPlaying: boolean;
  hasStarted: boolean;
  play: () => Promise<void>;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  currentTitle: string;
}

const SoundtrackContext = createContext<SoundtrackContextValue | null>(null);

export function useSoundtrack() {
  const value = useContext(SoundtrackContext);
  if (!value) throw new Error('useSoundtrack must be used inside SoundtrackProvider');
  return value;
}

export function SoundtrackProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [error, setError] = useState(false);

  const loadAndPlay = useCallback(async (index: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const safeIndex = (index + TRACKS.length) % TRACKS.length;
    setCurrentTrack(safeIndex);
    setHasStarted(true);
    setError(false);
    audio.src = TRACKS[safeIndex].src;
    audio.load();
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setError(true);
    }
  }, []);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!hasStarted) {
      await loadAndPlay(0);
      return;
    }
    if (audio.ended) {
      await loadAndPlay(0);
      return;
    }
    try {
      await audio.play();
      setIsPlaying(true);
      setError(false);
    } catch {
      setIsPlaying(false);
      setError(true);
    }
  }, [hasStarted, loadAndPlay]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setIsPlaying(false);
  }, []);

  const toggle = useCallback(() => {
    if (isPlaying) pause();
    else void play();
  }, [isPlaying, pause, play]);

  const next = useCallback(() => {
    void loadAndPlay(currentTrack + 1);
  }, [currentTrack, loadAndPlay]);

  const previous = useCallback(() => {
    void loadAndPlay(currentTrack - 1);
  }, [currentTrack, loadAndPlay]);

  const handleEnded = useCallback(() => {
    const nextIndex = currentTrack + 1;
    if (nextIndex >= TRACKS.length) {
      setIsPlaying(false);
      return;
    }
    void loadAndPlay(nextIndex);
  }, [currentTrack, loadAndPlay]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [handleEnded]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({
      title: TRACKS[currentTrack].title,
      artist: 'Skies',
      album: 'A little journey through our skies',
    });
    session.playbackState = isPlaying ? 'playing' : 'paused';
    session.setActionHandler('play', () => void play());
    session.setActionHandler('pause', pause);
    session.setActionHandler('previoustrack', previous);
    session.setActionHandler('nexttrack', next);
    return () => {
      session.setActionHandler('play', null);
      session.setActionHandler('pause', null);
      session.setActionHandler('previoustrack', null);
      session.setActionHandler('nexttrack', null);
    };
  }, [currentTrack, isPlaying, next, pause, play, previous]);

  const value = useMemo(() => ({
    currentTrack,
    isPlaying,
    hasStarted,
    play,
    pause,
    toggle,
    next,
    previous,
    currentTitle: TRACKS[currentTrack].title,
  }), [currentTrack, isPlaying, hasStarted, play, pause, toggle, next, previous]);

  return (
    <SoundtrackContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setError(true);
          setIsPlaying(false);
        }}
      />
      {hasStarted && (
        <div className="fixed bottom-4 right-4 z-[70] flex items-center gap-2 rounded-full border border-white/15 bg-[#071127]/95 px-3 py-2 text-[#eef4ff] shadow-[0_12px_36px_rgba(0,0,0,0.5)] backdrop-blur-sm">
          <div className="min-w-0 max-w-[112px] sm:max-w-[150px]">
            <p className="text-[9px] uppercase tracking-[0.16em] text-[#aebfdf]">Skies soundtrack</p>
            <p className="truncate text-[11px] font-medium">{error ? 'Could not load recording' : TRACKS[currentTrack].title}</p>
          </div>
          <button type="button" onClick={previous} aria-label="Previous recording" className="rounded-full p-1.5 hover:bg-white/10">
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={toggle} aria-label={isPlaying ? 'Pause soundtrack' : 'Play soundtrack'} className="rounded-full bg-white/12 p-2 hover:bg-white/20">
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button type="button" onClick={next} aria-label="Next recording" className="rounded-full p-1.5 hover:bg-white/10">
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={pause} aria-label="Stop soundtrack" className="rounded-full p-1.5 text-[#aebfdf] hover:bg-white/10">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </SoundtrackContext.Provider>
  );
}

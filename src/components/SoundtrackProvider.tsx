import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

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

export function SoundtrackProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const loadAndPlay = useCallback(async (index: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const safeIndex = (index + TRACKS.length) % TRACKS.length;
    setCurrentTrack(safeIndex);
    setHasStarted(true);
    audio.src = TRACKS[safeIndex].src;
    audio.load();
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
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
    } catch {
      setIsPlaying(false);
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
          setIsPlaying(false);
        }}
      />
    </SoundtrackContext.Provider>
  );
}

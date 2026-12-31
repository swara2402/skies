/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ArcticRoadScene } from './components/ArcticRoadScene';
import { Chapter1Storybook } from './components/chapters/Chapter1Storybook';
import { Chapter2Memories } from './components/chapters/Chapter2Memories';
import { Chapter3Chaos } from './components/chapters/Chapter3Chaos';
import { Chapter4Moon } from './components/chapters/Chapter4Moon';
import { Chapter5Eclipse } from './components/chapters/Chapter5Eclipse';
import { Chapter6Promises } from './components/chapters/Chapter6Promises';
import { Chapter7Possibility } from './components/chapters/Chapter7Possibility';
import { Chapter8Epilogue } from './components/chapters/Chapter8Epilogue';
import { TransitionCurtain } from './components/TransitionCurtain';
import { CHAPTERS } from './data/defaultStory';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useStoryStore } from './hooks/useStoryStore';
import type { ChapterId, ChapterMeta } from './types/story';
import { audioEngine } from './utils/audioEngine';
import { useSoundtrack } from './components/SoundtrackProvider';

type JourneyPhase = 'driving' | 'transitioning' | 'reading' | 'sealing';

export default function App() {
  const reducedMotion = useReducedMotion();
  const { story, updateStory } = useStoryStore();
  const { play: playSoundtrack } = useSoundtrack();

  const [activeChapter, setActiveChapter] = useState<ChapterId | null>(null);
  const [journeyPhase, setJourneyPhase] = useState<JourneyPhase>('driving');
  const [lastVisitedChapterId, setLastVisitedChapterId] = useState<ChapterId | null>(null);
  const [unlockedThrough, setUnlockedThrough] = useState<ChapterId>(1);
  const [roadProgress, setRoadProgress] = useState<number>(0.025);
  const [targetProgress, setTargetProgress] = useState<number | null>(null);
  const [nearbyChapter, setNearbyChapter] = useState<ChapterMeta | null>(null);
  const [isParkedAtStop, setIsParkedAtStop] = useState<boolean>(false);
  const [introVisible, setIntroVisible] = useState<boolean>(true);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [audioOn, setAudioOn] = useState<boolean>(false);
  const [showEpilogue, setShowEpilogue] = useState<boolean>(false);

  // Parked landmarks get the clean view by default; the driver can reopen the dock.
  useEffect(() => {
    if (isParkedAtStop) setHudCollapsed(true);
    else setHudCollapsed(false);
  }, [isParkedAtStop]);

  // Transition coordinator prevents flicker & rapid double clicks
  const [transition, setTransition] = useState<{
    active: boolean;
    styleType: ChapterMeta['transitionStyle'] | 'road-return';
    label?: string;
  }>({ active: false, styleType: 'midnight-still' });
  const transitionLockRef = useRef<boolean>(false);
  const roadProgressRef = useRef<number>(0.025);
  const driveInputRef = useRef({ forward: 0, steer: 0 });

  useEffect(() => {
    roadProgressRef.current = roadProgress;
  }, [roadProgress]);

  useEffect(() => {
    return () => {
      audioEngine.stop();
    };
  }, []);

  // Warm the next chapter's visual/audio metadata while the current chapter is open.
  useEffect(() => {
    if (activeChapter === null) return;
    const nextChapter = CHAPTERS.find((chapter) => chapter.id === activeChapter + 1);
    if (!nextChapter) return;

    const images: HTMLImageElement[] = [];
    nextChapter.assets.images.forEach((asset) => {
      const image = new Image();
      image.decoding = 'async';
      image.loading = 'eager';
      image.src = `${import.meta.env.BASE_URL}images/${asset}`;
      images.push(image);
    });

    const audioMetadata: HTMLAudioElement[] = [];
    nextChapter.assets.audio.forEach((asset) => {
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.src = `${import.meta.env.BASE_URL}${asset}`;
      audioMetadata.push(audio);
    });

    return () => {
      images.forEach((image) => { image.onload = null; image.onerror = null; });
      audioMetadata.forEach((audio) => { audio.pause(); audio.removeAttribute('src'); audio.load(); });
    };
  }, [activeChapter]);

  const toggleAudio = useCallback(() => {
    const next = audioEngine.toggle();
    setAudioOn(next);
  }, []);

  const navigateToChapter = useCallback(
    (id: ChapterId) => {
      if (transitionLockRef.current || id > unlockedThrough) return;
      const meta = CHAPTERS.find((c) => c.id === id);
      if (!meta) return;

      transitionLockRef.current = true;
      setJourneyPhase('transitioning');
      setIntroVisible(false);
      setShowEpilogue(false);
      audioEngine.setDucked(true);
      driveInputRef.current.forward = 0;
      driveInputRef.current.steer = 0;
      audioEngine.playSoftChime(392 + id * 42);

      // Update saved road position to the destination stop so returning to road lands parked right there
      setLastVisitedChapterId(id);
      setRoadProgress(meta.roadStop);
      roadProgressRef.current = meta.roadStop;

      // Chapter I should feel like arriving at a quiet memory, not being
      // swallowed by a dramatic full-screen curtain. Let its own book reveal
      // carry the moment; keep the other chapters' signature transitions.
      if (id === 1 || reducedMotion) {
        setActiveChapter(id);
        setJourneyPhase('reading');
        transitionLockRef.current = false;
        return;
      }

      setTransition({
        active: true,
        styleType: meta.transitionStyle,
        label: meta.title,
      });

      window.setTimeout(() => {
        setActiveChapter(id);
        setJourneyPhase('reading');
      }, 360);

      window.setTimeout(() => {
        setTransition((prev) => ({ ...prev, active: false }));
        transitionLockRef.current = false;
      }, 810);
    },
    [reducedMotion, unlockedThrough],
  );

  const returnToRoad = useCallback(() => {
    if (transitionLockRef.current) return;
    if (activeChapter !== null && activeChapter < 7) {
      setUnlockedThrough((current) => Math.max(current, (activeChapter + 1) as ChapterId) as ChapterId);
    }
    transitionLockRef.current = true;
    setShowEpilogue(false);
    setJourneyPhase('transitioning');
    audioEngine.playSoftChime(329.63);

    if (reducedMotion) {
      audioEngine.setDucked(false);
      setActiveChapter(null);
      setJourneyPhase('driving');
      transitionLockRef.current = false;
      return;
    }

    setTransition({
      active: true,
      styleType: 'road-return',
      label: 'Back on the road',
    });

    window.setTimeout(() => {
      audioEngine.setDucked(false);
      setActiveChapter(null);
      setJourneyPhase('driving');
    }, 360);

    window.setTimeout(() => {
      setTransition((prev) => ({ ...prev, active: false }));
      transitionLockRef.current = false;
    }, 810);
  }, [activeChapter, reducedMotion]);

  const handleStopClick = useCallback(
    (chapter: ChapterMeta) => {
      if (chapter.id > unlockedThrough) return;
      setIntroVisible(false);
      // If already parked right next to this stop, enter immediately; otherwise glide to it!
      if (isParkedAtStop && Math.abs(roadProgressRef.current - chapter.roadStop) < 0.032) {
        navigateToChapter(chapter.id);
      } else {
        setTargetProgress(chapter.roadStop);
      }
    },
    [navigateToChapter, unlockedThrough, isParkedAtStop],
  );

  const handleBeginJourney = useCallback(() => {
    // Start the first recording directly inside the user's click gesture.
    // The remaining chapter recordings advance automatically from the shared player.
    void playSoundtrack();
    // Begin at the road's starting point; let the driver choose when to accelerate.
    setIntroVisible(false);
    setTargetProgress(null);
    driveInputRef.current.forward = 0;
    driveInputRef.current.steer = 0;
  }, [playSoundtrack]);

  // Keyboard shortcut 'H' toggles Cinema/Zen HUD collapse on the road screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activeChapter !== null) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeChapter, introVisible]);

  const nextAutoDriveStop = CHAPTERS.find(
    (chapter) => chapter.id <= unlockedThrough && chapter.roadStop > roadProgress + 0.035,
  ) ?? null;

  // Press-and-hold mobile/mouse driving & steering helpers
  const setForwardHold = (val: number) => {
    setIntroVisible(false);
    setTargetProgress(null);
    driveInputRef.current.forward = val;
  };
  const setSteerHold = (val: number) => {
    setIntroVisible(false);
    driveInputRef.current.steer = val;
  };

  return (
    <main data-journey-phase={journeyPhase} data-active-chapter={activeChapter ?? undefined} className="relative h-full w-full overflow-hidden bg-[#080c14] text-[#eef4ff]">
      {/* Separate Full-Screen Chapter Universe OR Active 3D Arctic Road */}
      {activeChapter === null ? (
        <div className="relative h-full w-full">
          <ArcticRoadScene
            initialProgress={roadProgress}
            initialParkedChapterId={lastVisitedChapterId}
            targetProgress={targetProgress}
            onClearTarget={() => setTargetProgress(null)}
            onProgressChange={setRoadProgress}
            onNearbyChapterChange={(ch, parked) => {
              setNearbyChapter(ch);
              setIsParkedAtStop(parked);
            }}
            onEnterChapter={navigateToChapter}
            driveInputRef={driveInputRef}
            reducedMotion={reducedMotion}
            isTransitioning={transition.active}
            introVisible={introVisible}
          />

          {/* Subtle Top Wordmark & Quick Utility Bar (no backdrop-filter over WebGL!) */}
          <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 sm:px-8 py-5">
            <div className="pointer-events-auto flex items-center gap-3">
              <span className="font-display text-2xl sm:text-[26px] font-medium tracking-[0.06em] text-[#f2f6ff]">
                Skies
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={audioOn ? 'Mute ambient sound' : 'Play ambient sound'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/16 bg-[#050b1c]/82 text-[#e4ecff] transition-colors hover:border-white/30 hover:bg-[#0b1734]/90 cursor-pointer"
              >
                {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>
            </div>
          </header>

          {/* Dedicated first-screen showroom landing page. */}
          {introVisible && (
            <div className="absolute inset-0 z-30 flex items-center justify-center overflow-hidden bg-[#030712]">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(35,55,82,.38),transparent_60%),linear-gradient(180deg,#050a16_0%,#020611_100%)]" />
              <div className="pointer-events-none absolute inset-0 opacity-[.12]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)', backgroundSize: '86px 86px' }} />

              <section className="relative isolate h-full min-h-0 w-full overflow-hidden bg-[#07101f]">
                {/* Cinematic night-sky showroom atmosphere */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(104,137,169,.34),transparent_42%),radial-gradient(ellipse_at_46%_76%,rgba(72,102,132,.28),transparent_48%),linear-gradient(105deg,#081326_0%,#0b1a2c_48%,#050b18_100%)]" />
                <div className="pointer-events-none absolute inset-0 opacity-60 bg-[radial-gradient(ellipse_at_70%_18%,rgba(178,198,219,.18),transparent_28%),radial-gradient(ellipse_at_53%_42%,rgba(125,153,180,.13),transparent_35%)]" />
                <div className="pointer-events-none absolute left-[34%] top-[-22%] h-[78%] w-[24%] rotate-[17deg] bg-gradient-to-b from-white/15 via-white/[.035] to-transparent blur-2xl" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(180deg,transparent_0%,rgba(7,16,29,.32)_24%,rgba(3,8,17,.92)_100%)]" />
                <div className="pointer-events-none absolute inset-x-[25%] bottom-[11%] h-[2px] bg-gradient-to-r from-transparent via-[#9fb8d4]/35 to-transparent blur-sm" />

                {/* Oversized model mark behind the car */}
                <div aria-hidden="true" className="pointer-events-none absolute right-[7%] top-[4%] hidden select-none font-display text-[clamp(170px,25vw,390px)] sm:block leading-none tracking-[-.09em] text-[#9eb0c5]/[.17]">M5</div>

                {/* Keep the original static landing-page hero; the live BMW model belongs in the driving scene. */}
                <div className="pointer-events-none absolute bottom-[5%] right-[-12%] z-[2] flex h-[42%] w-[112%] items-end justify-center sm:bottom-[10%] sm:right-[1%] sm:h-[75%] sm:w-[66%] lg:right-[2%] lg:w-[65%]">
                  <img
                    src={`${import.meta.env.BASE_URL}bmw.webp`}
                    alt="BMW M5"
                    fetchPriority="high"
                    draggable={false}
                    className="h-full w-full object-contain object-bottom drop-shadow-[0_28px_32px_rgba(0,0,0,.58)]"
                  />
                </div>
                <div className="pointer-events-none absolute bottom-[10%] right-[12%] z-[1] h-[8%] w-[47%] rounded-[50%] bg-[#9cb4cf]/20 blur-2xl" />

                {/* Editorial copy column */}
                <div className="absolute left-[7%] top-[6%] z-10 w-[86%] max-w-[500px] animate-blur-in sm:left-[5.6%] sm:top-1/2 sm:w-[39%] sm:-translate-y-1/2 lg:left-[5.6%]">
                  <div className="mb-3 flex items-center gap-3 sm:mb-5 sm:gap-4">
                    <p className="text-[9px] font-semibold tracking-[.34em] text-[#dce4ee] sm:text-[10px]">A NEW YEAR&nbsp;&nbsp; A NEW DRIVE</p>
                    <span aria-hidden="true" className="flex h-[8px] w-[42px] -skew-x-[28deg] overflow-hidden">
                      <i className="w-1/3 bg-[#53a9df]" /><i className="w-1/3 bg-[#e9edf2]" /><i className="w-1/3 bg-[#d94b50]" />
                    </span>
                  </div>
                  <h1 className="font-display text-[clamp(44px,12vw,58px)] font-medium leading-[.92] tracking-[-.045em] text-[#f5f5f4] drop-shadow-[0_8px_30px_rgba(0,0,0,.5)] sm:text-7xl lg:text-[clamp(76px,6vw,104px)]">Skies</h1>
                  <p className="mt-2 max-w-[440px] font-display text-base italic leading-snug text-[#d5dce5] sm:mt-4 sm:text-2xl">One road. Seven little chapters. Our story.</p>
                  <div className="mt-4 h-px w-20 bg-gradient-to-r from-[#c8d5e3]/65 to-transparent sm:mt-7" />
                  <p className="mt-4 text-[9px] font-medium tracking-[.28em] text-[#c2ccda]/80 sm:mt-6 sm:text-[10px]">BMW G90 · M5</p>
                  <p className="mt-1.5 text-[9px] tracking-[.2em] text-[#c2ccda]/78 sm:mt-2 sm:text-[10px]">MATTE BLACK · READY WHEN YOU ARE</p>
                  <button
                    type="button"
                    onClick={handleBeginJourney}
                    className="pointer-events-auto mt-5 inline-flex items-center justify-center gap-4 rounded-full border border-white/75 bg-gradient-to-b from-[#fff] to-[#dce3eb] px-6 py-3.5 text-[10px] font-bold tracking-[.13em] text-[#182232] shadow-[0_8px_30px_rgba(207,222,239,.22)] transition-all duration-300 hover:scale-[1.035] hover:from-white hover:to-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:mt-8 sm:px-8 sm:py-[17px]"
                  >
                    <span>START OUR JOURNEY</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="pointer-events-none absolute bottom-[4.5%] left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap text-[8px] font-medium tracking-[.28em] text-[#b9c6d6]/70 sm:block sm:text-[9px]">SOME JOURNEYS ARE WORTH TAKING SLOWLY</div>
              </section>
            </div>
          )}

          {/* Unified bottom dock: all stop actions live in this one safe-area-aware stack. */}
          {!introVisible && (
          <div className="fixed inset-x-0 bottom-0 z-20 flex flex-col items-center px-3 pb-[max(16px,env(safe-area-inset-bottom))] pointer-events-none">
            {nearbyChapter && (
              <div className="pointer-events-auto mb-2 flex max-w-full flex-wrap items-center justify-center gap-2 animate-rise-fade">
                {!isParkedAtStop && (
                  <button
                    type="button"
                    onClick={() => setTargetProgress(nearbyChapter.roadStop)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/22 bg-[#060e24]/95 px-4 py-2.5 text-xs font-medium text-[#e4eeff] shadow-[0_14px_44px_rgba(0,0,0,0.5)] transition-colors hover:border-white/40 hover:bg-[#0c1b3e]/95 cursor-pointer whitespace-nowrap"
                  >
                    <span>Park Here</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleStopClick(nearbyChapter)}
                  className="inline-flex items-center gap-3 rounded-full border bg-[#060e24]/95 px-5 py-2.5 text-xs font-medium text-[#f4f8ff] shadow-[0_14px_44px_rgba(0,0,0,0.55)] transition-transform duration-200 hover:scale-[1.03] cursor-pointer whitespace-nowrap"
                  style={{ borderColor: `${nearbyChapter.accent}75` }}
                >
                  <span className="font-display text-sm italic" style={{ color: nearbyChapter.accent }}>{nearbyChapter.roman}</span>
                  <span>{isParkedAtStop ? `Parked · Visit ${nearbyChapter.title}` : `Visit ${nearbyChapter.title}`}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setHudCollapsed((v) => !v)}
              className="pointer-events-auto mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-[#050c1f]/86 px-3 py-1 text-[11px] font-medium text-[#c5d4ee] hover:text-white hover:border-white/28 transition-colors cursor-pointer"
              aria-expanded={!hudCollapsed}
            >
              {hudCollapsed ? (
                <>
                  <ChevronUp className="h-3 w-3" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            <div
              className={`pointer-events-auto w-full max-w-[920px] rounded-2xl border border-white/12 bg-[#030817]/[.97] backdrop-blur-md px-4 py-3 shadow-[0_20px_56px_rgba(0,0,0,0.72)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                hudCollapsed ? 'translate-y-[125%] opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
              }`}
            >
              {/* Chapter Stop Progress Track */}
              <div className="relative flex items-center justify-between gap-1 sm:gap-2 pb-2.5 border-b border-white/10">
                {/* Base & active track sharing exact inset bounds */}
                <div aria-hidden="true" className="absolute left-3 right-3 top-[11px] h-px bg-white/14">
                  <div
                    className="h-full bg-[#c7baff]/75 transition-all duration-200"
                    style={{ width: `${Math.min(100, Math.max(0, ((roadProgress - 0.025) / 0.915) * 100))}%` }}
                  />
                </div>

                {CHAPTERS.map((ch) => {
                  const locked = ch.id > unlockedThrough;
                  const isNear = nearbyChapter?.id === ch.id;
                  const passed = roadProgress >= ch.roadStop - 0.02;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleStopClick(ch)}
                      disabled={locked}
                      title={`${ch.stopLabel} · ${ch.title}`}
                      className="relative z-10 flex flex-col items-center gap-1.5 group cursor-pointer px-1"
                    >
                      <span
                        className="h-[11px] w-[11px] rounded-full border transition-all duration-200 group-hover:scale-125"
                        style={{
                          backgroundColor: locked ? '#0b1630' : isNear ? ch.accent : passed ? '#dce6ff' : '#0b1630',
                          borderColor: locked ? 'rgba(255,255,255,0.12)' : isNear ? '#ffffff' : passed ? ch.accent : 'rgba(255,255,255,0.28)',
                          boxShadow: isNear ? `0 0 12px ${ch.accent}` : 'none',
                        }}
                      />
                      <span
                        className={`hidden md:block text-[10px] tracking-[0.04em] whitespace-nowrap transition-colors ${
                          isNear ? 'text-white font-medium' : 'text-[#9eb0cf] group-hover:text-white'
                        }`}
                      >
                        {ch.roman} · {ch.title.split(' ').slice(0, 2).join(' ')}
                      </span>
                      <span
                        className={`md:hidden text-[10px] ${
                          isNear ? 'text-white font-medium' : 'text-[#9eb0cf]'
                        }`}
                      >
                        {ch.roman}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Drive Bar */}
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
                <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onPointerDown={() => setSteerHold(-1)}
                    onPointerUp={() => setSteerHold(0)}
                    onPointerLeave={() => setSteerHold(0)}
                    onPointerCancel={() => setSteerHold(0)}
                    aria-label="Steer left"
                    className="touch-none inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/14 bg-white/5 text-[#dfe9ff] hover:bg-white/12 transition-colors cursor-pointer select-none"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => setSteerHold(1)}
                    onPointerUp={() => setSteerHold(0)}
                    onPointerLeave={() => setSteerHold(0)}
                    onPointerCancel={() => setSteerHold(0)}
                    aria-label="Steer right"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/14 bg-white/5 text-[#dfe9ff] hover:bg-white/12 transition-colors cursor-pointer select-none"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => setForwardHold(-0.72)}
                    onPointerUp={() => setForwardHold(0)}
                    onPointerLeave={() => setForwardHold(0)}
                    onPointerCancel={() => setForwardHold(0)}
                    className="touch-none inline-flex items-center gap-1 rounded-full border border-white/14 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#d4e2fa] hover:bg-white/12 transition-colors cursor-pointer select-none whitespace-nowrap"
                    aria-label="Brake or reverse"
                  >
                    <span>Rev</span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => setForwardHold(1)}
                    onPointerUp={() => setForwardHold(0)}
                    onPointerLeave={() => setForwardHold(0)}
                    onPointerCancel={() => setForwardHold(0)}
                    className="touch-none inline-flex items-center gap-1.5 rounded-full border border-white/16 bg-white/6 px-3.5 py-1.5 text-xs font-medium text-[#edf3ff] hover:bg-white/12 transition-colors cursor-pointer select-none whitespace-nowrap"
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>Drive</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!nextAutoDriveStop) return;
                      setHudCollapsed(false);
                      setTargetProgress(nextAutoDriveStop.roadStop);
                    }}
                    disabled={!nextAutoDriveStop || targetProgress !== null}
                    aria-label="Auto-Drive to the next unlocked stop"
                    title={nextAutoDriveStop ? `Auto-Drive to ${nextAutoDriveStop.title}` : 'No unlocked stop ahead'}
                    className="inline-flex items-center gap-1 rounded-full border border-[#d9c8a0]/35 bg-[#d9c8a0]/10 px-2.5 py-1.5 text-[10px] sm:px-3 sm:text-xs font-medium text-[#f2e6c9] hover:bg-[#d9c8a0]/18 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                  >
                    <span className="sm:hidden">{targetProgress !== null ? 'Cruising' : 'Auto'}</span>
                    <span className="hidden sm:inline">{targetProgress !== null ? 'Cruising…' : 'Auto-Drive'}</span>
                  </button>

                </div>

                <span className="hidden sm:inline text-[11px] text-[#9ab0d2]">
                  W / ↑ drive · A / D steer · Click any stop
                </span>

                <span className="text-[11px] tabular-nums text-[#b5c7e4] shrink-0">
                  {Math.round(roadProgress * 100)}%
                </span>
              </div>
            </div>
          </div>
          )}
        </div>
      ) : activeChapter === 1 ? (
        <Chapter1Storybook
          data={story.chapter1}
          onReturnToRoad={returnToRoad}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 2 ? (
        <Chapter2Memories
          data={story.chapter2}
          onReturnToRoad={returnToRoad}
          onOpenEditor={() => {}}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 3 ? (
        <Chapter3Chaos
          onReturnToRoad={returnToRoad}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 4 ? (
        <Chapter4Moon
          data={story.chapter4}
          onReturnToRoad={returnToRoad}
          onOpenEditor={() => {}}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 5 ? (
        <Chapter5Eclipse
          data={story.chapter5}
          onReturnToRoad={returnToRoad}
          onOpenEditor={() => {}}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 6 ? (
        <Chapter6Promises
          data={story.chapter6}
          reducedMotion={reducedMotion}
          onReturnToRoad={returnToRoad}
          onOpenEditor={() => {}}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 7 && showEpilogue ? (
        <Chapter8Epilogue
          onReturnToRoad={returnToRoad}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : (
        <Chapter7Possibility
          data={story.chapter7}
          onReturnToRoad={returnToRoad}
          onContinueToEpilogue={() => {
            audioEngine.playSoftChime(784);
            setShowEpilogue(true);
            setJourneyPhase('reading');
          }}
          onOpenEditor={() => {}}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
          onPhaseChange={setJourneyPhase}
        />
      )}

      {/* Scene-Specific Cinematic Transition Overlay */}
      <TransitionCurtain
        active={transition.active}
        styleType={transition.styleType}
        label={transition.label}
      />

    </main>
  );
}
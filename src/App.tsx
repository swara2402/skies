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
  Compass,
  Play,
  Square,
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
import { TransitionCurtain } from './components/TransitionCurtain';
import { CHAPTERS } from './data/defaultStory';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useStoryStore } from './hooks/useStoryStore';
import type { ChapterId, ChapterMeta } from './types/story';
import { audioEngine } from './utils/audioEngine';
import { useSoundtrack } from './components/SoundtrackProvider';

export default function App() {
  const reducedMotion = useReducedMotion();
  const { story, updateStory } = useStoryStore();
  const { play: playSoundtrack } = useSoundtrack();

  const [activeChapter, setActiveChapter] = useState<ChapterId | null>(null);
  const [lastVisitedChapterId, setLastVisitedChapterId] = useState<ChapterId | null>(null);
  const [unlockedThrough, setUnlockedThrough] = useState<ChapterId>(1);
  const [roadProgress, setRoadProgress] = useState<number>(0.025);
  const [targetProgress, setTargetProgress] = useState<number | null>(null);
  const [nearbyChapter, setNearbyChapter] = useState<ChapterMeta | null>(null);
  const [isParkedAtStop, setIsParkedAtStop] = useState<boolean>(false);
  const [introVisible, setIntroVisible] = useState<boolean>(true);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [autoCruise, setAutoCruise] = useState<boolean>(false);
  const [audioOn, setAudioOn] = useState<boolean>(false);

  // Transition coordinator prevents flicker & rapid double clicks
  const [transition, setTransition] = useState<{
    active: boolean;
    styleType: ChapterMeta['transitionStyle'] | 'road-return';
    label?: string;
  }>({ active: false, styleType: 'midnight-still' });
  const transitionLockRef = useRef<boolean>(false);
  const roadProgressRef = useRef<number>(0.025);
  const driveInputRef = useRef({ forward: 0, steer: 0, autoCruise: false });

  useEffect(() => {
    roadProgressRef.current = roadProgress;
  }, [roadProgress]);

  useEffect(() => {
    driveInputRef.current.autoCruise = autoCruise;
  }, [autoCruise]);

  useEffect(() => {
    return () => {
      audioEngine.stop();
    };
  }, []);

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
      setIntroVisible(false);
      setAutoCruise(false);
      driveInputRef.current.forward = 0;
      driveInputRef.current.steer = 0;
      audioEngine.playSoftChime(392 + id * 42);

      // Update saved road position to the destination stop so returning to road lands parked right there
      setLastVisitedChapterId(id);
      setRoadProgress(meta.roadStop);
      roadProgressRef.current = meta.roadStop;

      if (reducedMotion) {
        setActiveChapter(id);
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
    audioEngine.playSoftChime(329.63);

    if (reducedMotion) {
      setActiveChapter(null);
      transitionLockRef.current = false;
      return;
    }

    setTransition({
      active: true,
      styleType: 'road-return',
      label: 'Back on the road',
    });

    window.setTimeout(() => {
      setActiveChapter(null);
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
      if (Math.abs(roadProgressRef.current - chapter.roadStop) < 0.032) {
        navigateToChapter(chapter.id);
      } else {
        setAutoCruise(false);
        setTargetProgress(chapter.roadStop);
      }
    },
    [navigateToChapter, unlockedThrough],
  );

  const handleBeginJourney = useCallback(() => {
    // Start the first recording directly inside the user's click gesture.
    // The remaining chapter recordings advance automatically from the shared player.
    void playSoundtrack();
    setIntroVisible(false);
    setTargetProgress(CHAPTERS[0].roadStop);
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

  // Press-and-hold mobile/mouse driving & steering helpers
  const setForwardHold = (val: number) => {
    setIntroVisible(false);
    setTargetProgress(null);
    setAutoCruise(false);
    driveInputRef.current.forward = val;
  };
  const setSteerHold = (val: number) => {
    setIntroVisible(false);
    driveInputRef.current.steer = val;
  };

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#040814] text-[#eef4ff]">
      {/* Separate Full-Screen Chapter Universe OR Active 3D Arctic Road */}
      {activeChapter === null ? (
        <div className="relative h-full w-full">
          {introVisible ? (
            <div className="absolute inset-0 bg-[#050812]" />
          ) : (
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
              introVisible={false}
            />
          )}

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
            <div className="absolute inset-0 z-30 flex items-center justify-center overflow-hidden bg-[#030712] px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(35,55,82,.38),transparent_60%),linear-gradient(180deg,#050a16_0%,#020611_100%)]" />
              <div className="pointer-events-none absolute inset-0 opacity-[.12]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)', backgroundSize: '86px 86px' }} />

              <section className="relative isolate h-[min(82vh,820px)] min-h-[540px] w-full max-w-[1600px] overflow-hidden rounded-[22px] border border-[#a8b9d0]/30 bg-[#07101f] shadow-[0_32px_110px_rgba(0,0,0,.68)] sm:rounded-[30px]">
                {/* Cinematic night-sky showroom atmosphere */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(104,137,169,.34),transparent_42%),radial-gradient(ellipse_at_46%_76%,rgba(72,102,132,.28),transparent_48%),linear-gradient(105deg,#081326_0%,#0b1a2c_48%,#050b18_100%)]" />
                <div className="pointer-events-none absolute inset-0 opacity-60 bg-[radial-gradient(ellipse_at_70%_18%,rgba(178,198,219,.18),transparent_28%),radial-gradient(ellipse_at_53%_42%,rgba(125,153,180,.13),transparent_35%)]" />
                <div className="pointer-events-none absolute left-[34%] top-[-22%] h-[78%] w-[24%] rotate-[17deg] bg-gradient-to-b from-white/15 via-white/[.035] to-transparent blur-2xl" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(180deg,transparent_0%,rgba(7,16,29,.32)_24%,rgba(3,8,17,.92)_100%)]" />
                <div className="pointer-events-none absolute inset-x-[25%] bottom-[11%] h-[2px] bg-gradient-to-r from-transparent via-[#9fb8d4]/35 to-transparent blur-sm" />

                {/* Oversized model mark behind the car */}
                <div aria-hidden="true" className="pointer-events-none absolute right-[7%] top-[4%] select-none font-display text-[clamp(170px,25vw,390px)] leading-none tracking-[-.09em] text-[#9eb0c5]/[.17]">M5</div>

                {/* Supplied BMW image is the hero; keep it independent of the copy column. */}
                <div className="pointer-events-none absolute bottom-[12%] right-[-1%] z-[2] flex h-[68%] w-[68%] items-end justify-center sm:bottom-[10%] sm:right-[1%] sm:h-[75%] sm:w-[66%] lg:right-[2%] lg:w-[65%]">
                  <img
                    src={`${import.meta.env.BASE_URL}bmw.webp`}
                    alt="BMW M5"
                    draggable={false}
                    className="h-full w-full object-contain object-bottom drop-shadow-[0_28px_32px_rgba(0,0,0,.58)]"
                  />
                </div>
                <div className="pointer-events-none absolute bottom-[10%] right-[12%] z-[1] h-[8%] w-[47%] rounded-[50%] bg-[#9cb4cf]/20 blur-2xl" />

                {/* Editorial copy column */}
                <div className="absolute left-[5.5%] top-1/2 z-10 w-[43%] max-w-[500px] -translate-y-1/2 animate-blur-in sm:left-[5.6%] sm:w-[39%] lg:left-[5.6%]">
                  <div className="mb-5 flex items-center gap-4">
                    <p className="text-[9px] font-semibold tracking-[.34em] text-[#dce4ee] sm:text-[10px]">A NEW YEAR&nbsp;&nbsp; A NEW DRIVE</p>
                    <span aria-hidden="true" className="flex h-[8px] w-[42px] -skew-x-[28deg] overflow-hidden">
                      <i className="w-1/3 bg-[#53a9df]" /><i className="w-1/3 bg-[#e9edf2]" /><i className="w-1/3 bg-[#d94b50]" />
                    </span>
                  </div>
                  <h1 className="font-display text-6xl font-medium leading-[.95] tracking-[-.045em] text-[#f5f5f4] drop-shadow-[0_8px_30px_rgba(0,0,0,.5)] sm:text-7xl lg:text-[clamp(76px,6vw,104px)]">Skies</h1>
                  <p className="mt-4 max-w-[440px] font-display text-lg italic leading-snug text-[#d5dce5] sm:text-2xl">One road. Seven little chapters. Our story.</p>
                  <div className="mt-7 h-px w-20 bg-gradient-to-r from-[#c8d5e3]/65 to-transparent" />
                  <p className="mt-6 text-[9px] font-medium tracking-[.28em] text-[#c2ccda]/70 sm:text-[10px]">BMW G90 · M5</p>
                  <p className="mt-2 text-[9px] tracking-[.2em] text-[#c2ccda]/65 sm:text-[10px]">MATTE BLACK · READY WHEN YOU ARE</p>
                  <button
                    type="button"
                    onClick={handleBeginJourney}
                    className="pointer-events-auto mt-8 inline-flex items-center justify-center gap-4 rounded-full border border-white/75 bg-gradient-to-b from-[#fff] to-[#dce3eb] px-7 py-4 text-[10px] font-bold tracking-[.13em] text-[#182232] shadow-[0_8px_30px_rgba(207,222,239,.22)] transition-all duration-300 hover:scale-[1.035] hover:from-white hover:to-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-8 sm:py-[17px]"
                  >
                    <span>START OUR JOURNEY</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="pointer-events-none absolute bottom-[4.5%] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap text-[8px] font-medium tracking-[.28em] text-[#b9c6d6]/55 sm:text-[9px]">SOME JOURNEYS ARE WORTH TAKING SLOWLY · ✦</div>
                <div aria-hidden="true" className="pointer-events-none absolute bottom-[2.5%] right-[5%] z-10 text-5xl text-[#d8e1ed]/85">✦</div>
              </section>
            </div>
          )}

          {/* Contextual Approach / Park / Visit Destination Actions */}
          {nearbyChapter && !introVisible && (
            <div
              className="fixed left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 animate-rise-fade"
              style={{ bottom: hudCollapsed ? '52px' : '122px' }}
            >
              {!isParkedAtStop && (
                <button
                  type="button"
                  onClick={() => {
                    setAutoCruise(false);
                    setTargetProgress(nearbyChapter.roadStop);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/22 bg-[#060e24]/90 px-4 py-2.5 text-xs font-medium text-[#e4eeff] shadow-[0_14px_44px_rgba(0,0,0,0.5)] transition-colors hover:border-white/40 hover:bg-[#0c1b3e]/95 cursor-pointer whitespace-nowrap"
                >
                  <span>Park Here</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateToChapter(nearbyChapter.id)}
                className="inline-flex items-center gap-3 rounded-full border bg-[#060e24]/92 px-5 py-2.5 text-xs font-medium text-[#f4f8ff] shadow-[0_14px_44px_rgba(0,0,0,0.55)] transition-transform duration-200 hover:scale-[1.03] cursor-pointer whitespace-nowrap"
                style={{ borderColor: `${nearbyChapter.accent}75` }}
              >
                <span className="font-display text-sm italic" style={{ color: nearbyChapter.accent }}>
                  {nearbyChapter.roman}
                </span>
                <span>{isParkedAtStop ? `Parked · Visit ${nearbyChapter.title}` : `Visit ${nearbyChapter.title}`}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Unified Collapsible Bottom Dock (solid/translucent rgba, zero backdrop-filter over WebGL!) */}
          {!introVisible && <div className="fixed inset-x-0 bottom-0 z-20 flex flex-col items-center pb-4 px-3 pointer-events-none">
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
              className={`pointer-events-auto w-full max-w-[920px] rounded-2xl border border-white/12 bg-[#050c1f]/88 px-4 py-3 shadow-[0_20px_56px_rgba(0,0,0,0.58)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                hudCollapsed ? 'translate-y-[125%] opacity-0 pointer-events-none h-0 py-0 overflow-hidden' : 'translate-y-0 opacity-100'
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
                      title={`${ch.roman}. ${ch.title}`}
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
              <div className="mt-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onPointerDown={() => setSteerHold(-1)}
                    onPointerUp={() => setSteerHold(0)}
                    onPointerLeave={() => setSteerHold(0)}
                    onPointerCancel={() => setSteerHold(0)}
                    aria-label="Steer left"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/14 bg-white/5 text-[#dfe9ff] hover:bg-white/12 transition-colors cursor-pointer select-none"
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
                    className="inline-flex items-center gap-1 rounded-full border border-white/14 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#d4e2fa] hover:bg-white/12 transition-colors cursor-pointer select-none whitespace-nowrap"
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
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/16 bg-white/6 px-3.5 py-1.5 text-xs font-medium text-[#edf3ff] hover:bg-white/12 transition-colors cursor-pointer select-none whitespace-nowrap"
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>Drive</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisible(false);
                      setTargetProgress(null);
                      setAutoCruise((c) => !c);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      autoCruise
                        ? 'border-[#7be8cb]/55 bg-[#7be8cb]/16 text-[#ecfffa]'
                        : 'border-white/14 text-[#c2d2ec] hover:text-white hover:bg-white/8'
                    }`}
                  >
                    {autoCruise ? (
                      <>
                        <Square className="h-3 w-3" aria-hidden="true" />
                        <span>Pause Cruise</span>
                      </>
                    ) : (
                      <>
                        <Compass className="h-3 w-3" aria-hidden="true" />
                        <span>Auto-Drive</span>
                      </>
                    )}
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
          </div>}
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
      ) : (
        <Chapter7Possibility
          data={story.chapter7}
          onReturnToRoad={returnToRoad}
          onOpenEditor={() => {}}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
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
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
  PenLine,
  Play,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ArcticRoadScene } from './components/ArcticRoadScene';
import { Chapter1Storybook } from './components/chapters/Chapter1Storybook';
import { Chapter2Memories } from './components/chapters/Chapter2Memories';
import { Chapter3Constellations } from './components/chapters/Chapter3Constellations';
import { Chapter4Moon } from './components/chapters/Chapter4Moon';
import { Chapter5Eclipse } from './components/chapters/Chapter5Eclipse';
import { Chapter6Promises } from './components/chapters/Chapter6Promises';
import { Chapter7Possibility } from './components/chapters/Chapter7Possibility';
import { StoryEditorDrawer } from './components/StoryEditorDrawer';
import { TransitionCurtain } from './components/TransitionCurtain';
import { CHAPTERS } from './data/defaultStory';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useStoryStore } from './hooks/useStoryStore';
import type { ChapterId, ChapterMeta } from './types/story';
import { audioEngine } from './utils/audioEngine';

export default function App() {
  const reducedMotion = useReducedMotion();
  const { story, updateStory, resetStory, importStoryJson, storageWarning } = useStoryStore();

  const [activeChapter, setActiveChapter] = useState<ChapterId | null>(null);
  const [lastVisitedChapterId, setLastVisitedChapterId] = useState<ChapterId | null>(null);
  const [roadProgress, setRoadProgress] = useState<number>(0.025);
  const [targetProgress, setTargetProgress] = useState<number | null>(null);
  const [nearbyChapter, setNearbyChapter] = useState<ChapterMeta | null>(null);
  const [isParkedAtStop, setIsParkedAtStop] = useState<boolean>(false);
  const [introVisible, setIntroVisible] = useState<boolean>(true);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [autoCruise, setAutoCruise] = useState<boolean>(false);
  const [audioOn, setAudioOn] = useState<boolean>(false);
  const [editorOpen, setEditorOpen] = useState<boolean>(false);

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
      if (transitionLockRef.current) return;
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
    [reducedMotion],
  );

  const returnToRoad = useCallback(() => {
    if (transitionLockRef.current) return;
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
  }, [reducedMotion]);

  const handleStopClick = useCallback(
    (chapter: ChapterMeta) => {
      setIntroVisible(false);
      // If already parked right next to this stop, enter immediately; otherwise glide to it!
      if (Math.abs(roadProgressRef.current - chapter.roadStop) < 0.032) {
        navigateToChapter(chapter.id);
      } else {
        setAutoCruise(false);
        setTargetProgress(chapter.roadStop);
      }
    },
    [navigateToChapter],
  );

  const handleBeginJourney = useCallback(() => {
    setIntroVisible(false);
    setTargetProgress(CHAPTERS[0].roadStop);
  }, []);

  // Keyboard shortcut 'H' toggles Cinema/Zen HUD collapse on the road screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activeChapter !== null || editorOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((v) => !v);
      }
      if (introVisible && (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W')) {
        setIntroVisible(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeChapter, editorOpen, introVisible]);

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
                onClick={() => setEditorOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/16 bg-[#050b1c]/82 px-3.5 py-2 text-xs font-medium text-[#e4ecff] transition-colors hover:border-white/30 hover:bg-[#0b1734]/90 cursor-pointer whitespace-nowrap"
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Story Editor</span>
              </button>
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

          {/* Serene Opening Title Overlay directly over live 3D highway */}
          {introVisible && (
            <div className="pointer-events-none absolute inset-x-0 top-[18%] sm:top-[20%] z-20 flex flex-col items-center px-6 text-center animate-blur-in">
              <p className="text-xs tracking-[0.2em] text-[#c7d7f4]/80">Seven chapters along a northern road</p>
              <h1 className="font-display mt-3 text-5xl sm:text-7xl font-medium tracking-tight text-[#f6f9ff] drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
                Skies
              </h1>
              <button
                type="button"
                onClick={handleBeginJourney}
                className="pointer-events-auto mt-7 inline-flex items-center gap-2.5 rounded-full border border-[#dbe8ff]/35 bg-[#07112a]/84 px-6 py-3 text-xs font-medium tracking-[0.06em] text-[#f5f8ff] shadow-[0_12px_40px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#dbe8ff]/65 hover:bg-[#0d1c42]/92 cursor-pointer"
              >
                <span>Begin the Journey</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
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
          <div className="fixed inset-x-0 bottom-0 z-20 flex flex-col items-center pb-4 px-3 pointer-events-none">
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
                  const isNear = nearbyChapter?.id === ch.id;
                  const passed = roadProgress >= ch.roadStop - 0.02;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleStopClick(ch)}
                      title={`${ch.roman}. ${ch.title}`}
                      className="relative z-10 flex flex-col items-center gap-1.5 group cursor-pointer px-1"
                    >
                      <span
                        className="h-[11px] w-[11px] rounded-full border transition-all duration-200 group-hover:scale-125"
                        style={{
                          backgroundColor: isNear ? ch.accent : passed ? '#dce6ff' : '#0b1630',
                          borderColor: isNear ? '#ffffff' : passed ? ch.accent : 'rgba(255,255,255,0.28)',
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
          </div>
        </div>
      ) : activeChapter === 1 ? (
        <Chapter1Storybook
          data={story.chapter1}
          onReturnToRoad={returnToRoad}
          onSelectChapter={navigateToChapter}
          onOpenEditor={() => setEditorOpen(true)}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 2 ? (
        <Chapter2Memories
          data={story.chapter2}
          onReturnToRoad={returnToRoad}
          onSelectChapter={navigateToChapter}
          onOpenEditor={() => setEditorOpen(true)}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 3 ? (
        <Chapter3Constellations
          data={story.chapter3}
          onUpdateConstellationTitle={(id, title) =>
            updateStory((prev) => ({
              ...prev,
              chapter3: {
                ...prev.chapter3,
                constellations: prev.chapter3.constellations.map((c) =>
                  c.id === id ? { ...c, title } : c,
                ),
              },
            }))
          }
          onReturnToRoad={returnToRoad}
          onSelectChapter={navigateToChapter}
          onOpenEditor={() => setEditorOpen(true)}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 4 ? (
        <Chapter4Moon
          data={story.chapter4}
          onReturnToRoad={returnToRoad}
          onSelectChapter={navigateToChapter}
          onOpenEditor={() => setEditorOpen(true)}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 5 ? (
        <Chapter5Eclipse
          data={story.chapter5}
          onReturnToRoad={returnToRoad}
          onSelectChapter={navigateToChapter}
          onOpenEditor={() => setEditorOpen(true)}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : activeChapter === 6 ? (
        <Chapter6Promises
          data={story.chapter6}
          reducedMotion={reducedMotion}
          onReturnToRoad={returnToRoad}
          onSelectChapter={navigateToChapter}
          onOpenEditor={() => setEditorOpen(true)}
          audioOn={audioOn}
          onToggleAudio={toggleAudio}
        />
      ) : (
        <Chapter7Possibility
          data={story.chapter7}
          onUpdateResponse={(choice, note) =>
            updateStory((prev) => ({
              ...prev,
              chapter7: {
                ...prev.chapter7,
                selectedResponse: choice,
                personalReply: note,
              },
            }))
          }
          onReturnToRoad={returnToRoad}
          onSelectChapter={navigateToChapter}
          onOpenEditor={() => setEditorOpen(true)}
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

      {/* Personal Story Editor Drawer */}
      <StoryEditorDrawer
        open={editorOpen}
        initialChapter={activeChapter ?? nearbyChapter?.id ?? 1}
        story={story}
        storageWarning={storageWarning}
        onClose={() => setEditorOpen(false)}
        onUpdateStory={updateStory}
        onResetStory={resetStory}
        onImportJson={importStoryJson}
      />
    </main>
  );
}

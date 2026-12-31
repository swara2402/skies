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
  const [heroPointer, setHeroPointer] = useState({ x: 0, y: 0 });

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
            <div className="absolute inset-0 z-30 overflow-hidden bg-[#030611]">
              <section
                className="relative isolate h-full min-h-0 w-full overflow-hidden bg-[#050a16]"
                onPointerMove={(event) => {
                  if (reducedMotion || event.pointerType === 'touch') return;
                  const bounds = event.currentTarget.getBoundingClientRect();
                  setHeroPointer({
                    x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
                    y: ((event.clientY - bounds.top) / bounds.height - 0.5) * 2,
                  });
                }}
                onPointerLeave={() => setHeroPointer({ x: 0, y: 0 })}
              >
                <style>{`
                  @keyframes skies-bg-drift {
                    0% { transform: scale(1.025) translate3d(-.5%,0,0); }
                    100% { transform: scale(1.085) translate3d(.7%,-.6%,0); }
                  }
                  @keyframes skies-mist-drift {
                    0% { transform: translate3d(-8%, 0, 0); opacity: 0; }
                    18% { opacity: .48; }
                    78% { opacity: .28; }
                    100% { transform: translate3d(12%, -7%, 0); opacity: 0; }
                  }
                  @keyframes skies-snow-fall {
                    0% { transform: translate3d(0,-8vh,0); opacity: 0; }
                    12% { opacity: .68; }
                    88% { opacity: .42; }
                    100% { transform: translate3d(-3vw,108vh,0); opacity: 0; }
                  }
                  @keyframes skies-aurora-breathe {
                    0%,100% { opacity: .28; transform: translate3d(-1.5%,0,0) scale(1); }
                    50% { opacity: .52; transform: translate3d(1.5%,-1%,0) scale(1.04); }
                  }
                  @keyframes skies-reflection {

                    0% { transform: translateX(-115%) skewX(-18deg); opacity: 0; }
                    18% { opacity: .16; }
                    62% { opacity: .11; }
                    100% { transform: translateX(145%) skewX(-18deg); opacity: 0; }
                  }
                  @media (prefers-reduced-motion: reduce) {
                    .skies-bg-drift, .skies-mist, .skies-reflection, .skies-snow, .skies-aurora { animation: none !important; }
                  }
                `}</style>
                {/* Quiet, natural motion in the night sky — the car itself stays still. */}
                <div aria-hidden="true" className="skies-aurora pointer-events-none absolute -top-[24%] right-[-8%] h-[78%] w-[78%] rounded-full bg-[radial-gradient(ellipse,rgba(133,190,224,.38),rgba(105,153,205,.19)_38%,transparent_72%)] blur-3xl" style={{ animation: reducedMotion ? "none" : "skies-aurora-breathe 18s ease-in-out infinite" }} />
                <div aria-hidden="true" className="skies-snow pointer-events-none absolute inset-0 z-[4] opacity-70" style={{ backgroundImage: "radial-gradient(1.2px 1.2px at 7% 13%,rgba(239,246,255,.8) 50%,transparent 100%),radial-gradient(1px 1px at 19% 62%,rgba(221,235,255,.7) 50%,transparent 100%),radial-gradient(1.5px 1.5px at 38% 31%,rgba(245,249,255,.75) 50%,transparent 100%),radial-gradient(1px 1px at 58% 77%,rgba(225,237,255,.65) 50%,transparent 100%),radial-gradient(1.2px 1.2px at 74% 21%,rgba(244,248,255,.8) 50%,transparent 100%),radial-gradient(1px 1px at 91% 53%,rgba(223,236,255,.65) 50%,transparent 100%)", backgroundSize: "310px 260px", animation: reducedMotion ? "none" : "skies-snow-fall 24s linear infinite" }} />
                {/* Deep alpine-night atmosphere */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse at 78% 45%,rgba(205,158,168,.24),transparent 34%),radial-gradient(ellipse_at_72%_43%,rgba(116,165,211,.42),transparent_39%),radial-gradient(ellipse at 20% 75%,rgba(115,95,151,.29),transparent 42%),linear-gradient(112deg,#080e1c 0%,#101d31 48%,#040812 100%)]" />
                {/* Soft-focus alpine BMW atmosphere from the visual reference; the crisp bmw.webp remains the hero car. */}
                <div aria-hidden="true" className="skies-bg-drift pointer-events-none absolute inset-[-2%] z-[1] overflow-hidden" style={{ animation: reducedMotion ? "none" : "skies-bg-drift 28s ease-in-out infinite alternate" }}>
                  <img
                    src="https://raw.githubusercontent.com/swara2402/ui_new/main/src/assets/images/hero_m5_midnight_1798723128614.jpg"
                    alt=""
                    draggable={false}
                    className="h-full w-full object-cover object-[68%_54%] opacity-100 saturate-[1.22] brightness-[1.08] contrast-[1.08]"
                    style={{
                      transform: `scale(1.055) translate3d(${heroPointer.x * -7}px, ${heroPointer.y * -4}px, 0)`,
                      transition: "transform 1100ms cubic-bezier(.2,.8,.2,1)",
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#070d1b]/34 via-[#0b1424]/[.025] to-transparent" />
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] opacity-70" style={{ background: `radial-gradient(560px circle at ${50 + heroPointer.x * 18}% ${42 + heroPointer.y * 18}%, rgba(190,222,255,.22), transparent 68%)`, transition: "background 450ms ease-out" }} />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: 'radial-gradient(1px 1px at 12% 18%,rgba(255,255,255,.9),transparent),radial-gradient(1px 1px at 31% 67%,rgba(190,211,255,.8),transparent),radial-gradient(1.5px 1.5px at 68% 17%,rgba(255,255,255,.9),transparent),radial-gradient(1px 1px at 88% 72%,rgba(210,225,255,.8),transparent),radial-gradient(1px 1px at 53% 84%,rgba(255,255,255,.65),transparent)' }} />
                <div aria-hidden="true" className="pointer-events-none absolute -right-[12%] top-[-28%] h-[90%] w-[58%] rotate-[22deg] bg-gradient-to-b from-[#c7d9f4]/[.12] via-[#9bb5dc]/[.035] to-transparent blur-3xl" />
                <div aria-hidden="true" className="pointer-events-none absolute left-[36%] top-[-15%] h-[88%] w-[13%] rotate-[19deg] bg-gradient-to-b from-white/[.10] via-white/[.025] to-transparent blur-2xl" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-[#02050c] via-[#050a15]/80 to-transparent" />
                <div aria-hidden="true" className="pointer-events-none absolute bottom-[9%] right-[5%] h-[2px] w-[66%] bg-gradient-to-r from-transparent via-[#a9c7ed]/40 to-transparent blur-[2px]" />

                {/* Oversized model lettering sits behind the real car */}
                <div aria-hidden="true" className="pointer-events-none absolute right-[4%] top-[2%] hidden select-none font-display text-[clamp(190px,27vw,430px)] font-medium leading-none tracking-[-.11em] text-[#d5e4fb]/[.22] sm:block" style={{ transform: `translate3d(${heroPointer.x * -9}px, ${heroPointer.y * -6}px, 0)`, transition: "transform 700ms cubic-bezier(.2,.8,.2,1)" }}>M5</div>
                <div aria-hidden="true" className="pointer-events-none absolute right-[7%] top-[27%] hidden h-[48vw] max-h-[560px] w-[48vw] max-w-[560px] rounded-full border border-[#b9c9e2]/[.09] sm:block" />
                <div aria-hidden="true" className="pointer-events-none absolute right-[13%] top-[34%] hidden h-[36vw] max-h-[420px] w-[36vw] max-w-[420px] rounded-full border border-[#b9c9e2]/[.06] sm:block" />

                {/* Keep the real BMW hero image still; let the alpine atmosphere move around it. */}
                <div className="pointer-events-none absolute bottom-[5%] right-[-12%] z-[2] flex h-[42%] w-[112%] items-end justify-center sm:bottom-[10%] sm:right-[1%] sm:h-[75%] sm:w-[66%] lg:right-[2%] lg:w-[65%]">
                  <div
                    className="relative h-full w-full"
                    style={{
                      transform: `translate3d(${heroPointer.x * 5}px, ${heroPointer.y * -3}px, 0) scale(1.015)`,
                      transition: "transform 900ms cubic-bezier(.2,.8,.2,1)",
                      willChange: "transform",
                    }}
                  >
                    <img
                      src={`${import.meta.env.BASE_URL}bmw.webp`}
                      alt="BMW M5"
                      fetchPriority="high"
                      draggable={false}
                      className="h-full w-full object-contain object-bottom drop-shadow-[0_34px_46px_rgba(0,0,0,.72)]"
                    />
                    <div aria-hidden="true" className="skies-reflection absolute inset-[12%_5%_8%] overflow-hidden opacity-70" style={{ maskImage: "linear-gradient(105deg, transparent 5%, black 30%, black 70%, transparent 95%)" }}>
                      <div className="skies-reflection absolute -left-[30%] top-0 h-full w-[34%] bg-gradient-to-r from-transparent via-[#dceaff]/65 to-transparent blur-xl" style={{ animation: reducedMotion ? "none" : "skies-reflection 14s ease-in-out infinite" }} />
                    </div>
                  </div>
                </div>
                <div aria-hidden="true" className="skies-mist pointer-events-none absolute bottom-[18%] right-[-8%] z-[3] h-[19%] w-[76%] rounded-full bg-gradient-to-r from-transparent via-[#c9def8]/[.2] to-transparent blur-2xl" style={{ animation: reducedMotion ? "none" : "skies-mist-drift 19s ease-in-out infinite alternate" }} />
                <div aria-hidden="true" className="pointer-events-none absolute bottom-[8%] right-[9%] z-[2] h-[10%] w-[52%] rounded-[50%] bg-[#a9c9f5]/[.22] blur-[34px]" />
                <div aria-hidden="true" className="pointer-events-none absolute bottom-[10%] right-[12%] z-[1] h-[8%] w-[47%] rounded-[50%] bg-[#b9d7ff]/35 blur-3xl" />

                {/* More intentional editorial welcome */}
                <div className="absolute left-[7%] top-[7%] z-10 w-[86%] max-w-[540px] animate-blur-in sm:left-[6.2%] sm:top-1/2 sm:w-[42%] sm:-translate-y-1/2 lg:left-[7.2%]">
                  <div className="mb-5 flex items-center gap-3 sm:mb-7">
                    <span className="h-px w-9 bg-[#c8d8ef]/70" />
                    <p className="text-[9px] font-semibold uppercase tracking-[.34em] text-[#dce8fa]/85 sm:text-[10px]">A New Year · A New Drive</p>
                    <span aria-hidden="true" className="text-[10px] text-[#b7c9e6]">✦</span>
                  </div>
                  <p className="mb-2 text-[9px] font-medium uppercase tracking-[.38em] text-[#9eafc9] sm:text-[10px]">A little journey made for you</p>
                  <h1 className="font-display text-[clamp(64px,14vw,86px)] font-medium leading-[.78] tracking-[-.065em] text-[#fbf8f1] drop-shadow-[0_12px_38px_rgba(0,0,0,.5)] sm:text-[clamp(92px,8.8vw,132px)]">Skies<span className="text-[#b8c8e1]">.</span></h1>
                  <p className="mt-5 max-w-[420px] font-display text-lg italic leading-snug text-[#e1e7f1]/90 sm:mt-7 sm:text-[27px]">For every little moment that made the journey ours.</p>
                  <div className="mt-6 flex items-center gap-3 sm:mt-9">
                    <span className="h-px w-12 bg-gradient-to-r from-[#d8e4f4]/70 to-transparent" />
                    <span className="text-[9px] font-medium uppercase tracking-[.3em] text-[#b7c7df]/75">Seven chapters · One last page · Endless skies</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleBeginJourney}
                    className="pointer-events-auto group mt-8 inline-flex items-center gap-7 rounded-full border border-[#f3d9bd]/75 bg-gradient-to-b from-[#fff3e7] via-[#ead6c4] to-[#c9b5aa] px-7 py-4 text-[10px] font-bold uppercase tracking-[.2em] text-[#211923] shadow-[0_12px_42px_rgba(226,185,170,.24),0_0_34px_rgba(231,192,183,.12)] transition-all duration-500 hover:scale-[1.045] hover:shadow-[0_18px_58px_rgba(226,185,170,.38)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-9 sm:py-[18px]"
                  >
                    <span>Start the journey</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </button>
                  <p className="mt-5 text-[8px] font-medium uppercase tracking-[.28em] text-[#aebdd3]/55 sm:mt-7 sm:text-[9px]">BMW G90 · M5 · Matte Black</p>
                </div>

                <div className="pointer-events-none absolute bottom-[4.5%] left-1/2 z-10 hidden -translate-x-1/2 items-center gap-3 whitespace-nowrap text-[8px] font-medium uppercase tracking-[.32em] text-[#c2cde0]/65 sm:flex sm:text-[9px]">
                  <span className="h-px w-8 bg-[#c2cde0]/30" />
                  Some journeys are worth taking slowly
                  <span className="h-px w-8 bg-[#c2cde0]/30" />
                </div>
              </section>
            </div>
          )}

          {/* The road's true ending: Chapter VIII waits at the physical dead end, beyond the final letter stop. */}
          {!introVisible && unlockedThrough >= 7 && roadProgress >= 0.965 && (
            <div className="pointer-events-none absolute inset-0 z-[24] flex items-end justify-center px-5 pb-[max(7.5rem,env(safe-area-inset-bottom))] sm:items-center sm:pb-0">
              <div className="pointer-events-auto w-full max-w-xl animate-rise-fade text-center">
                <div className="mx-auto mb-4 flex items-center justify-center gap-3 text-[9px] font-medium uppercase tracking-[.34em] text-[#e7d5c9]/75">
                  <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#e7d5c9]/55" />
                  The end of the road
                  <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#e7d5c9]/55" />
                </div>
                <h2 className="font-display text-4xl italic leading-tight text-[#fff7ef] drop-shadow-[0_4px_24px_rgba(0,0,0,.8)] sm:text-6xl">Some memories are worth<br className="hidden sm:block" /> taking home.</h2>
                <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#e4dce5]/85 sm:text-sm">The road ends here. But there are a few more little moments waiting.</p>
                <button type="button" onClick={() => { audioEngine.playSoftChime(784); setShowEpilogue(true); setActiveChapter(7); setJourneyPhase('reading'); }}
                  className="group mt-6 inline-flex min-h-12 items-center gap-3 rounded-full border border-[#f0d9c3]/65 bg-[linear-gradient(135deg,#fff1e3_0%,#ead2c4_55%,#c7a9a5_100%)] px-7 py-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#211923] shadow-[0_12px_42px_rgba(0,0,0,.5),0_0_32px_rgba(230,190,174,.18)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_52px_rgba(0,0,0,.52),0_0_42px_rgba(230,190,174,.28)]">
                  <span>Discover the last memories</span><ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </button>
              </div>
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
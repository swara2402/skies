import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MailOpen, Music2, Pause, Play, RotateCcw } from 'lucide-react';
import type { ChapterId, SkiesStoryData } from '../../types/story';
import { ChapterChrome } from './ChapterChrome';

interface Chapter7PossibilityProps {
  data: SkiesStoryData['chapter7'];
  onReturnToRoad: () => void;
  onContinueToEpilogue: () => void;
  onOpenEditor: () => void;
  audioOn: boolean;
  onToggleAudio: () => void;
  onPhaseChange?: (phase: 'reading' | 'sealing') => void;
}

type EnvelopeStage = 'sealed' | 'unsealing' | 'flap' | 'sliding' | 'reading' | 'folding';

export function Chapter7Possibility({
  data,
  onReturnToRoad,
  onContinueToEpilogue,
  onOpenEditor,
  audioOn,
  onToggleAudio,
  onPhaseChange,
}: Chapter7PossibilityProps) {
  const [stage, setStage] = useState<EnvelopeStage>('sealed');
  const [showQuestion, setShowQuestion] = useState(false);
  const [songPlaying, setSongPlaying] = useState(false);
  const [songFinished, setSongFinished] = useState(false);
  const [showSongLyrics, setShowSongLyrics] = useState(false);
  const songRef = useRef<HTMLAudioElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const letterViewportRef = useRef<HTMLDivElement | null>(null);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const openEnvelope = () => {
    if (stage !== 'sealed') return;
    clearTimers();
    onPhaseChange?.('sealing');
    setStage('unsealing');
    // The envelope click is a direct user gesture, so start the personal song here.
    const song = songRef.current;
    if (song) void song.play().catch(() => setSongPlaying(false));
    timersRef.current.push(
      window.setTimeout(() => setStage('flap'), 420),
      window.setTimeout(() => setStage('sliding'), 1120),
      window.setTimeout(() => { setStage('reading'); onPhaseChange?.('reading'); }, 1950),
      window.setTimeout(() => setShowQuestion(true), 3250),
    );
  };

  const foldLetterBack = () => {
    if (stage !== 'reading') return;
    clearTimers();
    setShowQuestion(false);
    onPhaseChange?.('sealing');
    setStage('folding');
    timersRef.current.push(window.setTimeout(() => { setStage('sealed'); onPhaseChange?.('reading'); }, 900));
  };

  const toggleSong = async () => {
    const audio = songRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      await audio.play();
    } catch {
      setSongPlaying(false);
    }
  };

  const isSealBroken = stage !== 'sealed';
  const isFlapOpen = stage === 'flap' || stage === 'sliding' || stage === 'reading';
  const isLetterSliding = stage === 'sliding';
  const isReading = stage === 'reading' || stage === 'folding';

  return (
    <section
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 18%, rgba(240, 214, 164, 0.22), transparent 42%), radial-gradient(ellipse at 18% 70%, rgba(199, 186, 255, 0.12), transparent 42%), radial-gradient(ellipse at 82% 72%, rgba(123, 232, 203, 0.10), transparent 42%), linear-gradient(180deg, #040611 0%, #0a1024 58%, #060916 100%)',
      }}
      aria-label="Chapter 7: At Midnight"
    >
      <style>{`
        @keyframes skiesFirework {
          0% { opacity: 0; transform: scale(.18) rotate(-12deg); }
          16% { opacity: .78; }
          58% { opacity: .42; transform: scale(1) rotate(8deg); }
          100% { opacity: 0; transform: scale(1.24) rotate(18deg); }
        }
        .skies-firework {
          position: absolute;
          width: clamp(5rem, 13vw, 10rem);
          aspect-ratio: 1;
          border-radius: 50%;
          background: repeating-conic-gradient(from 0deg, rgba(247,224,173,.9) 0deg 1.5deg, transparent 1.5deg 15deg);
          -webkit-mask-image: radial-gradient(circle, transparent 0 10%, #000 14% 58%, transparent 72%);
          mask-image: radial-gradient(circle, transparent 0 10%, #000 14% 58%, transparent 72%);
          animation: skiesFirework 4.8s ease-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .skies-firework { animation: none; opacity: .16; transform: none; }
        }
      `}</style>

      {/* Gentle luminous star dust */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-68"
        style={{
          backgroundImage:
            'radial-gradient(1.4px 1.4px at 18% 18%, #f2efff, transparent), radial-gradient(1px 1px at 32% 30%, #ffffff, transparent), radial-gradient(1.5px 1.5px at 74% 16%, #e4dcff, transparent), radial-gradient(1.2px 1.2px at 84% 42%, #ffffff, transparent), radial-gradient(1px 1px at 24% 72%, #d8e6ff, transparent), radial-gradient(1.4px 1.4px at 68% 76%, #f0ebff, transparent), radial-gradient(1px 1px at 50% 10%, #ffffff, transparent)',
        }}
      />

      {showQuestion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_5%,rgba(83,190,167,.22),transparent_48%),radial-gradient(ellipse_at_20%_24%,rgba(104,160,230,.12),transparent_42%)]" />
          <span className="skies-firework left-[12%] top-[18%]" style={{ animationDelay: '0s' }} />
          <span className="skies-firework right-[14%] top-[13%]" style={{ animationDelay: '1.1s', animationDuration: '5.4s' }} />
          <span className="skies-firework left-[46%] top-[8%]" style={{ animationDelay: '2.3s', animationDuration: '5.8s' }} />
        </div>
      )}

      <ChapterChrome
        chapterId={7}
        onReturnToRoad={onReturnToRoad}
        onOpenEditor={onOpenEditor}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
      />

      <audio
        ref={songRef}
        src={`${import.meta.env.BASE_URL}WhatsApp%20Audio%202026-12-16%20at%2019.44.48.mp3`}
        preload="metadata"
        onPlay={() => setSongPlaying(true)}
        onPause={() => setSongPlaying(false)}
        onEnded={() => {
          setSongPlaying(false);
          setSongFinished(true);
        }}
      />

      <div className="absolute right-4 top-[4.6rem] z-40 sm:right-8">
        <button
          type="button"
          onClick={() => setShowSongLyrics((open) => !open)}
          aria-expanded={showSongLyrics}
          aria-controls="chapter-seven-song-panel"
          className="inline-flex items-center gap-2 rounded-full border border-[#e3d0a5]/40 bg-[#0b1024]/85 px-4 py-2.5 text-xs font-medium tracking-wide text-[#f5ead0] shadow-lg backdrop-blur-md transition-all duration-300 hover:border-[#f0d9a4]/75 hover:bg-[#171b32] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ead5a5]"
        >
          <Music2 className="h-3.5 w-3.5" aria-hidden="true" />
          Our song ♡
        </button>

        {showSongLyrics && (
          <div
            id="chapter-seven-song-panel"
            className="absolute right-0 top-12 w-[min(21rem,calc(100vw-2rem))] max-h-[min(70vh,34rem)] overflow-y-auto quiet-scroll rounded-2xl border border-[#d8c6a0]/30 bg-[#0a1024]/96 p-5 text-center shadow-[0_18px_55px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          >
            <p className="font-display text-xl italic text-[#e8d7b2]">Under the Same Stars</p>
            <p className="mt-1 text-[10px] tracking-[0.16em] uppercase text-[#c6c3e2]/65">A little song from my heart</p>
            <p className="mt-4 text-xs leading-[1.9] text-[#eee8dc]">
              We drove through nights, we chased the moon,<br />
              I never thought we'd end so soon.<br />
              And even when the skies turned grey,<br />
              You're still my favourite yesterday.
            </p>
            <div className="my-3 text-[#d8c49a]/65">♡</div>
            <p className="text-xs leading-[1.9] text-[#eee8dc]">
              If there's a road that leads to you,<br />
              I'd drive beneath a sky of blue.<br />
              No perfect words, no grand goodbye,<br />
              Just one more chance beneath the sky.<br />
              And if you look up tonight,<br />
              I'm somewhere wishing on the same starlight.
            </p>
            <div className="my-3 text-[#d8c49a]/65">♡</div>
            <p className="text-xs leading-[1.9] text-[#eee8dc]">
              I know we stumbled, I know we fell,<br />
              There are a thousand things I'd tell.<br />
              I can't undo the things I've done,<br />
              But I'd still choose you, my favourite one.
            </p>
            <div className="my-3 text-[#d8c49a]/65">♡</div>
            <p className="text-xs leading-[1.9] text-[#eee8dc]">
              Maybe someday, somewhere, somehow,<br />
              We'll find our way beneath the stars again.<br />
              Until then, when you see the moon,<br />
              Just know I still think of you.
            </p>
            <button
              type="button"
              onClick={toggleSong}
              className="mx-auto mt-5 inline-flex min-w-[150px] items-center justify-center gap-2 rounded-full border border-[#e3d0a5]/40 bg-[#d8c49a]/10 px-5 py-2.5 text-xs font-medium tracking-wide text-[#f5ead0] transition-all duration-300 hover:border-[#f0d9a4]/75 hover:bg-[#d8c49a]/18"
              aria-label={songPlaying ? 'Pause our song' : 'Play our song'}
            >
              {songPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {songPlaying ? 'Pause our song' : 'Play our song'}
            </button>
            {songFinished && (
              <p className="mt-3 font-display text-sm italic text-[#f1dfb9]">
                Maybe someday, somewhere, somehow… ♡
              </p>
            )}
          </div>
        )}
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center [justify-content:safe_center] px-5 sm:px-8 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[calc(5.5rem+env(safe-area-inset-top))] sm:pt-24 overflow-y-auto quiet-scroll">
        <div className={`mb-6 shrink-0 text-center transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isReading ? 'mb-5' : 'mb-8'} ${isLetterSliding ? '-translate-y-3 opacity-0' : 'translate-y-0 opacity-100 animate-rise-fade'}`}>
          <p className="text-[11px] tracking-[0.2em] text-[#d5caff]/82 uppercase">Chapter VII · A New Year letter for 2027</p>
          <h1 className="font-display mt-1.5 text-3xl sm:text-5xl font-medium tracking-tight text-[#f7f4ff]">
            At Midnight
          </h1>
        </div>

        {!isReading ? (
          /* Real 3D Sealed Envelope → Wax Seal Lift → Top Flap Hinge → Letter Sliding Out */
          <div className="flex flex-col items-center" style={{ perspective: '1600px' }}>
            <div
              onClick={openEnvelope}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openEnvelope();
                }
              }}
              aria-label="Open the New Year letter"
              className={`group relative h-[228px] w-[320px] sm:h-[268px] sm:w-[416px] select-none transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                stage === 'sealed' ? 'cursor-pointer hover:-translate-y-1.5' : 'cursor-default'
              } ${isLetterSliding ? 'translate-y-16 scale-95 opacity-95' : ''}`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Soft grounded envelope shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-7 inset-x-6 h-10 rounded-full bg-black/65 blur-xl"
              />

              {/* Envelope interior back body (darkened linen lining revealed when flap lifts) */}
              <div
                className="absolute inset-0 rounded-lg border border-[#c9b99f]/35 shadow-[0_30px_80px_rgba(0,0,0,0.68)]"
                style={{
                  background: 'linear-gradient(180deg, #b8a890 0%, #cfc1ab 48%, #ded3c0 100%)',
                }}
              >
                {/* Delicate inner patterned pocket liner */}
                <div
                  aria-hidden="true"
                  className="absolute inset-[1px] rounded-lg"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(46, 39, 68, 0.28) 0%, rgba(164, 146, 118, 0.14) 55%, transparent 100%)',
                  }}
                />
              </div>

              {/* Real cream folded letter sheet tucked inside the pocket, sliding upward! */}
              <div
                className="absolute left-[6%] right-[6%] rounded-md border border-[#d6c8b0]/65 px-6 py-6 shadow-[0_14px_40px_rgba(0,0,0,0.38)] transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  background: 'linear-gradient(180deg, #fbf6ea 0%, #f3ead7 58%, #e9dec7 100%)',
                  height: '86%',
                  bottom: isLetterSliding ? '72%' : isFlapOpen ? '18%' : '6%',
                  transform: isLetterSliding ? 'scale(1.04) translateZ(12px)' : 'scale(0.98)',
                  opacity: isFlapOpen ? 1 : 0.96,
                  zIndex: isLetterSliding ? 25 : 8,
                }}
              >
                <p className="font-display text-lg italic text-[#2a2f42]">{data.greeting}</p>
                <div className="mt-2 h-px w-10 bg-[#c2b299]/65" />
                <p className="mt-3 text-xs leading-relaxed text-[#464c5f] line-clamp-3">
                  {data.paragraphs[0]}
                </p>
                {/* Subtle horizontal fold crease line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[#baa98f]/45 to-transparent"
                />
              </div>

              {/* Front Envelope Side & Bottom Pocket Flaps */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-lg"
              >
                {/* Left triangle flap */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(135deg, #ebe2d2 0%, #d8cbb7 100%)',
                    clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                  }}
                />
                {/* Right triangle flap */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(225deg, #ebe2d2 0%, #d3c5b0 100%)',
                    clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                  }}
                />
                {/* Bottom overlapping V-pocket flap */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(0deg, #ede5d6 0%, #e1d6c3 78%, #d4c6b0 100%)',
                    clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)',
                    filter: 'drop-shadow(0 -2px 6px rgba(48,38,24,0.16))',
                  }}
                />
              </div>

              {/* Real 3D Hinged Top Triangular Flap */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 origin-top transition-transform duration-700 ease-[cubic-bezier(0.645,0.045,0.355,1)]"
                style={{
                  height: '58%',
                  transformStyle: 'preserve-3d',
                  transform: isFlapOpen ? 'rotateX(176deg)' : 'rotateX(0deg)',
                  zIndex: isFlapOpen ? 4 : 30,
                }}
              >
                {/* Outer top face */}
                <div
                  className="book-face absolute inset-0"
                  style={{
                    background: 'linear-gradient(180deg, #f3ece0 0%, #dfd4c1 86%, #d2c3ac 100%)',
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    filter: 'drop-shadow(0 6px 10px rgba(32,24,14,0.22))',
                  }}
                />
                {/* Inner back face visible once hinged open */}
                <div
                  className="book-face book-face-back absolute inset-0"
                  style={{
                    background: 'linear-gradient(0deg, #c2b298 0%, #9b8a70 100%)',
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  }}
                />
              </div>

              {/* Embossed Wax Seal stamped at the flap point */}
              <div
                className={`absolute left-1/2 top-[56%] z-40 -translate-x-1/2 -translate-y-1/2 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-[#ffb0b8]/70 shadow-[0_8px_24px_rgba(75,8,20,0.52),inset_0_2px_4px_rgba(255,235,238,0.35)] transition-all duration-500 ease-out ${
                  isSealBroken
                    ? 'scale-125 -translate-y-10 opacity-0 pointer-events-none'
                    : 'group-hover:scale-105'
                }`}
                style={{
                  background:
                    'radial-gradient(circle at 35% 28%, #ff8a98 0%, #e32645 42%, #a80f2c 78%, #65091e 100%)',
                }}
              >
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-[#ffd1d7]/45">
                  <span className="font-display text-lg font-medium tracking-wider text-[#fff5f6]">
                    ♥
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={openEnvelope}
              disabled={stage !== 'sealed'}
              className={`mt-10 inline-flex items-center gap-2 rounded-full border border-[#dfd3ff]/28 bg-[#0b1024]/75 px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-[#f2edff] transition-all duration-300 ${
                stage === 'sealed'
                  ? 'hover:border-[#dfd3ff]/60 hover:bg-[#141d3c]/90 cursor-pointer'
                  : 'opacity-50 pointer-events-none'
              }`}
            >
              <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {stage === 'sealed'
                  ? 'Break the seal & open letter'
                  : stage === 'unsealing'
                    ? 'Breaking seal…'
                    : stage === 'flap'
                      ? 'Opening envelope…'
                      : 'Unfolding letter…'}
              </span>
            </button>
          </div>
        ) : (
          /* Fully Unfolded Handmade Letter with Optional Real Photo Enclosure & Paced Question */
          <div ref={letterViewportRef} className={`skies-letter-viewport w-full max-w-2xl max-h-[min(82dvh,760px)] overflow-y-auto overscroll-contain quiet-scroll space-y-6 ${stage === 'folding' ? 'possibility-letter-fold-out' : 'animate-blur-in possibility-letter-unfold-in'}`}>
            <article className="storybook-letter-paper relative rounded-2xl px-7 py-9 sm:px-12 sm:py-12 shadow-[0_40px_100px_rgba(0,0,0,0.68)] border border-[#e3d7c3]/50">
              {/* Subtle realistic paper fold crease lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-gradient-to-r from-transparent via-[#bba98e]/32 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-gradient-to-r from-transparent via-[#bba98e]/28 to-transparent"
              />

              <p className="font-display text-2xl sm:text-3xl italic text-[#23283a]">{data.greeting}</p>
              <div className="mt-4 h-px w-12 bg-[#c5b69f]/70" />

              <div className="mt-6 space-y-4 text-[15px] leading-[1.9] text-[#2c3344]">
                {data.paragraphs.map((p, idx) => (
                  <div key={idx}>
                    <p
                      className="animate-rise-fade whitespace-pre-line"
                      style={{ animationDelay: `${160 + idx * 220}ms` }}
                    >
                      {p}
                    </p>
                    {data.photoGallery?.[idx] && (
                      <figure className="mx-auto my-6 max-w-xs rotate-[-1deg] rounded-sm border border-[#dfd2bc]/65 bg-[#fffdf8] p-2.5 pb-4 shadow-[0_10px_28px_rgba(40,30,18,0.22)]">
                        <img loading="lazy" decoding="async"
                          src={data.photoGallery?.[idx]?.src ?? ''}
                          alt={data.photoGallery?.[idx]?.caption ?? 'A memory together'}
                          className="max-h-[38vh] w-full rounded-[2px] bg-[#eee4d1] object-contain"
                        />
                        <figcaption className="mt-2.5 text-center font-display text-base italic text-[#3d352a]">
                          {data.photoGallery?.[idx]?.caption}
                        </figcaption>
                      </figure>
                    )}
                  </div>
                ))}
              </div>

              {/* Optional Tucked Photograph Enclosure with Description */}
              <div className="mt-7 animate-rise-fade" style={{ animationDelay: '780ms' }}>
                {data.photoDataUrl ? (
                  <figure className="mx-auto max-w-xs rotate-[-1deg] rounded-sm bg-[#fffdf8] p-2.5 pb-4 shadow-[0_10px_28px_rgba(40,30,18,0.22)] border border-[#dfd2bc]/65">
                    <img loading="lazy" decoding="async"
                      src={data.photoDataUrl}
                      alt={data.photoCaption || 'Letter enclosure'}
                      className="max-h-[42vh] w-full bg-[#eee4d1] object-contain rounded-[2px]"
                    />

                  </figure>
                ) : null}
              </div>

              <p
                className="font-display mt-8 text-xl italic text-[#2a3145] animate-rise-fade"
                style={{ animationDelay: '960ms' }}
              >
                {data.closingLine}
              </p>
            </article>

            {/* New Year finale — no question or pressure, just a wish for the year ahead. */}
            <div
              className={`rounded-2xl border border-[#e6d2a5]/25 bg-[radial-gradient(circle_at_50%_0%,rgba(240,214,164,0.13),rgba(11,16,38,0.9)_70%)] px-6 py-8 sm:px-10 text-center shadow-[0_18px_55px_rgba(0,0,0,0.28)] transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                showQuestion ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
              }`}
            >
              <p className="text-[10px] tracking-[0.24em] uppercase text-[#e8d7b2]/75">A little wish for the year ahead</p>
              <h2 className="font-display mt-3 text-3xl sm:text-4xl font-medium text-[#fff8e9] [text-wrap:balance]">
                {data.question}
              </h2>
              <p className="mx-auto mt-3 max-w-md text-xs sm:text-sm leading-relaxed text-[#d8d4e8]/90">
                {data.reassurance}
              </p>
              <p className="mt-3 text-[11px] tracking-wide text-[#e8d7b2]/72">Just a little wish for the year ahead. No expectations attached.</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-[#d9cba9]/85">
                <button
                  type="button"
                  onClick={toggleSong}
                  className="inline-flex items-center gap-2 rounded-full border border-[#e3d0a5]/45 bg-[#d8c49a]/12 px-5 py-2.5 text-xs font-medium tracking-wide text-[#fff2d5] transition-all duration-300 hover:border-[#f0d9a4]/80 hover:bg-[#d8c49a]/20"
                >
                  {songPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {songPlaying ? 'Pause our song' : 'Play our song again'}
                </button>
                <button
                  type="button"
                  onClick={() => letterViewportRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2 text-xs text-[#e8e0cf]/85 hover:text-white transition-colors cursor-pointer"
                >
                  Keep reading
                </button>
                <button
                  type="button"
                  onClick={foldLetterBack}
                  disabled={stage === 'folding'}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Fold &amp; re-seal letter
                </button>
                <button
                  type="button"
                  onClick={onContinueToEpilogue}
                  className="inline-flex items-center gap-2 rounded-full border border-[#e8d7b2]/35 bg-[#d8c49a]/10 px-5 py-2.5 text-xs font-medium tracking-wide text-[#fff2d5] transition-all duration-300 hover:border-[#f0d9a4]/75 hover:bg-[#d8c49a]/20"
                >
                  <span>Turn the page · A few more memories</span>
                  <span aria-hidden="true">✦</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnToRoad}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Return to the road
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Always-visible route to the real final memory page once the letter is open. */}
      {isReading && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[80] flex justify-center px-4">
          <button
            type="button"
            onClick={onContinueToEpilogue}
            aria-label="Turn to Chapter Eight, A Few More Memories"
            className="pointer-events-auto group inline-flex min-h-12 items-center gap-3 rounded-full border border-[#f0d9c3]/65 bg-[linear-gradient(135deg,#fff1e3_0%,#ead2c4_55%,#c7a9a5_100%)] px-6 py-3 text-[10px] font-bold uppercase tracking-[.17em] text-[#211923] shadow-[0_12px_42px_rgba(0,0,0,.48),0_0_32px_rgba(230,190,174,.18)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_52px_rgba(0,0,0,.52),0_0_42px_rgba(230,190,174,.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5e8dd]"
          >
            <span>One last page · More memories</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}

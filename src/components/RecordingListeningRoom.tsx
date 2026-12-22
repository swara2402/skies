import { ArrowLeft, Headphones, Sparkles } from 'lucide-react';

const RECORDINGS = [
  { number: '01', src: '/chapter-01-saibo.opus' },
  { number: '02', src: '/chapter-02-prem-ki-naiyya.opus' },
  { number: '03', src: '/chapter-03-lat-lagayee.opus' },
  { number: '04', src: '/chapter-04-kaun-tujhe.opus' },
  { number: '05', src: '/chapter-05-agar-tum-saath-ho.opus' },
  { number: '06', src: '/chapter-06-tere-liye.opus' },
  { number: '07', src: '/chapter-07-dil-diyan-gallan.opus' },
];

export function RecordingListeningRoom() {
  return (
    <main className="relative h-full w-full overflow-y-auto bg-[#040814] text-[#eef4ff]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 opacity-70">
        <div className="absolute -top-40 left-1/2 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full bg-[#6553a8]/15 blur-[110px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#5278a8]/10 blur-[100px]" />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-3xl flex-col px-5 py-8 sm:px-8 sm:py-12">
        <a
          href="/skies/"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs text-[#d9e4fa] transition hover:border-white/30 hover:bg-white/[0.08]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Skies
        </a>

        <div className="mb-8 mt-14 text-center sm:mt-20">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#c7baff]/25 bg-[#c7baff]/[0.08] text-[#d9d0ff]">
            <Headphones className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#b9acd9]">A little behind-the-scenes stop</p>
          <h1 className="font-display mt-3 text-4xl font-medium tracking-wide text-[#f4f0ff] sm:text-5xl">
            The Listening Room
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#b9c6df]">
            Seven little recordings, all in one place. Listen to them and tell me which song each one is.
            No rush — take your time. ♡
          </p>
          <div className="mt-4 inline-flex items-center gap-2 text-[10px] tracking-[0.16em] text-[#a99bc9]">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>THE TRACK ORDER IS NOT CONFIRMED</span>
          </div>
        </div>

        <div className="space-y-3">
          {RECORDINGS.map((recording) => (
            <section
              key={recording.number}
              className="rounded-2xl border border-white/10 bg-[#0a1225]/75 p-4 shadow-[0_12px_40px_rgba(0,0,0,0.18)] sm:p-5"
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="font-display text-xl italic text-[#c7baff]">{recording.number}</span>
                <div>
                  <h2 className="text-sm font-medium tracking-wide text-[#eef2ff]">Recording {recording.number}</h2>
                  <p className="mt-0.5 text-[10px] tracking-[0.12em] text-[#8798b8]">YOUR VOICE · ORIGINAL UPLOAD</p>
                </div>
              </div>
              <audio
                className="w-full"
                controls
                preload="metadata"
                src={recording.src}
                aria-label={`Play recording ${recording.number}`}
              >
                Your browser does not support audio playback.
              </audio>
            </section>
          ))}
        </div>

        <p className="pb-8 pt-8 text-center text-xs leading-6 text-[#8292b0]">
          Just send me the number and the song name for each one. We’ll match them to the right chapter after that. 💜
        </p>
      </div>
    </main>
  );
}

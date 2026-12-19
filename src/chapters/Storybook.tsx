import { useState } from 'react'

type StorybookProps = { opening: string; story: string; onClose: () => void }

const pages = [
  { heading: 'A little story, kept between the pages', getBody: (opening: string) => opening },
  { heading: 'Where it all began', getBody: (_opening: string, story: string) => story },
]

export function Storybook({ opening, story, onClose }: StorybookProps) {
  const [page, setPage] = useState(0)
  const [opened, setOpened] = useState(false)
  const [flip, setFlip] = useState<'next' | 'previous' | null>(null)
  const [targetPage, setTargetPage] = useState(0)
  const current = pages[page]
  const finishFlip = () => {
    if (flip) setPage(targetPage)
    setFlip(null)
  }
  const turnTo = (nextPage: number, direction: 'next' | 'previous') => {
    if (flip || nextPage === page) return
    setTargetPage(nextPage)
    setFlip(direction)
  }
  const body = current.getBody(opening, story)

  return (
    <section className="storybook-universe fixed inset-0 z-[75] flex min-h-dvh flex-col overflow-y-auto bg-[#090704] text-[#f7e8c9]" aria-label="Where It All Began storybook">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_75%,#a66a263d_0%,#4a2b1426_34%,transparent_68%)]" />
        {Array.from({ length: 90 }, (_, i) => (
          <span
            key={i}
            className="storybook-star absolute size-1 rounded-full bg-[#ffdf91] shadow-[0_0_9px_3px_#e9b75b66]"
            style={{
              left: `${(i * 47 + 9) % 100}%`,
              top: `${(i * 71 + 4) % 78}%`,
              opacity: 0.18 + (i % 6) * 0.12,
              animationDelay: `${(i % 7) * -0.7}s`,
              animationDuration: `${2.2 + (i % 5) * 0.55}s`,
            }}
          />
        ))}
      </div>

      <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 sm:px-10 sm:py-6">
        <div>
          <p className="text-[10px] font-bold tracking-[.34em] text-[#d9b878]">CHAPTER 01</p>
          <h1 className="mt-1 font-serif text-xl sm:text-2xl">Where It All Began</h1>
        </div>
        <button type="button" onClick={onClose} className="rounded-full border border-[#e6c78d]/35 bg-black/30 px-4 py-2 text-xs text-[#f5e6c9] transition hover:bg-white/10">Return to the car</button>
      </header>

      {!opened ? (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-10 text-center">
          <p className="mb-5 text-[10px] tracking-[.34em] text-[#d9b878] sm:mb-7 sm:text-xs">SOME STORIES DESERVE TO BE OPENED SLOWLY</p>
          <div className="relative mb-7 w-full max-w-3xl sm:mb-9">
            <div className="absolute -inset-12 rounded-full bg-[#f6c66b]/20 blur-[70px]" />
            <div className="relative mx-auto flex aspect-[1.55/1] max-h-[48vh] items-end justify-center">
              <div className="absolute bottom-[8%] h-[12%] w-[94%] rounded-[50%] bg-[#e6a84e]/25 blur-2xl" />
              <div className="absolute bottom-[10%] left-[5%] right-[5%] h-[25%] rounded-[50%] border border-[#c99b5d]/30 bg-[linear-gradient(180deg,#392315,#120b07)] shadow-[0_24px_45px_#000]">
                <div className="absolute inset-x-[4%] top-0 h-[45%] rounded-b-[50%] bg-[#f2d28d]/10 blur-md" />
              </div>
              <div className="absolute bottom-[23%] left-[8%] right-1/2 h-[48%] origin-bottom-right -skew-y-6 rounded-t-[80%_18%] border-t-2 border-[#fff0bd] bg-[linear-gradient(115deg,#9b7040,#f9e6b4_48%,#d4ad70)] shadow-[inset_0_0_24px_#8c5c2c66,0_0_35px_#f6c66b88]" />
              <div className="absolute bottom-[23%] left-1/2 right-[8%] h-[48%] origin-bottom-left skew-y-6 rounded-t-[18%_80%] border-t-2 border-[#fff0bd] bg-[linear-gradient(245deg,#9b7040,#f9e6b4_48%,#d4ad70)] shadow-[inset_0_0_24px_#8c5c2c66,0_0_35px_#f6c66b88]" />
              <div className="absolute bottom-[22%] left-1/2 h-[48%] w-[3px] -translate-x-1/2 bg-[#fff0c2]/90 shadow-[0_0_18px_8px_#f6d58b]" />
              <div className="absolute bottom-[32%] left-1/2 -translate-x-1/2 text-4xl text-[#fff8d9] drop-shadow-[0_0_22px_#fff0a8] sm:text-6xl">✧</div>
              <div className="absolute bottom-[4%] left-0 right-0 text-[9px] tracking-[.42em] text-[#d6b77e]/70">A STORY WRITTEN IN THE STARS</div>
            </div>
          </div>
          <h2 className="font-serif text-3xl text-[#f7e6c2] sm:text-5xl">Every story has a beginning.</h2>
          <p className="mt-3 max-w-md font-serif text-sm italic leading-7 text-[#cdbb9b] sm:text-base">This is where ours gets its first page.</p>
          <button type="button" onClick={() => setOpened(true)} className="mt-8 rounded-full border border-[#f1d39a] bg-[linear-gradient(135deg,#f5dca9,#b9813e)] px-8 py-3 text-sm font-semibold tracking-wide text-[#2a1b0d] shadow-[0_0_35px_#eab85b55] transition hover:scale-[1.03]">Open the book <span aria-hidden="true">✧</span></button>
        </div>
      ) : (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-3 pb-7 sm:px-8">
          <p className="mb-5 text-center text-[10px] tracking-[.3em] text-[#d9b878]">TURN BACK THROUGH THE BEGINNING</p>
          <div className="relative w-full max-w-6xl rounded-[1.5rem] border border-[#81552e] bg-[linear-gradient(90deg,#24150c,#6a4325_5%,#3a2416_50%,#6a4325_95%,#1e120b)] p-2 shadow-[0_28px_90px_#000,0_0_55px_#d69b4a22] sm:p-4">
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-7 rounded-b-[1.3rem] bg-[#130b07]/90" />
            <div className="relative grid min-h-[52vh] grid-cols-1 overflow-hidden rounded-lg border border-[#8e6b42] bg-[#d9bd8b] shadow-inner sm:min-h-[60vh] sm:grid-cols-2">
              <article className="relative flex min-h-[22vh] flex-col justify-center border-b border-[#8c6a43]/35 bg-[linear-gradient(90deg,#b99768_0%,#e8d2a5_13%,#f1e2bd_100%)] px-5 py-7 text-[#4b3522] shadow-[inset_-12px_0_22px_#8d6b4230] sm:min-h-0 sm:border-b-0 sm:border-r sm:px-10 sm:py-12">
                <div className="pointer-events-none absolute inset-2 border border-[#9d7950]/15" />
                <span className="relative text-[8px] font-semibold tracking-[.24em] text-[#98764d] sm:text-[10px]">SKIES · A LITTLE UNIVERSE</span>
                <div className="relative my-auto py-5 sm:py-7">
                  <p className="font-serif text-xs italic text-[#92744e]">A story in seven stops</p>
                  <h2 className="mt-4 font-serif text-2xl leading-tight sm:text-5xl">Where It All Began</h2>
                  <div className="my-5 h-px w-12 bg-[#a78352]" />
                  <p className="font-serif text-sm italic leading-6 text-[#856b4b]">Some moments become the first lines of everything that follows.</p>
                </div>
                <span className="relative text-[8px] tracking-[.2em] text-[#98764d] sm:text-[10px]">THE FIRST CHAPTER</span>
              </article>
              <article key={page} className="relative flex min-h-[30vh] flex-col justify-center bg-[linear-gradient(90deg,#f0dfb9,#f6e9c9_82%,#d1b384)] px-5 py-8 text-[#493522] shadow-[inset_12px_0_22px_#8d6b4225] sm:min-h-0 sm:px-10 sm:py-12">
                <div className="pointer-events-none absolute inset-2 border border-[#9d7950]/15" />
                <div className="relative animate-[bookPageIn_.65s_ease-out]">
                  <p className="text-[9px] font-bold tracking-[.22em] text-[#98764d]">PAGE {page + 1}</p>
                  <h3 className="mt-4 font-serif text-xl leading-tight sm:text-3xl">{current.heading}</h3>
                  <div className="my-5 h-px w-12 bg-[#b99b6a]" />
                  <p className="whitespace-pre-wrap font-serif text-sm leading-7 text-[#4b3a2b] sm:text-lg sm:leading-9">{body || 'Your own words for this page can be added in the private studio.'}</p>
                </div>
                <span className="absolute bottom-5 right-6 font-serif text-xs italic text-[#92744d]">{page + 1}</span>
              </article>
              {flip && (
                <div
                  key={`${page}-${targetPage}`}
                  onAnimationEnd={finishFlip}
                  className={`storybook-turn absolute inset-y-0 right-0 z-20 flex w-full flex-col justify-center overflow-hidden border-l border-[#9b7a50]/50 bg-[linear-gradient(100deg,#d1b384,#f6e9c9_18%,#f0dfb9)] px-5 py-8 text-[#493522] shadow-[-18px_8px_28px_#38231355] sm:w-1/2 sm:px-10 sm:py-12 ${flip === 'next' ? 'storybook-turn-next' : 'storybook-turn-previous'}`}
                  aria-hidden="true"
                >
                  <span className="text-[9px] font-bold tracking-[.22em] text-[#98764d]">PAGE {page + 1}</span>
                  <h3 className="mt-4 font-serif text-xl sm:text-3xl">{current.heading}</h3>
                  <div className="my-5 h-px w-12 bg-[#b99b6a]" />
                  <p className="whitespace-pre-wrap font-serif text-sm leading-7 sm:text-lg sm:leading-9">{body || 'Your own words for this page can be added in the private studio.'}</p>
                </div>
              )}
            </div>
          </div>
          <div className="mt-6 flex w-full max-w-3xl items-center justify-between gap-3">
            <button type="button" onClick={() => page === 0 ? setOpened(false) : turnTo(page - 1, 'previous')} disabled={!!flip} className="min-h-11 rounded-full border border-[#d9bc8e]/35 px-5 text-sm text-[#f4e5c7] transition hover:bg-white/10">{page === 0 ? 'Close the book' : 'Previous page'}</button>
            <span className="text-center text-[10px] tracking-[.18em] text-[#c7ad83]">PAGE {page + 1} OF {pages.length}</span>
            <button type="button" onClick={() => turnTo(page === pages.length - 1 ? 0 : page + 1, 'next')} disabled={!!flip} className="min-h-11 rounded-full border border-[#f1d39a] bg-[#e9c791] px-5 text-sm font-semibold text-[#271b13] transition hover:bg-[#f4dcb5]">{page === pages.length - 1 ? 'Read again' : 'Turn the page'}</button>
          </div>
        </div>
      )}
    </section>
  )
}

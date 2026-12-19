import { useState } from 'react'

export function Storybook({ opening, story }: { opening: string; story: string }) {
  const pages = [
    { heading: 'A little story, kept between the pages', body: opening },
    { heading: 'Where it all began', body: story },
  ]
  const [page, setPage] = useState(-1)
  const atCover = page === -1
  const atEnd = page === pages.length - 1
  const currentPage = pages[Math.max(0, page)]

  return (
    <section className="mx-auto grid w-full max-w-2xl gap-4" aria-label="A book about where it all began">
      <div className="relative min-h-[360px] overflow-hidden rounded-[1.4rem] border border-[#d5b47e]/55 bg-[linear-gradient(110deg,#24180f_0%,#4a3020_48%,#24180f_100%)] p-3 shadow-[0_22px_70px_#0009] sm:min-h-[430px] sm:p-5">
        <div className="absolute inset-y-4 left-1/2 hidden w-px bg-[#e7c995]/25 sm:block" />
        <div className="relative grid min-h-[330px] grid-cols-2 overflow-hidden rounded-xl border border-[#d5b47e]/45 bg-[#e8d6b5] text-[#33251c] shadow-inner sm:min-h-[390px]">
          <div className="relative flex flex-col justify-center border-r border-[#80694a]/25 bg-[linear-gradient(90deg,#c6ae87,#eee0c3_18%,#ead9b8)] px-4 py-8 sm:px-8">
            <span className="text-[9px] font-bold tracking-[.28em] text-[#806348]">SKIES · A LITTLE UNIVERSE</span>
            <div className="my-auto py-8">
              <p className="font-serif text-xs italic text-[#816b4d]">A story in seven stops</p>
              <h2 className="mt-3 font-serif text-2xl leading-tight sm:text-4xl">Where It All Began</h2>
              <div className="mt-5 h-px w-12 bg-[#a98b5d]" />
              <p className="mt-4 font-serif text-sm italic text-[#806348]">Turn the page, take your time.</p>
            </div>
            <span className="text-[9px] tracking-[.2em] text-[#806348]">THE FIRST CHAPTER</span>
          </div>
          <div className="relative flex flex-col justify-center bg-[linear-gradient(90deg,#e3d0ad,#f0e3c7_12%,#e7d5b4)] px-4 py-8 sm:px-8">
            {atCover ? (
              <div className="text-center">
                <span className="font-serif text-4xl text-[#a78a5d]">✧</span>
                <p className="mt-4 font-serif text-sm italic text-[#806348]">Every story has a first page.</p>
                <p className="mt-2 font-serif text-xs text-[#806348]">This one begins here.</p>
              </div>
            ) : (
              <div key={page} className="animate-[bookPageIn_.55s_ease-out]">
                <p className="text-[9px] font-bold tracking-[.22em] text-[#92744d]">PAGE {page + 1}</p>
                <h3 className="mt-3 font-serif text-xl leading-tight sm:text-2xl">{currentPage.heading}</h3>
                <div className="my-4 h-px w-10 bg-[#b99b6a]" />
                <p className="whitespace-pre-wrap font-serif text-sm leading-7 text-[#4b3a2b] sm:text-base">{currentPage.body || 'Your own words for this page can be added in the private studio.'}</p>
              </div>
            )}
            <span className="absolute bottom-4 right-5 font-serif text-xs italic text-[#92744d]">{atCover ? '✧' : page + 1}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <button type="button" disabled={atCover} onClick={() => setPage(p => p - 1)} className="min-h-11 rounded-full border border-[#d9bc8e]/35 px-5 text-sm text-ivory disabled:opacity-35">Previous page</button>
        <span className="text-xs tracking-[.16em] text-mist">{atCover ? 'THE COVER' : `PAGE ${page + 1} OF ${pages.length}`}</span>
        <button type="button" onClick={() => setPage(p => atEnd ? -1 : p + 1)} className="min-h-11 rounded-full border border-[#e8c791] bg-[#e9c791] px-5 text-sm font-semibold text-[#271b13]">{atEnd ? 'Read again' : 'Turn the page'}</button>
      </div>
    </section>
  )
}

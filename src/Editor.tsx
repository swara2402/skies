import { useEffect, useState } from 'react'
import { type Content, type Track } from './defaults'
import { exportBackup, importBackup, save, upload } from './storage'

const field = 'min-h-11 w-full min-w-0 rounded-md border border-white/25 bg-[#080f1b] px-3 py-2 text-sm text-ivory'
const action = 'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-gold/45 px-4 text-sm text-gold hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-65'

export function Editor({ content, onSave }: { content: Content; onSave: (content: Content) => void }) {
  const [draft, setDraft] = useState(content)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [view, setView] = useState<'writing' | 'memories' | 'stars' | 'audio' | 'scenery'>('writing')
  const [backup, setBackup] = useState<File | null>(null)
  const dirty = draft !== content
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = true }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  async function task(work: () => Promise<void>) {
    setBusy(true); setNotice('')
    try { await work() }
    catch (error) { setNotice(error instanceof Error ? error.message : 'That action could not be completed.') }
    finally { setBusy(false) }
  }
  function persist() {
    try { save(draft); onSave(draft); setNotice('Saved in this browser.') }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Changes could not be saved.') }
  }
  function editMemory(id: string, key: 'title' | 'date' | 'message' | 'detail' | 'media', value: string) {
    setDraft(d => ({ ...d, memories: d.memories.map(item => item.id === id ? { ...item, [key]: value } : item) }))
  }
  function editStar(id: string, key: 'title' | 'message', value: string) {
    setDraft(d => ({ ...d, stars: d.stars.map(item => item.id === id ? { ...item, [key]: value } : item) }))
  }
  function editTrack(id: string, key: 'title' | 'artist' | 'kind' | 'media', value: string) {
    setDraft(d => ({ ...d, tracks: d.tracks.map(item => item.id === id ? { ...item, [key]: value } : item) }))
  }
  function attach(file: File, kind: 'image' | 'audio', receive: (id: string) => void) {
    void task(async () => { receive(await upload(file, kind)); setNotice('File attached. Save changes to use it in the drive.') })
  }
  return <div>
    <div className="mb-5 rounded-xl border border-gold/30 bg-[#111827]/90 p-4">
      <p className="text-[10px] font-bold tracking-[.22em] text-gold">MAKE THIS FEEL LIKE YOUR STORY</p>
      <p className="mt-2 text-sm leading-relaxed text-ivory">The starter writing is only a framework. Replace any example that is not genuinely yours. The details that will reach him most are the tiny specifics only the two of you recognise: a phrase, a place, a song, a shared joke, or a moment you still remember.</p>
      <p className="mt-2 text-xs leading-relaxed text-mist">A few real photos and one short voice note can mean more than lots of polished paragraphs. Only add media you are comfortable sharing.</p>
    </div>
    <p className="mb-4 text-sm leading-relaxed text-mist">This studio is discreet, not password-protected. Edits and uploads stay in this browser; export a backup to move them to another browser or device.</p>
    <nav aria-label="Studio sections" className="mb-5 flex flex-wrap gap-2">
      {([['writing', 'Writing'], ['memories', 'Memories'], ['stars', 'Constellations'], ['audio', 'Audio'], ['scenery', 'Scenery']] as const).map(([id, label]) => <button key={id} className={`${action} ${view === id ? 'bg-gold font-bold text-[#241913]! hover:bg-[#f1d6a9]!' : ''}`} aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
    </nav>
    <fieldset disabled={busy} className="grid min-w-0 gap-4">
      {view === 'writing' && ([['opening', 'Where It All Began · opening page'], ['city', 'Where It All Began · story text'], ['special', 'What Makes Us Special · our bond'], ['admiration', 'How I See You · what I admire'], ['reflections', 'My Mistakes · what I want to acknowledge'], ['accountability', "I'm Sorry · apology"], ['future', 'My Promise · wishes and commitments'], ['letter', 'The Possibility of Us · final letter'], ['signature', 'Letter signature']] as const).map(([key, label]) => <Field key={key} label={label} value={draft[key]} limit={['opening', 'city', 'signature'].includes(key) ? 500 : 24000} long={key !== 'signature'} change={value => setDraft(d => ({ ...d, [key]: value }))} />)}
      {view === 'memories' && <>
        {draft.memories.map((item, index) => <fieldset key={item.id} className="grid min-w-0 gap-3 rounded-lg border border-white/20 p-3">
          <legend className="px-2 text-sm text-gold">Memory {index + 1}</legend>
          <Field label="Title" value={item.title} change={value => editMemory(item.id, 'title', value)} />
          <Field label="Date or time" value={item.date} change={value => editMemory(item.id, 'date', value)} />
          <Field label="Message" value={item.message} limit={24000} long change={value => editMemory(item.id, 'message', value)} />
          <Field label="Longer description" value={item.detail} limit={24000} long change={value => editMemory(item.id, 'detail', value)} />
          <MediaField name="Memory photograph" kind="image" id={item.media} attach={file => attach(file, 'image', id => editMemory(item.id, 'media', id))} remove={() => editMemory(item.id, 'media', '')} />
          <button className={`${action} justify-self-start`} onClick={() => setDraft(d => ({ ...d, memories: d.memories.filter(x => x.id !== item.id) }))}>Remove memory</button>
        </fieldset>)}
        <button className={action} disabled={draft.memories.length >= 100} onClick={() => setDraft(d => ({ ...d, memories: [...d.memories, { id: crypto.randomUUID(), title: '', date: '', message: '', detail: '', media: '' }] }))}>Add a memory</button>
      </>}
      {view === 'stars' && <>
        <p className="text-sm text-mist">Create the personal memory sky. These are symbolic stars, not real astronomical coordinates. The observatory lets you connect them into your own pattern.</p>
        <Field label="Personal constellation name" value={draft.constellationName} limit={80} change={value => setDraft(d => ({ ...d, constellationName: value }))} />
        {draft.stars.map((item, index) => <fieldset key={item.id} className="grid min-w-0 gap-3 rounded-lg border border-white/20 p-3">
          <legend className="px-2 text-sm text-gold">Constellation {index + 1}</legend>
          <Field label="Name" value={item.title} change={value => editStar(item.id, 'title', value)} />
          <Field label="Star message" value={item.message} limit={24000} long change={value => editStar(item.id, 'message', value)} />
          <button className={`${action} justify-self-start`} onClick={() => setDraft(d => ({ ...d, stars: d.stars.filter(x => x.id !== item.id) }))}>Remove constellation</button>
        </fieldset>)}
        <button className={action} disabled={draft.stars.length >= 100} onClick={() => setDraft(d => ({ ...d, stars: [...d.stars, { id: crypto.randomUUID(), title: '', message: '' }] }))}>Add a constellation</button>
      </>}
      {view === 'audio' && <>
        <p className="text-sm text-mist">Only attach recordings you have permission to share. Nothing plays until the visitor presses play.</p>
        {draft.tracks.map((item, index) => <fieldset key={item.id} className="grid min-w-0 gap-3 rounded-lg border border-white/20 p-3">
          <legend className="px-2 text-sm text-gold">Recording {index + 1}</legend>
          <Field label="Title" value={item.title} change={value => editTrack(item.id, 'title', value)} />
          <Field label="Artist or speaker" value={item.artist} change={value => editTrack(item.id, 'artist', value)} />
          <label className="grid gap-1 text-sm">Audio category<select className={field} value={item.kind} onChange={e => editTrack(item.id, 'kind', e.target.value)}>{(['Song', 'Voice note', 'Recording', 'Ambient'] satisfies Track['kind'][]).map(value => <option key={value}>{value}</option>)}</select></label>
          <MediaField name="Recording file" kind="audio" id={item.media} attach={file => attach(file, 'audio', id => editTrack(item.id, 'media', id))} remove={() => editTrack(item.id, 'media', '')} />
          <button className={`${action} justify-self-start`} onClick={() => setDraft(d => ({ ...d, tracks: d.tracks.filter(x => x.id !== item.id) }))}>Remove recording</button>
        </fieldset>)}
        <button className={action} disabled={draft.tracks.length >= 100} onClick={() => setDraft(d => ({ ...d, tracks: [...d.tracks, { id: crypto.randomUUID(), title: '', artist: '', kind: 'Song', media: '' }] }))}>Add a recording</button>
      </>}
      {view === 'scenery' && <>
        <p className="text-sm text-mist">Landscape photos work best. To align with the road, place the horizon a little below center.</p>
        <MediaField name="Drive background" kind="image" id={draft.background} attach={file => attach(file, 'image', id => setDraft(d => ({ ...d, background: id })))} remove={() => setDraft(d => ({ ...d, background: '' }))} />
        <MediaField name="Overlook background" kind="image" id={draft.overlook} attach={file => attach(file, 'image', id => setDraft(d => ({ ...d, overlook: id })))} remove={() => setDraft(d => ({ ...d, overlook: '' }))} />
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="size-5 accent-gold" checked={draft.rain} onChange={e => setDraft(d => ({ ...d, rain: e.target.checked }))}/> Light windshield rain on the quiet stretch</label>
      </>}
    </fieldset>
    <div className="mt-6 grid gap-4 border-t border-white/20 pt-5">
      <div className="flex flex-wrap gap-2"><button className={`${action} bg-gold font-bold text-[#241913]! hover:bg-[#f1d6a9]!`} disabled={!dirty || busy} onClick={persist}>Save changes</button>
        <button className={action} disabled={busy} onClick={() => void task(async () => { await exportBackup(draft); setNotice('Backup created, including attached media.') })}>Export backup</button></div>
      <label className="grid gap-1 text-sm">Choose a backup JSON file<input key={backup ? 'selected' : 'empty'} type="file" accept="application/json,.json" className={field} disabled={busy} onChange={e => { if (e.target.files?.[0]) setBackup(e.target.files[0]) }} /></label>
      {backup && <div className="flex flex-wrap items-center gap-3 text-sm"><span className="max-w-full break-all">{backup.name}</span><button className={action} disabled={busy} onClick={() => void task(async () => { setDraft(await importBackup(backup)); setBackup(null); setNotice('Backup loaded as a draft. Save changes to replace the current drive.') })}>Load as draft</button><button className={action} disabled={busy} onClick={() => setBackup(null)}>Cancel import</button></div>}
      <p role="status" className="min-h-5 text-sm text-gold">{busy ? 'Working with local files…' : notice || (dirty ? 'Unsaved changes' : '')}</p>
    </div>
  </div>
}

function Field({ label, value, change, limit = 160, long }: { label: string; value: string; change: (value: string) => void; limit?: number; long?: boolean }) {
  return <label className="grid gap-1 text-sm">{label}{long ? <textarea className={field} rows={3} value={value} maxLength={limit} onChange={e => change(e.target.value)} /> : <input className={field} value={value} maxLength={limit} onChange={e => change(e.target.value)} />}</label>
}
function MediaField({ name, kind, id, attach, remove }: { name: string; kind: 'image' | 'audio'; id: string; attach: (file: File) => void; remove: () => void }) {
  return <div className="grid gap-2"><label className="grid gap-1 text-sm">{name}<input key={id} className={field} type="file" accept={`${kind}/*`} onChange={e => { if (e.target.files?.[0]) attach(e.target.files[0]); e.target.value = '' }} /></label>{id && <div className="flex flex-wrap items-center gap-3 text-sm text-mist">File attached <button className={action} onClick={remove}>Remove file</button></div>}</div>
}
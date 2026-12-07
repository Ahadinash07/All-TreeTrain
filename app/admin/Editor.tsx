'use client'
import { useCallback, useEffect, useState } from 'react'
import type { Content } from '@/lib/content'
import type { Lead, TrackEvent } from '@/lib/leads'
import defaults from '@/content/default.json'
import LeadsPanel from './LeadsPanel'

const IMAGE_KEYS = ['logo', 'image', 'secondImage', 'before', 'after', 'ogImage', 'favicon']
const LONG_KEYS = ['text', 'text2', 'answer', 'body', 'intro', 'description', 'ogDescription', 'keywords', 'consent']
const ICONS = ['check', 'expand', 'clock', 'home', 'building', 'shield']

const HELP: Record<string, string> = {
  phone: 'Used everywhere. Write {phone} in any text to insert it.',
  company: 'Write {company} in any text to insert it.',
  license: 'Write {license} in any text to insert it.',
  siteUrl: 'Your live domain, e.g. https://example.com',
  ogImage: 'Preview image shown when the link is shared.',
  allowIndexing: 'Turn off to hide the site from Google.',
  gtmId: 'GTM-XXXXXXX. If GTM already sends GA4 or Ads, leave those fields empty to avoid double counting.',
  ga4Id: 'G-XXXXXXXXXX',
  googleAdsId: 'AW-123456789',
  googleAdsLeadLabel: 'Conversion label for form leads (the part after the slash).',
  googleAdsCallLabel: 'Optional conversion label for phone-number (tel:) clicks.',
  metaPixelId: 'Numbers only',
  recipientEmails: 'Where leads are sent. Separate several with commas. Empty = server setting.',
  position: 'Which part of the photo stays visible, e.g. 50% 30%',
  target: 'Section id: home, about, services, gallery, before-after, service-areas, reviews, faq, contact',
  sideBySide: 'Show two photos next to each other instead of the drag slider.',
}

const label = (k: string) => k.replace(/([A-Z])/g, ' $1').replace(/(\d)/, ' $1').replace(/^./, (c) => c.toUpperCase())
const empty = (v: any): any =>
  Array.isArray(v) ? [] : typeof v === 'boolean' ? false : v && typeof v === 'object'
    ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, empty(x)])) : ''
const input = 'w-full border border-gray-300 bg-white px-3 py-2.5 text-base sm:text-sm focus:outline-none focus:border-[#F28C28]'
const small = 'border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#F28C28] disabled:opacity-30'

function ImageField({ value, onChange, dark }: { value: string; onChange: (v: string) => void; dark?: boolean }) {
  const [state, setState] = useState('')
  const upload = async (file?: File) => {
    if (!file) return
    setState('Uploading...')
    const body = new FormData()
    body.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body }).catch(() => null)
    const data = await res?.json().catch(() => null)
    if (res?.ok) { onChange(data.path); setState('Uploaded. Press Save to publish.') }
    else setState(data?.error || 'Upload failed')
  }
  return (
    <div className="flex gap-3 items-start">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value ? <img src={value} alt="" className={`w-24 h-24 shrink-0 ${dark ? 'object-contain bg-[#060E09] p-1.5' : 'object-cover bg-gray-100'}`} /> : <div className={`w-24 h-24 shrink-0 ${dark ? 'bg-[#060E09]' : 'bg-gray-100'}`} />}
      <div className="flex-1 min-w-0 space-y-2">
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} className="block w-full text-xs" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className={input} aria-label="Image path" />
        {state && <p role="status" className="text-xs text-[#173F2B]">{state}</p>}
      </div>
    </div>
  )
}

function Field({ name, value, schema, onChange }: { name: string; value: any; schema: any; onChange: (v: any) => void }) {
  if (Array.isArray(value)) {
    const move = (i: number, d: number) => { const next = [...value]; [next[i], next[i + d]] = [next[i + d], next[i]]; onChange(next) }
    return (
      <div className="space-y-2">
        <div className="font-bold text-sm">{label(name)} ({value.length})</div>
        {value.map((item, i) => {
          const title = typeof item === 'string' ? '' : item.title || item.question || item.label || item.heading || item.alt || item.value || ''
          const body = <Field name="" value={item} schema={schema?.[0]} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
          const actions = (
            <div className="flex gap-2">
              <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
              <button type="button" className={small} disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
              <button type="button" className={`${small} text-red-600`} onClick={() => window.confirm('Remove this item?') && onChange(value.filter((_, j) => j !== i))}>Remove</button>
            </div>
          )
          return typeof item === 'string' ? (
            <div key={i} className="flex gap-2 items-start"><div className="flex-1">{body}</div>{actions}</div>
          ) : (
            <details key={i} className="border border-gray-200 bg-gray-50">
              <summary className="cursor-pointer px-3 py-2.5 text-sm font-semibold truncate">{i + 1}. {title || 'New item'}</summary>
              <div className="p-3 space-y-4 border-t border-gray-200">{actions}{body}</div>
            </details>
          )
        })}
        <button type="button" className={small} onClick={() => onChange([...value, empty(schema?.[0] ?? '')])}>+ Add</button>
      </div>
    )
  }
  if (value && typeof value === 'object') {
    return (
      <div className="space-y-4">
        {Object.entries(value).map(([k, v]) => (
          <Field key={k} name={k} value={v} schema={schema?.[k]} onChange={(next) => onChange({ ...value, [k]: next })} />
        ))}
      </div>
    )
  }
  const help = HELP[name] && <span className="block text-xs text-gray-500 font-normal mt-1">{HELP[name]}</span>
  if (typeof value === 'boolean') {
    return (
      <label className="flex items-start gap-3 text-sm font-semibold">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="w-5 h-5 accent-[#F28C28]" />
        <span>{label(name)}{help}</span>
      </label>
    )
  }
  if (IMAGE_KEYS.includes(name)) {
    return <div><div className="text-sm font-semibold mb-1">{label(name)}{help}</div><ImageField value={value} onChange={onChange} dark={name === 'logo' || name === 'favicon'} /></div>
  }
  return (
    <label className="block text-sm font-semibold">
      {name && <span className="block mb-1">{label(name)}</span>}
      {name === 'icon' ? (
        <select value={value} onChange={(e) => onChange(e.target.value)} className={input}>{ICONS.map((i) => <option key={i}>{i}</option>)}</select>
      ) : LONG_KEYS.includes(name) ? (
        <textarea rows={4} value={value} onChange={(e) => onChange(e.target.value)} className={`${input} font-normal`} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className={`${input} font-normal`} />
      )}
      {help}
    </label>
  )
}

export default function Editor({
  initial,
  initialLeads,
  initialEvents,
  storageMode,
}: {
  initial: Content
  initialLeads: Lead[]
  initialEvents: TrackEvent[]
  storageMode: 'kv' | 'ephemeral' | 'disk'
}) {
  const [mode, setMode] = useState<'leads' | 'content'>('leads')
  const [leads, setLeads] = useState<Lead[]>(initialLeads)
  const [events, setEvents] = useState<TrackEvent[]>(initialEvents)
  const [content, setContent] = useState<any>(initial)
  const [saved, setSaved] = useState(JSON.stringify(initial))
  const [tab, setTab] = useState(Object.keys(initial)[0])
  const [status, setStatus] = useState('')
  const dirty = JSON.stringify(content) !== saved

  const save = useCallback(async () => {
    setStatus('Saving...')
    const res = await fetch('/api/admin/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) }).catch(() => null)
    const data = await res?.json().catch(() => null)
    if (res?.ok) { setContent(data.content); setSaved(JSON.stringify(data.content)); setStatus('Saved. The website is updated.') }
    else setStatus(data?.error || 'Could not save')
  }, [content])

  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault() }
    const key = (e: KeyboardEvent) => { if (mode === 'content' && (e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save() } }
    window.addEventListener('beforeunload', leave)
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('beforeunload', leave); window.removeEventListener('keydown', key) }
  }, [dirty, mode, save])

  const logout = async () => {
    await fetch('/api/admin/login', { method: 'DELETE' })
    window.location.reload()
  }

  return (
    <main className="min-h-screen bg-[#F4F1E8]">
      <header className="sticky top-0 z-10 bg-[#060E09] text-white px-4 py-3 flex flex-wrap items-center gap-3">
        <h1 className="font-black font-heading mr-2">Website Admin</h1>
        <div className="flex bg-white/10 p-0.5 mr-auto">
          <button
            type="button"
            onClick={() => setMode('leads')}
            className={`px-3 py-1.5 text-xs font-bold ${mode === 'leads' ? 'bg-[#F28C28] text-white' : 'text-white/75 hover:text-white'}`}
          >
            Leads &amp; Ads ({leads.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('content')}
            className={`px-3 py-1.5 text-xs font-bold ${mode === 'content' ? 'bg-[#F28C28] text-white' : 'text-white/75 hover:text-white'}`}
          >
            Website Content
          </button>
        </div>
        {mode === 'content' && (
          <span role="status" className="text-xs text-white/70">{dirty && status !== 'Saving...' ? 'Unsaved changes' : status}</span>
        )}
        <button onClick={() => window.open('/', '_blank', 'noopener')} className="text-xs font-semibold underline">View site</button>
        <button onClick={logout} className="text-xs font-semibold underline">Log out</button>
        {mode === 'content' && (
          <button onClick={save} disabled={!dirty} className="bg-[#F28C28] px-5 py-2 text-sm font-bold disabled:opacity-40">SAVE</button>
        )}
      </header>
      {mode === 'leads' ? (
        <div className="max-w-7xl mx-auto p-4">
          <LeadsPanel
            leads={leads}
            events={events}
            storageMode={storageMode}
            onChange={(nextLeads, nextEvents) => { setLeads(nextLeads); setEvents(nextEvents) }}
          />
        </div>
      ) : (
        <div className="max-w-5xl mx-auto p-4 md:flex gap-6 items-start">
          <nav className="flex md:flex-col gap-1 overflow-x-auto md:w-48 shrink-0 mb-4 md:sticky md:top-20" aria-label="Content groups">
            {Object.keys(content).map((k) => (
              <button key={k} onClick={() => setTab(k)} aria-current={tab === k} className={`text-left whitespace-nowrap px-3 py-2 text-sm font-semibold ${tab === k ? 'bg-[#173F2B] text-white' : 'bg-white'}`}>
                {label(k)}
              </button>
            ))}
          </nav>
          <section className="flex-1 min-w-0 bg-white p-4 sm:p-6">
            <h2 className="text-xl font-black mb-5 font-heading">{label(tab)}</h2>
            <Field key={tab} name={tab} value={content[tab]} schema={(defaults as any)[tab]} onChange={(v) => setContent((c: any) => ({ ...c, [tab]: v }))} />
          </section>
        </div>
      )}
    </main>
  )
}

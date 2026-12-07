import 'server-only'
import { randomBytes } from 'crypto'
import { promises as fs } from 'fs'
import os from 'os'
import path from 'path'
import { DATA_DIR } from './content'
import { hasKv, kvGetList, kvPrependList, kvReplaceList } from './kv'

const KV_LEADS_KEY = 'att:leads'
const KV_EVENTS_KEY = 'att:events'

const FALLBACK_DIR = path.join(os.tmpdir(), 'all-terrain-data')
let activeDir = DATA_DIR

export const LEADS_FILE = () => path.join(activeDir, 'leads.json')
export const EVENTS_FILE = () => path.join(activeDir, 'events.json')
export const RETENTION_DAYS = 30
const RETENTION_MS = RETENTION_DAYS * 24 * 60 * 60 * 1000
const MAX_LEADS = 10_000
const MAX_EVENTS = 25_000

export type Attribution = {
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmTerm: string
  utmContent: string
  utmId: string
  gclid: string
  gbraid: string
  wbraid: string
  fbclid: string
  msclkid: string
  ttclid: string
  gadSource: string
  gadCampaignId: string
  referrer: string
  landingPage: string
  pageUrl: string
  device: string
}

export type Lead = {
  id: string
  createdAt: string
  name: string
  phone: string
  email: string
  city: string
  service: string
  message: string
  attribution: Attribution
}

export const EVENT_TYPES = [
  'page_view',
  'phone_click',
  'cta_click',
  'form_start',
  'form_submit',
  'service_view',
  'faq_open',
] as const

export type TrackEventType = (typeof EVENT_TYPES)[number]

export type TrackEvent = {
  id: string
  createdAt: string
  type: TrackEventType
  location: string
  label: string
  attribution: Attribution
}

const cleanStr = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export function sanitizeAttribution(raw: unknown): Attribution {
  const a = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return {
    utmSource: cleanStr(a.utmSource, 120),
    utmMedium: cleanStr(a.utmMedium, 120),
    utmCampaign: cleanStr(a.utmCampaign, 160),
    utmTerm: cleanStr(a.utmTerm, 160),
    utmContent: cleanStr(a.utmContent, 160),
    utmId: cleanStr(a.utmId, 120),
    gclid: cleanStr(a.gclid, 200),
    gbraid: cleanStr(a.gbraid, 200),
    wbraid: cleanStr(a.wbraid, 200),
    fbclid: cleanStr(a.fbclid, 200),
    msclkid: cleanStr(a.msclkid, 200),
    ttclid: cleanStr(a.ttclid, 200),
    gadSource: cleanStr(a.gadSource, 60),
    gadCampaignId: cleanStr(a.gadCampaignId, 80),
    referrer: cleanStr(a.referrer, 400),
    landingPage: cleanStr(a.landingPage, 400),
    pageUrl: cleanStr(a.pageUrl, 400),
    device: cleanStr(a.device, 30),
  }
}

// Serialize writes per file so concurrent form submissions or beacons never race.
const locks = new Map<string, Promise<unknown>>()
function withLock<T>(file: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(file) || Promise.resolve()
  const next = prev.catch(() => {}).then(fn)
  locks.set(file, next)
  next.finally(() => {
    if (locks.get(file) === next) locks.delete(file)
  })
  return next
}

async function ensureWritableDir(): Promise<string> {
  try {
    await fs.mkdir(activeDir, { recursive: true })
    return activeDir
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code
    if (activeDir !== FALLBACK_DIR && (code === 'ENOENT' || code === 'EROFS' || code === 'EACCES' || code === 'EPERM')) {
      activeDir = FALLBACK_DIR
      await fs.mkdir(activeDir, { recursive: true })
      return activeDir
    }
    throw e
  }
}

async function readJsonArray<T>(getFile: () => string): Promise<T[]> {
  try {
    const parsed = JSON.parse(await fs.readFile(getFile(), 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') console.error(`Could not read ${getFile()}`, e)
    return []
  }
}

async function writeJsonArray<T>(getFile: () => string, items: T[]): Promise<void> {
  await ensureWritableDir()
  const file = getFile()
  await fs.writeFile(`${file}.tmp`, JSON.stringify(items, null, 2))
  await fs.rename(`${file}.tmp`, file)
}

function pruneExpired<T extends { createdAt: string }>(items: T[], now = Date.now()) {
  const kept: T[] = []
  let pruned = 0
  for (const item of items) {
    const ts = Date.parse(item?.createdAt || '')
    if (Number.isFinite(ts) && now - ts <= RETENTION_MS) kept.push(item)
    else pruned++
  }
  return { kept, pruned }
}

export async function readLeads(): Promise<{ leads: Lead[]; prunedCount: number }> {
  if (hasKv()) {
    const raw = await kvGetList<Lead>(KV_LEADS_KEY)
    const { kept, pruned } = pruneExpired(raw)
    if (pruned > 0) await kvReplaceList(KV_LEADS_KEY, kept)
    return { leads: kept, prunedCount: pruned }
  }
  return withLock('leads', async () => {
    const raw = await readJsonArray<Lead>(LEADS_FILE)
    const { kept, pruned } = pruneExpired(raw)
    if (pruned > 0) await writeJsonArray(LEADS_FILE, kept)
    return { leads: kept, prunedCount: pruned }
  })
}

export async function addLead(input: Omit<Lead, 'id' | 'createdAt'>): Promise<Lead> {
  const lead: Lead = {
    ...input,
    id: `lead_${Date.now()}_${randomBytes(4).toString('hex')}`,
    createdAt: new Date().toISOString(),
  }
  if (hasKv()) {
    await kvPrependList(KV_LEADS_KEY, lead, MAX_LEADS)
    return lead
  }
  return withLock('leads', async () => {
    const raw = await readJsonArray<Lead>(LEADS_FILE)
    const { kept } = pruneExpired(raw)
    const next = [lead, ...kept].slice(0, MAX_LEADS)
    await writeJsonArray(LEADS_FILE, next)
    return lead
  })
}

export async function deleteLead(id: string): Promise<Lead[]> {
  if (hasKv()) {
    const raw = await kvGetList<Lead>(KV_LEADS_KEY)
    const { kept } = pruneExpired(raw)
    const next = kept.filter((l) => l.id !== id)
    await kvReplaceList(KV_LEADS_KEY, next)
    return next
  }
  return withLock('leads', async () => {
    const raw = await readJsonArray<Lead>(LEADS_FILE)
    const { kept } = pruneExpired(raw)
    const next = kept.filter((l) => l.id !== id)
    await writeJsonArray(LEADS_FILE, next)
    return next
  })
}

export async function clearLeads(scope: 'all' | 'expired'): Promise<Lead[]> {
  if (hasKv()) {
    if (scope === 'all') {
      await kvReplaceList(KV_LEADS_KEY, [])
      return []
    }
    const raw = await kvGetList<Lead>(KV_LEADS_KEY)
    const { kept } = pruneExpired(raw)
    await kvReplaceList(KV_LEADS_KEY, kept)
    return kept
  }
  return withLock('leads', async () => {
    if (scope === 'all') {
      await writeJsonArray(LEADS_FILE, [])
      return []
    }
    const raw = await readJsonArray<Lead>(LEADS_FILE)
    const { kept } = pruneExpired(raw)
    await writeJsonArray(LEADS_FILE, kept)
    return kept
  })
}

export async function readEvents(): Promise<{ events: TrackEvent[]; prunedCount: number }> {
  if (hasKv()) {
    const raw = await kvGetList<TrackEvent>(KV_EVENTS_KEY)
    const { kept, pruned } = pruneExpired(raw)
    if (pruned > 0) await kvReplaceList(KV_EVENTS_KEY, kept)
    return { events: kept, prunedCount: pruned }
  }
  return withLock('events', async () => {
    const raw = await readJsonArray<TrackEvent>(EVENTS_FILE)
    const { kept, pruned } = pruneExpired(raw)
    if (pruned > 0) await writeJsonArray(EVENTS_FILE, kept)
    return { events: kept, prunedCount: pruned }
  })
}

export async function addEvent(input: Omit<TrackEvent, 'id' | 'createdAt'>): Promise<void> {
  const event: TrackEvent = {
    ...input,
    id: `evt_${Date.now()}_${randomBytes(3).toString('hex')}`,
    createdAt: new Date().toISOString(),
  }
  if (hasKv()) {
    await kvPrependList(KV_EVENTS_KEY, event, MAX_EVENTS)
    return
  }
  return withLock('events', async () => {
    const raw = await readJsonArray<TrackEvent>(EVENTS_FILE)
    const { kept } = pruneExpired(raw)
    const next = [event, ...kept].slice(0, MAX_EVENTS)
    await writeJsonArray(EVENTS_FILE, next)
  })
}

export async function clearEvents(scope: 'all' | 'expired'): Promise<TrackEvent[]> {
  if (hasKv()) {
    if (scope === 'all') {
      await kvReplaceList(KV_EVENTS_KEY, [])
      return []
    }
    const raw = await kvGetList<TrackEvent>(KV_EVENTS_KEY)
    const { kept } = pruneExpired(raw)
    await kvReplaceList(KV_EVENTS_KEY, kept)
    return kept
  }
  return withLock('events', async () => {
    if (scope === 'all') {
      await writeJsonArray(EVENTS_FILE, [])
      return []
    }
    const raw = await readJsonArray<TrackEvent>(EVENTS_FILE)
    const { kept } = pruneExpired(raw)
    await writeJsonArray(EVENTS_FILE, kept)
    return kept
  })
}

/** Detect the ad platform label for display & CSV export. */
export function adChannel(a: Attribution): string {
  if (a.gclid || a.gbraid || a.wbraid || a.gadSource) return 'Google Ads'
  if (a.fbclid) return 'Meta Ads'
  if (a.msclkid) return 'Microsoft Ads'
  if (a.ttclid) return 'TikTok Ads'
  if (a.utmSource) return a.utmMedium ? `${a.utmSource} / ${a.utmMedium}` : a.utmSource
  if (a.referrer) {
    try {
      return `Referral (${new URL(a.referrer).hostname})`
    } catch {
      return 'Referral'
    }
  }
  return 'Direct'
}

// Neutralize spreadsheet formula injection while keeping normal phone numbers intact.
function csvCell(value: unknown): string {
  let s = String(value ?? '')
  if (/^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && !/^[+-]?[\d\s().-]+$/.test(s))) {
    s = `'${s}`
  }
  return `"${s.replace(/"/g, '""')}"`
}

export function leadsToCsv(leads: Lead[]): string {
  const headers = [
    'ID',
    'Submitted At (ISO)',
    'Name',
    'Phone',
    'Email',
    'City / ZIP',
    'Service',
    'Message',
    'Channel',
    'Device',
    'UTM Source',
    'UTM Medium',
    'UTM Campaign',
    'UTM Term',
    'UTM Content',
    'UTM ID',
    'GCLID',
    'GBRAID',
    'WBRAID',
    'FBCLID',
    'MSCLKID',
    'TTCLID',
    'Landing Page',
    'Referrer',
  ]
  const rows = leads.map((l) => {
    const a = l.attribution || sanitizeAttribution(null)
    return [
      l.id,
      l.createdAt,
      l.name,
      l.phone,
      l.email,
      l.city,
      l.service,
      l.message,
      adChannel(a),
      a.device,
      a.utmSource,
      a.utmMedium,
      a.utmCampaign,
      a.utmTerm,
      a.utmContent,
      a.utmId,
      a.gclid,
      a.gbraid,
      a.wbraid,
      a.fbclid,
      a.msclkid,
      a.ttclid,
      a.landingPage,
      a.referrer,
    ].map(csvCell).join(',')
  })
  return `\uFEFF${headers.map(csvCell).join(',')}\r\n${rows.join('\r\n')}`
}

export function eventsToCsv(events: TrackEvent[]): string {
  const headers = [
    'ID',
    'Timestamp (ISO)',
    'Event Type',
    'Location',
    'Label',
    'Channel',
    'Device',
    'UTM Source',
    'UTM Medium',
    'UTM Campaign',
    'UTM Term',
    'UTM Content',
    'GCLID',
    'FBCLID',
    'MSCLKID',
    'Landing Page',
    'Referrer',
  ]
  const rows = events.map((e) => {
    const a = e.attribution || sanitizeAttribution(null)
    return [
      e.id,
      e.createdAt,
      e.type,
      e.location,
      e.label,
      adChannel(a),
      a.device,
      a.utmSource,
      a.utmMedium,
      a.utmCampaign,
      a.utmTerm,
      a.utmContent,
      a.gclid,
      a.fbclid,
      a.msclkid,
      a.landingPage,
      a.referrer,
    ].map(csvCell).join(',')
  })
  return `\uFEFF${headers.map(csvCell).join(',')}\r\n${rows.join('\r\n')}`
}

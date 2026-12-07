import 'server-only'
import { randomBytes } from 'crypto'
import { promises as fs } from 'fs'
import os from 'os'
import path from 'path'
import { hasBlob, mutateBlobJson, readBlobJson, writeBlobJson } from './blob'
import { DATA_DIR } from './content'

const FALLBACK_DIR = path.join(os.tmpdir(), 'all-terrain-data')
const BLOB_LEADS_PATH = 'data/leads.json'
let activeDir = DATA_DIR

export const LEADS_FILE = () => path.join(activeDir, 'leads.json')
export const RETENTION_DAYS = 30
const RETENTION_MS = RETENTION_DAYS * 24 * 60 * 60 * 1000
const MAX_LEADS = 10_000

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

// Serialize local disk writes so concurrent form submissions never race.
let diskLock: Promise<unknown> = Promise.resolve()
function withDiskLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = diskLock.catch(() => {}).then(fn)
  diskLock = next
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

async function readLocalLeads(): Promise<Lead[]> {
  try {
    const parsed = JSON.parse(await fs.readFile(LEADS_FILE(), 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') console.error('Could not read leads.json', e)
    return []
  }
}

async function writeLocalLeads(items: Lead[]): Promise<void> {
  await ensureWritableDir()
  const file = LEADS_FILE()
  await fs.writeFile(`${file}.tmp`, JSON.stringify(items, null, 2))
  await fs.rename(`${file}.tmp`, file)
}

function pruneExpired(items: Lead[], now = Date.now()) {
  const kept: Lead[] = []
  let pruned = 0
  for (const item of items) {
    const ts = Date.parse(item?.createdAt || '')
    if (Number.isFinite(ts) && now - ts <= RETENTION_MS) kept.push(item)
    else pruned++
  }
  return { kept, pruned }
}

export async function readLeads(): Promise<{ leads: Lead[]; prunedCount: number }> {
  if (hasBlob()) {
    const { data, etag } = await readBlobJson<Lead[]>(BLOB_LEADS_PATH)
    const raw = Array.isArray(data) ? data : []
    const { kept, pruned } = pruneExpired(raw)
    if (pruned > 0) await writeBlobJson(BLOB_LEADS_PATH, kept, etag).catch(() => {})
    return { leads: kept, prunedCount: pruned }
  }
  return withDiskLock(async () => {
    const raw = await readLocalLeads()
    const { kept, pruned } = pruneExpired(raw)
    if (pruned > 0) await writeLocalLeads(kept)
    return { leads: kept, prunedCount: pruned }
  })
}

export async function addLead(input: Omit<Lead, 'id' | 'createdAt'>): Promise<Lead> {
  const lead: Lead = {
    ...input,
    id: `lead_${Date.now()}_${randomBytes(4).toString('hex')}`,
    createdAt: new Date().toISOString(),
  }
  if (hasBlob()) {
    await mutateBlobJson<Lead[]>(BLOB_LEADS_PATH, [], (current) => {
      const { kept } = pruneExpired(Array.isArray(current) ? current : [])
      return [lead, ...kept].slice(0, MAX_LEADS)
    })
    return lead
  }
  return withDiskLock(async () => {
    const raw = await readLocalLeads()
    const { kept } = pruneExpired(raw)
    const next = [lead, ...kept].slice(0, MAX_LEADS)
    await writeLocalLeads(next)
    return lead
  })
}

export async function deleteLead(id: string): Promise<Lead[]> {
  if (hasBlob()) {
    return mutateBlobJson<Lead[]>(BLOB_LEADS_PATH, [], (current) => {
      const { kept } = pruneExpired(Array.isArray(current) ? current : [])
      return kept.filter((l) => l.id !== id)
    })
  }
  return withDiskLock(async () => {
    const raw = await readLocalLeads()
    const { kept } = pruneExpired(raw)
    const next = kept.filter((l) => l.id !== id)
    await writeLocalLeads(next)
    return next
  })
}

export async function clearLeads(scope: 'all' | 'expired'): Promise<Lead[]> {
  if (hasBlob()) {
    if (scope === 'all') {
      await mutateBlobJson<Lead[]>(BLOB_LEADS_PATH, [], () => [])
      return []
    }
    return mutateBlobJson<Lead[]>(BLOB_LEADS_PATH, [], (current) => {
      const { kept } = pruneExpired(Array.isArray(current) ? current : [])
      return kept
    })
  }
  return withDiskLock(async () => {
    if (scope === 'all') {
      await writeLocalLeads([])
      return []
    }
    const raw = await readLocalLeads()
    const { kept } = pruneExpired(raw)
    await writeLocalLeads(kept)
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

import 'server-only'
import { randomBytes } from 'crypto'
import { promises as fs } from 'fs'
import path from 'path'
import { DATA_DIR } from './content'

export const LEADS_FILE = path.join(DATA_DIR, 'leads.json')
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

// Serialize writes so concurrent form submissions never race or corrupt leads.json.
let writeLock: Promise<unknown> = Promise.resolve()
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeLock.catch(() => {}).then(fn)
  writeLock = next
  return next
}

async function readLocalLeads(): Promise<Lead[]> {
  try {
    const parsed = JSON.parse(await fs.readFile(LEADS_FILE, 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') console.error('Could not read leads.json', e)
    return []
  }
}

async function writeLocalLeads(items: Lead[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(`${LEADS_FILE}.tmp`, JSON.stringify(items, null, 2))
  await fs.rename(`${LEADS_FILE}.tmp`, LEADS_FILE)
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
  return withLock(async () => {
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
  return withLock(async () => {
    const raw = await readLocalLeads()
    const { kept } = pruneExpired(raw)
    const next = [lead, ...kept].slice(0, MAX_LEADS)
    await writeLocalLeads(next)
    return lead
  })
}

export async function deleteLead(id: string): Promise<Lead[]> {
  return withLock(async () => {
    const raw = await readLocalLeads()
    const { kept } = pruneExpired(raw)
    const next = kept.filter((l) => l.id !== id)
    await writeLocalLeads(next)
    return next
  })
}

export async function clearLeads(scope: 'all' | 'expired'): Promise<Lead[]> {
  return withLock(async () => {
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

import 'server-only'
import { promises as fs } from 'fs'
import path from 'path'
import { cache } from 'react'
import defaults from '@/content/default.json'

export type Content = typeof defaults

// Live data (edited from /admin) is kept outside the build, so changes show up without rebuilding.
export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data')
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads')
const FILE = path.join(DATA_DIR, 'content.json')

const blank = (v: any): any =>
  Array.isArray(v) ? v : typeof v === 'boolean' ? false : v && typeof v === 'object'
    ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : ''

// Keeps only known keys with the right types; anything missing comes from `def`.
function conform(value: any, def: any): any {
  if (Array.isArray(def)) {
    if (!Array.isArray(value)) return def
    const item = blank(def[0])
    return value.slice(0, 100).map((v) => conform(v, item))
  }
  if (def && typeof def === 'object') {
    return Object.fromEntries(Object.keys(def).map((k) => [k, conform(value?.[k], def[k])]))
  }
  if (typeof value !== typeof def) return def
  return typeof value === 'string' ? value.slice(0, 20000) : value
}

let cachedRaw: { file: string; mtimeMs: number; data: Content } | null = null

export async function readRawContent(): Promise<Content> {
  try {
    const stat = await fs.stat(FILE)
    if (cachedRaw && cachedRaw.file === FILE && cachedRaw.mtimeMs === stat.mtimeMs) {
      return cachedRaw.data
    }
    const parsed = conform(JSON.parse(await fs.readFile(FILE, 'utf8')), defaults)
    cachedRaw = { file: FILE, mtimeMs: stat.mtimeMs, data: parsed }
    return parsed
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') console.error('Could not read content.json, using defaults', e)
    cachedRaw = null
    return defaults
  }
}

export async function writeContent(input: unknown) {
  const next = conform(input, defaults)
  await fs.mkdir(path.join(DATA_DIR, 'backups'), { recursive: true })
  await fs.copyFile(FILE, path.join(DATA_DIR, 'backups', `content-${Date.now()}.json`)).catch(() => {})
  const old = (await fs.readdir(path.join(DATA_DIR, 'backups'))).sort().slice(0, -20)
  await Promise.all(old.map((f) => fs.unlink(path.join(DATA_DIR, 'backups', f))))
  await fs.writeFile(`${FILE}.tmp`, JSON.stringify(next, null, 2))
  await fs.rename(`${FILE}.tmp`, FILE)
  const stat = await fs.stat(FILE).catch(() => null)
  cachedRaw = stat ? { file: FILE, mtimeMs: stat.mtimeMs, data: next } : null
  return next
}

/** Content for public pages, with {phone}, {company}, {license} and {year} filled in. */
export const getContent = cache(async (): Promise<Content> => {
  const raw = await readRawContent()
  const vars: Record<string, string> = {
    phone: raw.business.phone, company: raw.business.company, license: raw.business.license, year: String(new Date().getFullYear()),
  }
  const fill = (v: any): any =>
    typeof v === 'string' ? v.replace(/\{(phone|company|license|year)\}/g, (_, k) => vars[k])
      : Array.isArray(v) ? v.map(fill)
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)])) : v
  return fill(raw)
})

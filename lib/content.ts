import 'server-only'
import { promises as fs } from 'fs'
import os from 'os'
import path from 'path'
import { cache } from 'react'
import defaults from '@/content/default.json'
import { hasBlob, readBlobJson, writeBlobJson } from './blob'

const BLOB_CONTENT_PATH = 'data/content.json'

export type Content = typeof defaults

// Live data (edited from /admin) is kept outside the build, so changes show up without rebuilding.
// Serverless hosts like Vercel have a read-only /var/task root, so fall back to /tmp there.
export const DATA_DIR =
  process.env.DATA_DIR ||
  (process.env.VERCEL ? path.join(os.tmpdir(), 'all-terrain-data') : path.join(process.cwd(), 'data'))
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

export async function readRawContent(): Promise<Content> {
  if (hasBlob()) {
    try {
      const { data } = await readBlobJson<unknown>(BLOB_CONTENT_PATH)
      if (data) return conform(data, defaults)
    } catch (e) {
      console.error('Could not read content.json from Blob, using defaults', e)
    }
    return defaults
  }
  try {
    return conform(JSON.parse(await fs.readFile(FILE, 'utf8')), defaults)
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') console.error('Could not read content.json, using defaults', e)
    return defaults
  }
}

export async function writeContent(input: unknown) {
  const next = conform(input, defaults)
  if (hasBlob()) {
    await writeBlobJson(BLOB_CONTENT_PATH, next)
    return next
  }
  await fs.mkdir(path.join(DATA_DIR, 'backups'), { recursive: true })
  await fs.copyFile(FILE, path.join(DATA_DIR, 'backups', `content-${Date.now()}.json`)).catch(() => {})
  const old = (await fs.readdir(path.join(DATA_DIR, 'backups'))).sort().slice(0, -20)
  await Promise.all(old.map((f) => fs.unlink(path.join(DATA_DIR, 'backups', f))))
  await fs.writeFile(`${FILE}.tmp`, JSON.stringify(next, null, 2))
  await fs.rename(`${FILE}.tmp`, FILE)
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

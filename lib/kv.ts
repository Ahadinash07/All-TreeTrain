import 'server-only'

const KV_URL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/$/, '')
const KV_TOKEN = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim()

export const hasKv = () => Boolean(KV_URL && KV_TOKEN)
export const isEphemeralServerless = () => Boolean(process.env.VERCEL && !hasKv() && !process.env.DATA_DIR)

async function kvCommand<T = unknown>(command: unknown[]): Promise<T> {
  const res = await fetch(KV_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    cache: 'no-store',
  })
  if (!res.ok) {
    throw new Error(`KV error ${res.status}: ${await res.text().catch(() => '')}`)
  }
  const data = (await res.json()) as { result?: T; error?: string }
  if (data.error) throw new Error(`KV command error: ${data.error}`)
  return data.result as T
}

async function kvPipeline(commands: unknown[][]): Promise<void> {
  if (commands.length === 0) return
  const res = await fetch(`${KV_URL}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
    cache: 'no-store',
  })
  if (!res.ok) {
    throw new Error(`KV pipeline error ${res.status}: ${await res.text().catch(() => '')}`)
  }
}

export async function kvGetJson<T>(key: string): Promise<T | null> {
  const raw = await kvCommand<string | null>(['GET', key])
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export async function kvSetJson(key: string, value: unknown): Promise<void> {
  await kvCommand(['SET', key, JSON.stringify(value)])
}

export async function kvGetList<T>(key: string): Promise<T[]> {
  const rows = await kvCommand<string[] | null>(['LRANGE', key, 0, -1])
  if (!Array.isArray(rows)) return []
  const out: T[] = []
  for (const row of rows) {
    try {
      out.push(JSON.parse(row) as T)
    } catch {}
  }
  return out
}

export async function kvPrependList<T>(key: string, item: T, maxItems: number): Promise<void> {
  await kvPipeline([
    ['LPUSH', key, JSON.stringify(item)],
    ['LTRIM', key, 0, maxItems - 1],
  ])
}

export async function kvReplaceList<T>(key: string, items: T[]): Promise<void> {
  const cmds: unknown[][] = [['DEL', key]]
  const encoded = items.map((item) => JSON.stringify(item))
  for (let i = 0; i < encoded.length; i += 200) {
    cmds.push(['RPUSH', key, ...encoded.slice(i, i + 200)])
  }
  await kvPipeline(cmds)
}

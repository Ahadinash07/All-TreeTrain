import { NextRequest, NextResponse } from 'next/server'
import { EVENT_TYPES, TrackEventType, addEvent, sanitizeAttribution } from '@/lib/leads'

export const runtime = 'nodejs'

const ALLOWED = new Set<string>(EVENT_TYPES)
const hits = new Map<string, number[]>()

function limited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 120
}

function allowedOrigin(req: NextRequest) {
  try {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host')
    const origin = req.headers.get('origin') || req.headers.get('referer') || ''
    return Boolean(host && origin && new URL(origin).host === host)
  } catch {
    return false
  }
}

export async function POST(req: NextRequest) {
  if (!allowedOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 })
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  if (limited(ip)) return NextResponse.json({ ok: false }, { status: 429 })

  const raw = await req.text()
  if (raw.length > 8192) return NextResponse.json({ ok: false }, { status: 413 })

  let body: any = null
  try {
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const type = typeof body?.type === 'string' ? body.type : ''
  if (!ALLOWED.has(type)) return NextResponse.json({ ok: false }, { status: 400 })

  const location = typeof body?.location === 'string' ? body.location.trim().slice(0, 100) : ''
  const label = typeof body?.label === 'string' ? body.label.trim().slice(0, 160) : ''
  const attribution = sanitizeAttribution(body?.attribution)

  await addEvent({ type: type as TrackEventType, location, label, attribution })
  return NextResponse.json({ ok: true })
}

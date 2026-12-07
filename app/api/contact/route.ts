import { NextRequest, NextResponse } from 'next/server'
import { addLead, sanitizeAttribution } from '@/lib/leads'

export const runtime = 'nodejs'

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 10
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
    if (limited(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

    const body = await request.json().catch(() => null)
    if (!body) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

    if (body.website) return NextResponse.json({ success: true })

    const name = clean(body.name, 100)
    const phone = clean(body.phone, 30)
    const email = clean(body.email, 120)
    const city = clean(body.city, 100)
    const service = clean(body.service, 60)
    const message = clean(body.message, 2000)

    if (!name || !phone || !city || !service) {
      return NextResponse.json({ error: 'Required fields are missing' }, { status: 400 })
    }
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    const attribution = sanitizeAttribution(body.attribution)

    const lead = await addLead({
      name,
      phone,
      email: validEmail ? email : '',
      city,
      service,
      message,
      attribution,
    })

    return NextResponse.json({ success: true, id: lead.id })
  } catch (error) {
    console.error('Contact form error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

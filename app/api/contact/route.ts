import { NextRequest, NextResponse } from 'next/server'
import { readRawContent } from '@/lib/content'
import { addLead, sanitizeAttribution } from '@/lib/leads'
import { sendLeadEmail } from '@/lib/mail'

export const runtime = 'nodejs'

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  if (hits.size > 1000) {
    hits.forEach((ts, k) => {
      const fresh = ts.filter((t) => now - t < 10 * 60 * 1000)
      if (fresh.length) hits.set(k, fresh)
      else hits.delete(k)
    })
  }
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 10
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      request.headers.get('x-real-ip')?.trim() ||
      'unknown'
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
    const cleanEmail = validEmail ? email : ''
    const attribution = sanitizeAttribution(body.attribution)
    const clientEmailed = body.clientEmailed === true

    const content = await readRawContent().catch(() => null)
    const mailResult = clientEmailed
      ? { status: 'sent' as const }
      : await sendLeadEmail({
          lead: {
            name,
            phone,
            email: cleanEmail,
            city,
            service,
            message,
            attribution,
          },
          recipientEmails: content?.leads.recipientEmails,
          siteUrl: content?.seo.siteUrl,
          company: content?.business.company,
        })

    let leadId: string | undefined
    let leadSaved = false
    try {
      const lead = await addLead({
        name,
        phone,
        email: cleanEmail,
        city,
        service,
        message,
        emailStatus: mailResult.status,
        attribution,
      })
      leadId = lead.id
      leadSaved = true
    } catch (e) {
      console.error('Lead JSON capture failed:', e)
    }

    if (leadSaved || mailResult.status === 'sent') {
      return NextResponse.json({ success: true, id: leadId, emailStatus: mailResult.status })
    }

    return NextResponse.json({ error: 'Could not save or send request' }, { status: 500 })
  } catch (error) {
    console.error('Contact form error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

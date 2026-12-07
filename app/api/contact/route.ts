import { NextRequest, NextResponse } from 'next/server'
import { readRawContent } from '@/lib/content'
import { addLead, adChannel, sanitizeAttribution } from '@/lib/leads'

export const runtime = 'nodejs'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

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

    const rawKey = (process.env.RESEND_API_KEY || '').trim()
    const apiKey = rawKey && rawKey !== 're_xxxxxxxxxxxx' ? rawKey : ''
    // Recipients set in /admin take priority over the server setting.
    const adminTo = await readRawContent().then((c) => c.leads.recipientEmails.trim()).catch(() => '')
    const rawTo = adminTo || (process.env.LEAD_TO_EMAIL || '').trim()
    const to = rawTo && rawTo !== 'you@example.com' ? rawTo : ''
    const from = process.env.LEAD_FROM_EMAIL || 'All Terrain Leads <onboarding@resend.dev>'

    let emailStatus: 'sent' | 'failed' | 'unconfigured' = 'unconfigured'

    if (apiKey && to) {
      const rows: [string, string][] = [
        ['Name', name],
        ['Phone', phone],
        ['Email', validEmail ? email : 'Not provided'],
        ['City / ZIP', city],
        ['Service', service],
        ['Message', message || 'Not provided'],
      ]
      const adRows: [string, string][] = [
        ['Channel', adChannel(attribution)],
        ...(attribution.utmCampaign ? [['Campaign', attribution.utmCampaign] as [string, string]] : []),
        ...(attribution.utmSource || attribution.utmMedium
          ? [['Source / Medium', [attribution.utmSource, attribution.utmMedium].filter(Boolean).join(' / ')] as [string, string]]
          : []),
        ...(attribution.utmTerm ? [['Keyword', attribution.utmTerm] as [string, string]] : []),
        ...(attribution.gclid ? [['GCLID', attribution.gclid] as [string, string]] : []),
        ...(attribution.fbclid ? [['FBCLID', attribution.fbclid] as [string, string]] : []),
        ...(attribution.msclkid ? [['MSCLKID', attribution.msclkid] as [string, string]] : []),
        ...(attribution.device ? [['Device', attribution.device] as [string, string]] : []),
      ]

      const renderTable = (items: [string, string][]) =>
        `<table style="width:100%;border-collapse:collapse">${items
          .map(
            ([k, v]) =>
              `<tr><td style="padding:8px 12px;border:1px solid #e5e7eb;background:#f4f1e8;font-weight:bold;width:130px">${esc(k)}</td><td style="padding:8px 12px;border:1px solid #e5e7eb;white-space:pre-wrap">${esc(v)}</td></tr>`
          )
          .join('')}</table>`

      const html = `<div style="font-family:Arial,sans-serif;max-width:560px">
<h2 style="margin:0 0 12px;color:#173F2B">New free estimate request</h2>
${renderTable(rows)}
<h3 style="margin:18px 0 8px;font-size:14px;color:#173F2B">Ad Attribution</h3>
${renderTable(adRows)}
<p style="margin-top:16px"><a href="tel:${esc(phone.replace(/[^\d+]/g, ''))}" style="background:#F28C28;color:#fff;padding:10px 18px;text-decoration:none;font-weight:bold">Call ${esc(name)}</a></p>
</div>`
      const text = [...rows, ['---', '---'], ...adRows].map(([k, v]) => `${k}: ${v}`).join('\n')

      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from,
            to: to.split(',').map((s) => s.trim()).filter(Boolean),
            subject: `New estimate request: ${service} (${city})`,
            html,
            text,
            ...(validEmail ? { reply_to: email } : {}),
          }),
        })
        if (res.ok) emailStatus = 'sent'
        else {
          emailStatus = 'failed'
          console.error('Resend error', res.status, await res.text())
        }
      } catch (e) {
        emailStatus = 'failed'
        console.error('Resend fetch error', e)
      }
    } else {
      console.error('Lead not emailed: RESEND_API_KEY or LEAD_TO_EMAIL is not set', { name, phone, city, service })
    }

    // Always capture the lead in data/leads.json so no paid ad lead is lost even if email fails.
    let leadSaved = false
    try {
      await addLead({
        name,
        phone,
        email: validEmail ? email : '',
        city,
        service,
        message,
        emailStatus,
        attribution,
      })
      leadSaved = true
    } catch (e) {
      console.error('Lead JSON capture failed:', e)
    }

    if (emailStatus === 'sent' || leadSaved) {
      return NextResponse.json({ success: true, emailStatus, captured: leadSaved })
    }
    if (emailStatus === 'unconfigured') {
      return NextResponse.json({ error: 'Email service not configured' }, { status: 500 })
    }
    return NextResponse.json({ error: 'Could not send request' }, { status: 502 })
  } catch (error) {
    console.error('Contact form error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

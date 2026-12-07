import { NextRequest, NextResponse } from 'next/server'
import { isLoggedIn, sameOrigin } from '@/lib/auth'
import { hasKv, isEphemeralServerless } from '@/lib/kv'
import {
  RETENTION_DAYS,
  clearEvents,
  clearLeads,
  deleteLead,
  eventsToCsv,
  leadsToCsv,
  readEvents,
  readLeads,
} from '@/lib/leads'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  if (!isLoggedIn()) return NextResponse.json({ error: 'Please log in again.' }, { status: 401 })

  const [{ leads, prunedCount: leadsPruned }, { events, prunedCount: eventsPruned }] = await Promise.all([
    readLeads(),
    readEvents(),
  ])

  const format = req.nextUrl.searchParams.get('format')
  const type = req.nextUrl.searchParams.get('type')
  if (format === 'csv') {
    const day = new Date().toISOString().slice(0, 10)
    const isEvents = type === 'events'
    const csv = isEvents ? eventsToCsv(events) : leadsToCsv(leads)
    const filename = isEvents ? `ad-events-${day}.csv` : `all-terrain-leads-${day}.csv`
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    })
  }

  return NextResponse.json({
    leads,
    events,
    retentionDays: RETENTION_DAYS,
    storageMode: hasKv() ? 'kv' : isEphemeralServerless() ? 'ephemeral' : 'disk',
    pruned: { leads: leadsPruned, events: eventsPruned },
  })
}

export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req) || !isLoggedIn()) {
    return NextResponse.json({ error: 'Please log in again.' }, { status: 401 })
  }

  const id = req.nextUrl.searchParams.get('id')
  const scope = req.nextUrl.searchParams.get('scope')

  if (id) {
    const leads = await deleteLead(id)
    return NextResponse.json({ leads })
  }
  if (scope === 'expired') {
    const [leads, events] = await Promise.all([clearLeads('expired'), clearEvents('expired')])
    return NextResponse.json({ leads, events })
  }
  if (scope === 'all_leads') {
    const leads = await clearLeads('all')
    return NextResponse.json({ leads })
  }
  if (scope === 'all_events') {
    const events = await clearEvents('all')
    return NextResponse.json({ events })
  }

  return NextResponse.json({ error: 'Missing id or scope' }, { status: 400 })
}

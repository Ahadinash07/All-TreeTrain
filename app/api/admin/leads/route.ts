import { NextRequest, NextResponse } from 'next/server'
import { isLoggedIn, sameOrigin } from '@/lib/auth'
import { hasBlob } from '@/lib/blob'
import {
  RETENTION_DAYS,
  clearLeads,
  deleteLead,
  leadsToCsv,
  readLeads,
} from '@/lib/leads'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  if (!isLoggedIn()) return NextResponse.json({ error: 'Please log in again.' }, { status: 401 })

  const { leads, prunedCount } = await readLeads()

  if (req.nextUrl.searchParams.get('format') === 'csv') {
    const day = new Date().toISOString().slice(0, 10)
    const csv = leadsToCsv(leads)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="all-terrain-leads-${day}.csv"`,
        'Cache-Control': 'no-store',
      },
    })
  }

  return NextResponse.json({
    leads,
    retentionDays: RETENTION_DAYS,
    storageMode: hasBlob() ? 'blob' : process.env.VERCEL ? 'ephemeral' : 'disk',
    pruned: prunedCount,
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
    const leads = await clearLeads('expired')
    return NextResponse.json({ leads })
  }
  if (scope === 'all_leads' || scope === 'all') {
    const leads = await clearLeads('all')
    return NextResponse.json({ leads })
  }

  return NextResponse.json({ error: 'Missing id or scope' }, { status: 400 })
}

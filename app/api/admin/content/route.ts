import { NextRequest, NextResponse } from 'next/server'
import { isLoggedIn, sameOrigin } from '@/lib/auth'
import { writeContent } from '@/lib/content'

export async function PUT(req: NextRequest) {
  if (!sameOrigin(req) || !isLoggedIn()) return NextResponse.json({ error: 'Please log in again.' }, { status: 401 })
  const text = await req.text()
  if (text.length > 1_000_000) return NextResponse.json({ error: 'Content is too large' }, { status: 413 })
  try {
    return NextResponse.json({ content: await writeContent(JSON.parse(text)) })
  } catch (e) {
    console.error('Save failed', e)
    return NextResponse.json({ error: 'Could not save. Check that the data folder is writable.' }, { status: 500 })
  }
}

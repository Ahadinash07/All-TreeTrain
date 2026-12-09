import { NextRequest, NextResponse } from 'next/server'
import { COOKIE, MAX_AGE, adminPassword, createToken, same, sameOrigin } from '@/lib/auth'

let attempts: { ip: string; at: number }[] = []

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const password = adminPassword()
  if (!password) return NextResponse.json({ error: 'Set ADMIN_PASSWORD (10+ characters) on the server first.' }, { status: 500 })

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown'
  attempts = attempts.filter((a) => Date.now() - a.at < 15 * 60 * 1000)
  if (attempts.length >= 30 || attempts.filter((a) => a.ip === ip).length >= 5)
    return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 })

  const body = await req.json().catch(() => null)
  if (!same(String(body?.password ?? ''), password)) {
    attempts.push({ ip, at: Date.now() })
    return NextResponse.json({ error: 'Wrong password' }, { status: 401 })
  }
  const res = NextResponse.json({ ok: true })
  const https = (req.headers.get('x-forwarded-proto') || req.nextUrl.protocol).startsWith('https')
  res.cookies.set(COOKIE, createToken(), { httpOnly: true, sameSite: 'strict', secure: https, path: '/', maxAge: MAX_AGE })
  return res
}

export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const res = NextResponse.json({ ok: true })
  res.cookies.delete(COOKIE)
  return res
}

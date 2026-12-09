import { NextRequest, NextResponse } from 'next/server'

export function middleware(req: NextRequest) {
  const rawHost = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').toLowerCase()
  const bareHost = rawHost.split(':')[0]

  if (!bareHost || bareHost === 'localhost' || bareHost === '127.0.0.1' || /^(\d+\.){3}\d+$/.test(bareHost)) {
    return NextResponse.next()
  }

  const proto = (req.headers.get('x-forwarded-proto') || req.nextUrl.protocol.replace(':', '')).toLowerCase()
  const hasWww = bareHost.startsWith('www.')

  if (hasWww || proto === 'http') {
    const cleanHost = hasWww ? bareHost.slice(4) : bareHost
    const url = req.nextUrl.clone()
    url.protocol = 'https:'
    url.hostname = cleanHost
    url.port = ''
    return NextResponse.redirect(url, 301)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/|api/|images/|media/|favicon\\.ico).*)'],
}

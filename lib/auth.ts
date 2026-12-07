import 'server-only'
import { createHash, createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'

export const COOKIE = 'admin_session'
export const MAX_AGE = 60 * 60 * 8

export const adminPassword = () => {
  const p = process.env.ADMIN_PASSWORD || ''
  return p.length >= 10 ? p : null
}
const hash = (s: string) => createHash('sha256').update(s).digest()
export const same = (a: string, b: string) => timingSafeEqual(hash(a), hash(b))
// Signed with the password, so changing it logs everyone out.
const sign = (exp: string) => createHmac('sha256', hash(`session:${adminPassword()}`)).update(exp).digest('hex')

export const createToken = () => {
  const exp = String(Date.now() + MAX_AGE * 1000)
  return `${exp}.${sign(exp)}`
}
export function isLoggedIn() {
  if (!adminPassword()) return false
  const [exp, sig] = (cookies().get(COOKIE)?.value || '').split('.')
  return Boolean(exp && sig && Number(exp) > Date.now() && same(sig, sign(exp)))
}
/** Rejects cross-site requests to admin APIs. */
export const sameOrigin = (req: Request) => {
  try {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host')
    return new URL(req.headers.get('origin') || '').host === host
  } catch {
    return false
  }
}

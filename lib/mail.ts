import 'server-only'
import { spawn } from 'child_process'
import { randomBytes } from 'crypto'
import { constants as fsConstants, promises as fs } from 'fs'
import net from 'net'
import tls from 'tls'
import { adChannel, type Attribution } from './leads'

export type LeadEmailPayload = {
  name: string
  phone: string
  email: string
  city: string
  service: string
  message: string
  attribution: Attribution
  createdAt?: string
}

export type EmailSendResult = {
  status: 'sent' | 'failed' | 'unconfigured'
  transport?: 'smtp' | 'sendmail'
  error?: string
}

const DEFAULT_RECIPIENT = 'allterraints@gmail.com'
const TIMEOUT_MS = 10_000
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const stripHeaderBreaks = (s: string) => s.replace(/[\r\n\0]+/g, ' ').trim()

function encodeHeader(value: string): string {
  const clean = stripHeaderBreaks(value)
  if (!clean) return ''
  return /^[\x20-\x7E]*$/.test(clean) ? clean : `=?UTF-8?B?${Buffer.from(clean, 'utf8').toString('base64')}?=`
}

function parseMailbox(raw: string): { header: string; address: string } | null {
  const clean = stripHeaderBreaks(raw)
  if (!clean) return null
  const angle = clean.match(/^(.*?)<([^<>]+)>$/)
  if (angle) {
    const address = angle[2].trim()
    if (!EMAIL_RE.test(address)) return null
    const display = angle[1].replace(/^["']|["']$/g, '').trim()
    if (!display) return { header: `<${address}>`, address }
    const encoded = /^[\x20-\x7E]*$/.test(display) ? `"${display.replace(/(["\\])/g, '\\$1')}"` : encodeHeader(display)
    return { header: `${encoded} <${address}>`, address }
  }
  if (!EMAIL_RE.test(clean)) return null
  return { header: clean, address: clean }
}

export function parseRecipients(raw: string): { header: string; addresses: string[] } {
  const seen = new Set<string>()
  const mailboxes: { header: string; address: string }[] = []
  for (const part of raw.split(',')) {
    const parsed = parseMailbox(part)
    if (!parsed) continue
    const key = parsed.address.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    mailboxes.push(parsed)
  }
  return {
    header: mailboxes.map((m) => m.header).join(', '),
    addresses: mailboxes.map((m) => m.address),
  }
}

function defaultFromHeader(siteUrl: string, company: string, smtpUser: string): string {
  const fromEnv = (process.env.LEAD_FROM_EMAIL || '').trim()
  if (fromEnv && parseMailbox(fromEnv)) return fromEnv
  if (smtpUser && EMAIL_RE.test(smtpUser)) {
    return `${stripHeaderBreaks(company || 'All Terrain Tree Service')} <${smtpUser}>`
  }
  let host = 'allterraintreeserviceinc.com'
  try {
    const parsedHost = new URL(siteUrl).hostname.replace(/^www\./i, '')
    if (parsedHost && parsedHost !== 'localhost') host = parsedHost
  } catch {}
  return `${stripHeaderBreaks(company || 'All Terrain Tree Service')} <noreply@${host}>`
}

function wrapBase64(input: string, eol: string): string {
  const b64 = Buffer.from(input, 'utf8').toString('base64')
  return b64.replace(/.{1,76}/g, (chunk) => `${chunk}${eol}`).trimEnd()
}

function buildMimeMessage(opts: {
  fromHeader: string
  fromAddress: string
  toHeader: string
  replyToHeader?: string
  subject: string
  textBody: string
  htmlBody: string
  eol: '\r\n' | '\n'
}): string {
  const { eol } = opts
  const domain = opts.fromAddress.split('@')[1] || 'localhost'
  const boundary = `att_${randomBytes(12).toString('hex')}`
  const msgId = `<${Date.now()}.${randomBytes(8).toString('hex')}@${domain}>`

  const headers = [
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: ${msgId}`,
    `From: ${opts.fromHeader}`,
    `To: ${opts.toHeader}`,
    ...(opts.replyToHeader ? [`Reply-To: ${opts.replyToHeader}`] : []),
    `Subject: ${encodeHeader(opts.subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ]

  const parts = [
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(opts.textBody, eol),
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(opts.htmlBody, eol),
    `--${boundary}--`,
  ]

  return `${headers.join(eol)}${eol}${eol}${parts.join(eol)}${eol}`
}

type SmtpReply = { code: number; lines: string[] }

class SmtpClient {
  private socket: net.Socket | tls.TLSSocket
  private buffer = ''
  private lineQueue: string[] = []
  private waiter: ((line: string) => void) | null = null
  private failWaiter: ((err: Error) => void) | null = null
  private endedError: Error | null = null

  private onData = (chunk: Buffer | string) => {
    this.buffer += typeof chunk === 'string' ? chunk : chunk.toString('utf8')
    let idx = this.buffer.indexOf('\n')
    while (idx !== -1) {
      const line = this.buffer.slice(0, idx).replace(/\r$/, '')
      this.buffer = this.buffer.slice(idx + 1)
      if (this.waiter) {
        const resolve = this.waiter
        this.waiter = null
        this.failWaiter = null
        resolve(line)
      } else {
        this.lineQueue.push(line)
      }
      idx = this.buffer.indexOf('\n')
    }
  }

  private onError = (err: Error) => {
    this.endedError = err
    if (this.failWaiter) {
      const reject = this.failWaiter
      this.waiter = null
      this.failWaiter = null
      reject(err)
    }
  }

  private onClose = () => {
    const err = this.endedError || new Error('SMTP connection closed unexpectedly')
    this.endedError = err
    if (this.failWaiter) {
      const reject = this.failWaiter
      this.waiter = null
      this.failWaiter = null
      reject(err)
    }
  }

  private onTimeout = () => {
    const err = new Error('SMTP connection timed out')
    this.socket.destroy(err)
    this.onError(err)
  }

  constructor(socket: net.Socket | tls.TLSSocket) {
    this.socket = socket
    this.attach(socket)
  }

  private attach(socket: net.Socket | tls.TLSSocket) {
    socket.setTimeout(TIMEOUT_MS)
    socket.on('data', this.onData)
    socket.on('error', this.onError)
    socket.on('close', this.onClose)
    socket.on('timeout', this.onTimeout)
  }

  private detach(socket: net.Socket | tls.TLSSocket) {
    socket.off('data', this.onData)
    socket.off('error', this.onError)
    socket.off('close', this.onClose)
    socket.off('timeout', this.onTimeout)
  }

  private nextLine(): Promise<string> {
    if (this.lineQueue.length > 0) {
      return Promise.resolve(this.lineQueue.shift()!)
    }
    if (this.endedError) return Promise.reject(this.endedError)
    return new Promise((resolve, reject) => {
      this.waiter = resolve
      this.failWaiter = reject
    })
  }

  async readReply(): Promise<SmtpReply> {
    const lines: string[] = []
    while (true) {
      const line = await this.nextLine()
      lines.push(line)
      const match = line.match(/^(\d{3})([ -])(.*)$/)
      if (!match) throw new Error(`Invalid SMTP response: ${line}`)
      if (match[2] === ' ') {
        return { code: Number(match[1]), lines }
      }
    }
  }

  async command(cmd: string, expect: number[]): Promise<SmtpReply> {
    await new Promise<void>((resolve, reject) => {
      this.socket.write(`${cmd}\r\n`, 'utf8', (err) => (err ? reject(err) : resolve()))
    })
    const reply = await this.readReply()
    if (!expect.includes(reply.code)) {
      throw new Error(`SMTP ${cmd.split(' ')[0]} failed (${reply.code}): ${reply.lines.join(' | ')}`)
    }
    return reply
  }

  async sendData(rawMessage: string): Promise<void> {
    const stuffed = rawMessage
      .split('\r\n')
      .map((line) => (line.startsWith('.') ? `.${line}` : line))
      .join('\r\n')
    const payload = stuffed.endsWith('\r\n') ? `${stuffed}.\r\n` : `${stuffed}\r\n.\r\n`
    await new Promise<void>((resolve, reject) => {
      this.socket.write(payload, 'utf8', (err) => (err ? reject(err) : resolve()))
    })
    const reply = await this.readReply()
    if (reply.code !== 250) {
      throw new Error(`SMTP DATA rejected (${reply.code}): ${reply.lines.join(' | ')}`)
    }
  }

  async upgradeStartTls(host: string, rejectUnauthorized: boolean): Promise<void> {
    const plain = this.socket as net.Socket
    this.detach(plain)
    this.buffer = ''
    this.lineQueue = []
    const servername = net.isIP(host) ? undefined : host
    const secureSocket = await new Promise<tls.TLSSocket>((resolve, reject) => {
      let settled = false
      const timer = setTimeout(() => {
        if (settled) return
        settled = true
        s.destroy()
        reject(new Error('SMTP STARTTLS handshake timed out'))
      }, TIMEOUT_MS)
      const s = tls.connect({ socket: plain, servername, rejectUnauthorized }, () => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(s)
      })
      s.once('error', (err) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(err)
      })
    })
    this.socket = secureSocket
    this.attach(secureSocket)
  }

  close() {
    this.detach(this.socket)
    this.socket.destroy()
  }
}

async function sendViaSmtp(opts: {
  fromAddress: string
  recipients: string[]
  rawMessage: string
  ehloDomain: string
}): Promise<void> {
  const host = (process.env.SMTP_HOST || '').trim()
  const rawPort = Number(process.env.SMTP_PORT || '')
  const secureEnv = (process.env.SMTP_SECURE || '').trim().toLowerCase()
  const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : secureEnv === 'false' ? 587 : 465
  const implicitTls = secureEnv === 'true' || (secureEnv !== 'false' && port === 465)
  const rejectUnauthorized = (process.env.SMTP_TLS_REJECT_UNAUTHORIZED || '').trim().toLowerCase() !== 'false'
  const user = (process.env.SMTP_USER || '').trim()
  const pass = process.env.SMTP_PASS || ''

  const servername = net.isIP(host) ? undefined : host
  const socket = await new Promise<net.Socket | tls.TLSSocket>((resolve, reject) => {
    const onErr = (err: Error) => reject(err)
    const timer = setTimeout(() => {
      s.destroy()
      reject(new Error('SMTP connect timed out'))
    }, TIMEOUT_MS)
    const s = implicitTls
      ? tls.connect({ host, port, servername, rejectUnauthorized }, () => {
          clearTimeout(timer)
          s.off('error', onErr)
          resolve(s)
        })
      : net.connect({ host, port }, () => {
          clearTimeout(timer)
          s.off('error', onErr)
          resolve(s)
        })
    s.once('error', (err) => {
      clearTimeout(timer)
      onErr(err)
    })
  })

  const client = new SmtpClient(socket)
  try {
    const greeting = await client.readReply()
    if (greeting.code !== 220) {
      throw new Error(`SMTP greeting failed (${greeting.code}): ${greeting.lines.join(' | ')}`)
    }

    let ehlo = await client.command(`EHLO ${opts.ehloDomain}`, [250])

    if (!implicitTls && secureEnv !== 'false') {
      const supportsStartTls = ehlo.lines.some((l) => /^250[- ]STARTTLS\b/i.test(l))
      if (supportsStartTls) {
        await client.command('STARTTLS', [220])
        await client.upgradeStartTls(host, rejectUnauthorized)
        ehlo = await client.command(`EHLO ${opts.ehloDomain}`, [250])
      }
    }

    if (user && pass) {
      const authLine = ehlo.lines.find((l) => /^250[- ]AUTH\b/i.test(l)) || ''
      if (/\bPLAIN\b/i.test(authLine) || !/\bLOGIN\b/i.test(authLine)) {
        const token = Buffer.from(`\0${user}\0${pass}`, 'utf8').toString('base64')
        await client.command(`AUTH PLAIN ${token}`, [235])
      } else {
        await client.command('AUTH LOGIN', [334])
        await client.command(Buffer.from(user, 'utf8').toString('base64'), [334])
        await client.command(Buffer.from(pass, 'utf8').toString('base64'), [235])
      }
    }

    await client.command(`MAIL FROM:<${opts.fromAddress}>`, [250])
    for (const rcpt of opts.recipients) {
      await client.command(`RCPT TO:<${rcpt}>`, [250, 251])
    }
    await client.command('DATA', [354])
    await client.sendData(opts.rawMessage)
    await client.command('QUIT', [221]).catch(() => {})
  } finally {
    client.close()
  }
}

async function resolveSendmailPath(): Promise<string | null> {
  const candidates = [
    (process.env.SENDMAIL_PATH || '').trim(),
    '/usr/sbin/sendmail',
    '/usr/bin/sendmail',
    '/sbin/sendmail',
  ].filter(Boolean)

  for (const bin of candidates) {
    try {
      await fs.access(bin, fsConstants.X_OK)
      return bin
    } catch {}
  }
  return null
}

async function sendViaSendmail(bin: string, fromAddress: string, rawMessage: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(bin, ['-t', '-i', '-f', fromAddress], { stdio: ['pipe', 'ignore', 'pipe'] })
    let stderr = ''
    let settled = false

    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      child.kill('SIGKILL')
      reject(new Error('sendmail timed out'))
    }, TIMEOUT_MS)

    child.stderr.on('data', (d) => {
      if (stderr.length < 1000) stderr += String(d)
    })
    child.on('error', (err) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(err)
    })
    child.on('close', (code) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (code === 0) resolve()
      else reject(new Error(`sendmail exited with code ${code}: ${stderr.trim()}`))
    })

    child.stdin.on('error', () => {})
    child.stdin.end(rawMessage, 'utf8')
  })
}

export async function sendLeadEmail(opts: {
  lead: LeadEmailPayload
  recipientEmails?: string
  siteUrl?: string
  company?: string
}): Promise<EmailSendResult> {
  const { lead } = opts
  const recipientRaw =
    (opts.recipientEmails || '').trim() || (process.env.LEAD_TO_EMAIL || '').trim() || DEFAULT_RECIPIENT
  const recipients = parseRecipients(recipientRaw)
  if (!recipients.addresses.length) {
    return { status: 'unconfigured', error: 'No valid recipient email address configured' }
  }

  const smtpHost = (process.env.SMTP_HOST || '').trim()
  const smtpUser = (process.env.SMTP_USER || '').trim()
  const transportMode = (process.env.MAIL_TRANSPORT || '').trim().toLowerCase()

  const useSmtp = transportMode === 'smtp' || (transportMode !== 'sendmail' && Boolean(smtpHost))
  const sendmailBin =
    transportMode === 'sendmail' || (!useSmtp && process.platform === 'linux' && transportMode !== 'none')
      ? await resolveSendmailPath()
      : null

  if (!useSmtp && !sendmailBin) {
    return {
      status: 'unconfigured',
      error: 'No SMTP_HOST configured and no Linux sendmail binary detected.',
    }
  }
  if (useSmtp && !smtpHost) {
    return { status: 'unconfigured', error: 'MAIL_TRANSPORT=smtp requires SMTP_HOST' }
  }

  const fromRaw = defaultFromHeader(opts.siteUrl || '', opts.company || 'All Terrain Tree Service Inc.', smtpUser)
  const fromMailbox = parseMailbox(fromRaw)
  if (!fromMailbox) {
    return { status: 'failed', error: 'Invalid LEAD_FROM_EMAIL / sender address' }
  }

  const replyToMailbox = lead.email ? parseMailbox(lead.email) : null
  const a = lead.attribution
  const channel = adChannel(a)
  const submittedAt = lead.createdAt || new Date().toISOString()

  const leadRows: [string, string][] = [
    ['Name', lead.name],
    ['Phone', lead.phone],
    ['Email', lead.email || 'Not provided'],
    ['City / ZIP', lead.city],
    ['Service', lead.service],
    ['Message', lead.message || 'Not provided'],
    ['Submitted', submittedAt],
  ]

  const clickIds = [
    a.gclid && `GCLID: ${a.gclid}`,
    a.gbraid && `GBRAID: ${a.gbraid}`,
    a.wbraid && `WBRAID: ${a.wbraid}`,
    a.fbclid && `FBCLID: ${a.fbclid}`,
    a.msclkid && `MSCLKID: ${a.msclkid}`,
    a.ttclid && `TTCLID: ${a.ttclid}`,
  ].filter(Boolean) as string[]

  const adRows: [string, string][] = [
    ['Channel', channel],
    ...(a.device ? [['Device', a.device] as [string, string]] : []),
    ...(a.utmCampaign ? [['Campaign', a.utmCampaign] as [string, string]] : []),
    ...(a.utmSource || a.utmMedium
      ? [['Source / Medium', [a.utmSource, a.utmMedium].filter(Boolean).join(' / ')] as [string, string]]
      : []),
    ...(a.utmTerm ? [['Keyword', a.utmTerm] as [string, string]] : []),
    ...(a.utmContent ? [['Ad Content', a.utmContent] as [string, string]] : []),
    ...(clickIds.length ? [['Click IDs', clickIds.join(' | ')] as [string, string]] : []),
    ...(a.landingPage ? [['Landing Page', a.landingPage] as [string, string]] : []),
    ...(a.referrer ? [['Referrer', a.referrer] as [string, string]] : []),
  ]

  const renderTable = (rows: [string, string][]) =>
    `<table style="width:100%;border-collapse:collapse">${rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:8px 12px;border:1px solid #e5e7eb;background:#f4f1e8;font-weight:bold;width:140px;vertical-align:top">${esc(k)}</td><td style="padding:8px 12px;border:1px solid #e5e7eb;white-space:pre-wrap">${
            k === 'Phone'
              ? `<a href="tel:${esc(v.replace(/[^\d+]/g, ''))}" style="color:#173F2B;font-weight:bold;text-decoration:none">${esc(v)}</a>`
              : esc(v)
          }</td></tr>`
      )
      .join('')}</table>`

  const htmlBody = `<div style="font-family:Arial,sans-serif;max-width:580px;color:#1A1A1A">
<h2 style="margin:0 0 12px;color:#173F2B">New Free Estimate Request</h2>
${renderTable(leadRows)}
<h3 style="margin:18px 0 8px;font-size:14px;color:#173F2B">Ad Attribution</h3>
${renderTable(adRows)}
<p style="margin-top:18px"><a href="tel:${esc(lead.phone.replace(/[^\d+]/g, ''))}" style="display:inline-block;background:#F28C28;color:#fff;padding:11px 20px;text-decoration:none;font-weight:bold">Call ${esc(lead.name)}</a></p>
</div>`

  const textBody = [...leadRows, ['---', '---'], ...adRows].map(([k, v]) => `${k}: ${v}`).join('\n')
  const subject = `New Estimate Request: ${lead.service} (${lead.city})`
  const eol: '\r\n' | '\n' = useSmtp ? '\r\n' : '\n'
  const rawMessage = buildMimeMessage({
    fromHeader: fromMailbox.header,
    fromAddress: fromMailbox.address,
    toHeader: recipients.header,
    replyToHeader: replyToMailbox?.header,
    subject,
    textBody,
    htmlBody,
    eol,
  })

  try {
    if (useSmtp) {
      const ehloDomain = fromMailbox.address.split('@')[1] || 'localhost'
      await sendViaSmtp({
        fromAddress: fromMailbox.address,
        recipients: recipients.addresses,
        rawMessage,
        ehloDomain,
      })
      return { status: 'sent', transport: 'smtp' }
    }
    await sendViaSendmail(sendmailBin!, fromMailbox.address, rawMessage)
    return { status: 'sent', transport: 'sendmail' }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`Lead email delivery failed (${useSmtp ? 'smtp' : 'sendmail'}):`, message)
    return { status: 'failed', transport: useSmtp ? 'smtp' : 'sendmail', error: message }
  }
}

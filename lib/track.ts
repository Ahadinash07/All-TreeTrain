export type ClientAttribution = {
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmTerm: string
  utmContent: string
  utmId: string
  gclid: string
  gbraid: string
  wbraid: string
  fbclid: string
  msclkid: string
  ttclid: string
  gadSource: string
  gadCampaignId: string
  referrer: string
  landingPage: string
  pageUrl: string
  device: string
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
    dataLayer?: unknown[]
    __ads?: { ads?: string; adsLabel?: string; adsCallLabel?: string }
  }
}

const STORAGE_KEY = 'att_ad_attribution'
const TTL_MS = 30 * 24 * 60 * 60 * 1000

const EMPTY_ATTR: ClientAttribution = {
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmTerm: '',
  utmContent: '',
  utmId: '',
  gclid: '',
  gbraid: '',
  wbraid: '',
  fbclid: '',
  msclkid: '',
  ttclid: '',
  gadSource: '',
  gadCampaignId: '',
  referrer: '',
  landingPage: '',
  pageUrl: '',
  device: '',
}

const PARAM_MAP: [string, keyof ClientAttribution][] = [
  ['utm_source', 'utmSource'],
  ['utm_medium', 'utmMedium'],
  ['utm_campaign', 'utmCampaign'],
  ['utm_term', 'utmTerm'],
  ['utm_content', 'utmContent'],
  ['utm_id', 'utmId'],
  ['gclid', 'gclid'],
  ['gbraid', 'gbraid'],
  ['wbraid', 'wbraid'],
  ['fbclid', 'fbclid'],
  ['msclkid', 'msclkid'],
  ['ttclid', 'ttclid'],
  ['gad_source', 'gadSource'],
  ['gad_campaignid', 'gadCampaignId'],
]

function detectDevice(): string {
  if (typeof window === 'undefined') return ''
  const w = window.innerWidth
  if (w < 768) return 'mobile'
  if (w < 1024) return 'tablet'
  return 'desktop'
}

function readStored(): ClientAttribution | null {
  if (typeof window === 'undefined') return null
  for (const store of [window.sessionStorage, window.localStorage]) {
    try {
      const raw = store.getItem(STORAGE_KEY)
      if (!raw) continue
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && parsed.ts && Date.now() - parsed.ts <= TTL_MS && parsed.data) {
        return { ...EMPTY_ATTR, ...parsed.data }
      }
    } catch {}
  }
  return null
}

function writeStored(data: ClientAttribution) {
  if (typeof window === 'undefined') return
  const payload = JSON.stringify({ ts: Date.now(), data })
  try { window.sessionStorage.setItem(STORAGE_KEY, payload) } catch {}
  try { window.localStorage.setItem(STORAGE_KEY, payload) } catch {}
}

/** Captures UTM parameters, ad click IDs (gclid/fbclid/msclkid), referrer, and landing page. */
export function captureAttribution(): ClientAttribution {
  if (typeof window === 'undefined') return { ...EMPTY_ATTR }

  const stored = readStored()
  const params = new URLSearchParams(window.location.search)
  const incoming: Partial<ClientAttribution> = {}
  let hasAdParams = false

  for (const [queryKey, field] of PARAM_MAP) {
    const val = params.get(queryKey)?.trim()
    if (val) {
      incoming[field] = val.slice(0, 200)
      hasAdParams = true
    }
  }

  const base: ClientAttribution = stored ? { ...stored } : { ...EMPTY_ATTR }
  if (hasAdParams) {
    // Clear older campaign/click IDs when a fresh ad click arrives so channels do not mix.
    for (const [, field] of PARAM_MAP) base[field] = ''
    Object.assign(base, incoming)
  }

  if (!base.landingPage) base.landingPage = `${window.location.pathname}${window.location.search}`.slice(0, 400)
  if (!base.referrer && document.referrer) {
    try {
      if (new URL(document.referrer).origin !== window.location.origin) {
        base.referrer = document.referrer.slice(0, 400)
      }
    } catch {}
  }
  base.pageUrl = window.location.href.slice(0, 400)
  base.device = detectDevice()

  writeStored(base)
  return base
}

export function adChannel(a?: Partial<ClientAttribution> | null): string {
  if (!a) return 'Direct'
  if (a.gclid || a.gbraid || a.wbraid || a.gadSource) return 'Google Ads'
  if (a.fbclid) return 'Meta Ads'
  if (a.msclkid) return 'Microsoft Ads'
  if (a.ttclid) return 'TikTok Ads'
  if (a.utmSource) return a.utmMedium ? `${a.utmSource} / ${a.utmMedium}` : a.utmSource
  if (a.referrer) {
    try {
      return `Referral (${new URL(a.referrer).hostname})`
    } catch {
      return 'Referral'
    }
  }
  return 'Direct'
}

export function getAttribution(): ClientAttribution {
  if (typeof window === 'undefined') return { ...EMPTY_ATTR }
  return readStored() || captureAttribution()
}

export function track(event: string, params: Record<string, string> = {}) {
  if (typeof window === 'undefined') return
  const attr = getAttribution()
  const utmExtras: Record<string, string> = {}
  if (attr.utmSource) utmExtras.utm_source = attr.utmSource
  if (attr.utmMedium) utmExtras.utm_medium = attr.utmMedium
  if (attr.utmCampaign) utmExtras.utm_campaign = attr.utmCampaign
  if (attr.utmTerm) utmExtras.utm_term = attr.utmTerm
  if (attr.gclid) utmExtras.gclid = attr.gclid
  if (attr.fbclid) utmExtras.fbclid = attr.fbclid
  if (attr.msclkid) utmExtras.msclkid = attr.msclkid

  const merged = { ...utmExtras, ...params }
  window.dataLayer?.push({ event, ...merged })
  window.gtag?.('event', event, merged)

  if (event === 'phone_click') {
    window.fbq?.('track', 'Contact', { content_name: params.location || 'phone', ...utmExtras })
    const adsCfg = window.__ads
    if (adsCfg?.ads && adsCfg?.adsCallLabel) {
      window.gtag?.('event', 'conversion', { send_to: `${adsCfg.ads}/${adsCfg.adsCallLabel}` })
    }
  } else if (event === 'cta_click') {
    window.fbq?.('trackCustom', 'CTAClick', merged)
  } else if (event === 'form_start') {
    window.fbq?.('trackCustom', 'FormStart', utmExtras)
  }
}

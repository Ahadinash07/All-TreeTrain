declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}
export function track(event: string, params: Record<string, string> = {}) {
  window.dataLayer?.push({ event, ...params })
  window.gtag?.('event', event, params)
}

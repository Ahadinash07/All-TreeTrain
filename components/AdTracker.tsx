'use client'
import { useEffect } from 'react'
import { captureAttribution, track } from '@/lib/track'

export default function AdTracker() {
  useEffect(() => {
    const attr = captureAttribution()
    // Record landing/page visit once per path+search per browser session or ad click.
    const key = `att_pv_${window.location.pathname}${window.location.search}`
    try {
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, '1')
    } catch {}
    track('page_view', {
      location: window.location.pathname,
      label: attr.utmCampaign || attr.utmSource || (attr.gclid ? 'google_ads' : attr.fbclid ? 'meta_ads' : attr.msclkid ? 'microsoft_ads' : 'direct'),
    })
  }, [])

  return null
}

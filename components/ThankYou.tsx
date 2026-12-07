'use client'
import type { Content } from '@/lib/content'
import { useEffect } from 'react'
import { telHref } from '@/lib/links'
import { track } from '@/lib/track'

export default function ThankYou({ data, phone, ads, adsLabel }: { data: Content['thankYou']; phone: string; ads: string; adsLabel: string }) {
  useEffect(() => {
    // Count a lead only when arriving from a successful form, never on refresh or direct visits.
    let service: string | null = null
    try {
      service = sessionStorage.getItem('lead')
      sessionStorage.removeItem('lead')
    } catch {}
    if (service === null) return
    track('generate_lead', { service })
    if (ads && adsLabel) window.gtag?.('event', 'conversion', { send_to: `${ads}/${adsLabel}` })
    window.fbq?.('track', 'Lead')
  }, [ads, adsLabel])

  return (
    <div className="bg-white p-8 sm:p-12 text-center border-t-4 border-[#F28C28]">
      <div className="w-16 h-16 bg-[#F28C28] text-white text-3xl flex items-center justify-center mx-auto mb-6" aria-hidden="true">✓</div>
      <h1 className="text-4xl font-black text-[#060E09] mb-4 font-heading">{data.title}</h1>
      <p className="text-[#6B7280] text-lg mb-3">{data.text}</p>
      <p className="text-[#173F2B] font-semibold mb-8">{data.note}</p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <a href={telHref(phone)} onClick={() => track('phone_click', { location: 'thank_you' })} className="btn-orange">{data.button}</a>
        <button onClick={() => window.location.assign('/')} className="btn-outline-green">{data.homeButton}</button>
      </div>
    </div>
  )
}

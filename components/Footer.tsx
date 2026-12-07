'use client'
import type { Content } from '@/lib/content'
import { telHref, goTo } from '@/lib/links'
import { track } from '@/lib/track'
import Image from 'next/image'

export default function Footer({ business, data, services, areas }: { business: Content['business']; data: Content['footer']; services: string[]; areas: string[] }) {
  return (
    <footer className="bg-[#040A06] text-white" aria-label="Site footer">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-28 md:py-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 mb-12">

          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <div className="mb-5">
              <div className="relative w-44 h-24 flex-shrink-0">
                <Image src={business.logo} alt={`${business.company} logo`} fill sizes="176px" className="object-contain object-left" />
              </div>
            </div>
            <p className="text-white/40 text-sm leading-relaxed mb-5">
              {data.text}
            </p>
            <div className="space-y-2.5">
              <a href={telHref(business.phone)} onClick={() => track('phone_click', { location: 'footer' })} className="flex items-center gap-2.5 text-white/60 hover:text-white text-sm transition-colors">
                <svg className="w-4 h-4 text-[#F28C28]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
                </svg>
                {business.phone}
              </a>
              <div className="flex items-start gap-2.5 text-white/60 text-sm">
                <svg className="w-4 h-4 text-[#F28C28] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                {business.city}
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/30 mb-5">{data.linksTitle}</h3>
            <ul className="space-y-3">
              {data.links.map(l => (
                <li key={l.label}>
                  <button
                    onClick={() => goTo(l.target)}
                    className="text-white/55 hover:text-[#F28C28] text-sm transition-colors"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/30 mb-5">{data.servicesTitle}</h3>
            <ul className="space-y-3">
              {services.map(s => (
                <li key={s}>
                  <button
                    onClick={() => goTo('services')}
                    className="text-white/55 hover:text-[#F28C28] text-sm transition-colors text-left"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Areas */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/30 mb-5">{data.areasTitle}</h3>
            <ul className="space-y-3">
              {areas.map(a => (
                <li key={a}>
                  <button
                    onClick={() => goTo('service-areas')}
                    className="text-white/55 hover:text-[#F28C28] text-sm transition-colors text-left"
                  >
                    {a}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/25 text-xs">
            {data.copyright}
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-white/40 text-xs">
            <span>{business.city}</span>
            <span>·</span>
            <span>{data.badge}</span>
            <span>·</span>
            <span>Lic #{business.license}</span>
            <span>·</span>
            <a href="/privacy-policy" onClick={(e) => { e.preventDefault(); window.location.assign('/privacy-policy') }} className="hover:text-[#F28C28] underline">{data.privacyLabel}</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

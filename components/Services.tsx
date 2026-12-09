'use client'
import type { Content } from '@/lib/content'
import { goToEstimate } from '@/lib/links'
import { track } from '@/lib/track'
import { useState } from 'react'
import Image from 'next/image'
import Reveal from './Reveal'

export default function Services({ data }: { data: Content['services'] }) {
  const services = data.items
  const [active, setActive] = useState(0)
  const [visited, setVisited] = useState<number[]>([0])
  const selectService = (i: number) => {
    setActive(i)
    setVisited((prev) => (prev.includes(i) ? prev : [...prev, i]))
  }

  return (
    <section id="services" className="section-pad cv-auto bg-[#060E09]" aria-label="Tree services">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="max-w-2xl mb-14">
          <div className="eyebrow mb-4">{data.eyebrow}</div>
          <h2 className="h2-white mb-5">
            {data.title}<br />
            <span className="font-serif-accent font-normal text-[#F28C28]">{data.accent}</span>
          </h2>
          <p className="text-white/70 text-lg leading-relaxed">
            {data.text}
          </p>
        </Reveal>

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Image panel */}
          <div className="hidden lg:block lg:sticky lg:top-28 lg:order-last">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#0D2318]">
              {services.map((s, i) =>
                visited.includes(i) ? (
                  <Image
                    key={s.title}
                    src={s.image}
                    alt={s.alt}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    loading="lazy"
                    className={`object-cover transition-opacity duration-500 ${active === i ? 'opacity-100' : 'opacity-0'}`}
                    style={{ objectPosition: s.position }}
                  />
                ) : null
              )}
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#060E09]/80 to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
                <span className="text-white font-black text-lg font-heading">{services[active]?.title}</span>
                <span className="text-[#F28C28] text-xs font-bold tracking-widest">{String(active + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}</span>
              </div>
            </div>
          </div>

          {/* List */}
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {services.map((s, i) => {
              const open = active === i
              return (
                <li key={s.title}>
                  <button
                    onClick={() => { selectService(i); track('service_view', { location: 'services', label: s.title }) }}
                    onMouseEnter={() => window.matchMedia('(min-width: 1024px)').matches && selectService(i)}
                    aria-expanded={open}
                    className="w-full text-left py-5 sm:py-6 flex items-start gap-5 group"
                  >
                    <span className={`text-sm font-black font-heading pt-1.5 transition-colors ${open ? 'text-[#F28C28]' : 'text-white/30'}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1">
                      <span className="flex items-center gap-3">
                        <span className={`text-xl sm:text-3xl font-black font-heading transition-colors ${open ? 'text-white' : 'text-white/50 group-hover:text-white/80'}`}>{s.title}</span>
                        {s.badge && <span className="bg-[#F28C28] text-white text-[10px] font-black px-2 py-0.5 tracking-wider">{s.badge}</span>}
                      </span>
                      <span className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'}`}>
                        <span className="overflow-hidden">
                          <span className="block text-white/70 leading-relaxed max-w-md mb-4">{s.text}</span>
                          {open && (
                            <span className="block lg:hidden relative aspect-[16/10] mb-4 overflow-hidden bg-[#0D2318]">
                              <Image src={s.image} alt={s.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: s.position }} />
                            </span>
                          )}
                          <span
                            role="link"
                            tabIndex={open ? 0 : -1}
                            onClick={(e) => { e.stopPropagation(); goToEstimate(); track('cta_click', { location: 'services_item', label: s.title }) }}
                            onKeyDown={(e) => { if (e.key === 'Enter') { goToEstimate(); track('cta_click', { location: 'services_item', label: s.title }) } }}
                            className="inline-flex items-center gap-2 text-[#F28C28] text-xs font-bold uppercase tracking-widest"
                          >
                            {data.linkText}
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-white/10 pt-12">
          <div>
            <p className="text-white font-bold text-xl">{data.ctaTitle}</p>
            <p className="text-white/60 text-sm mt-1">{data.ctaText}</p>
          </div>
          <button onClick={() => { goToEstimate(); track('cta_click', { location: 'services_bottom' }) }} className="btn-orange-lg">{data.button}</button>
        </div>
      </div>
    </section>
  )
}

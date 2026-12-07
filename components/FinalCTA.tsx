'use client'
import type { Content } from '@/lib/content'
import { telHref, goToEstimate } from '@/lib/links'
import { track } from '@/lib/track'
import Image from 'next/image'

export default function FinalCTA({ business, data }: { business: Content['business']; data: Content['finalCta'] }) {

  return (
    <section className="relative py-28 md:py-40 overflow-hidden bg-[#060E09]" aria-label="Final call to action">
      <Image
        src={data.image}
        alt={data.alt}
        fill
        sizes="100vw"
        className="object-cover object-[50%_35%]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#060E09]/70 via-[#060E09]/55 to-[#060E09]/80" />

      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
        <div className="eyebrow justify-center mb-6">{data.eyebrow}</div>
        <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.05] mb-8">
          {data.title}<br />
          <span className="text-[#F28C28] font-serif-accent font-normal">{data.accent}</span>
        </h2>
        <p className="text-white/85 text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
          {data.text}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => { goToEstimate(); track('cta_click', { location: 'final_cta' }) }} className="btn-orange-lg">{data.button}</button>
          <a href={telHref(business.phone)} onClick={() => track('phone_click', { location: 'final_cta' })} className="btn-outline-white px-10 py-5 text-base">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" /></svg>
            {business.phone}
          </a>
        </div>
      </div>
    </section>
  )
}

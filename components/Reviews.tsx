'use client'
import type { Content } from '@/lib/content'
import { safeUrl } from '@/lib/links'
import { track } from '@/lib/track'
import Reveal from './Reveal'

export default function Reviews({ data }: { data: Content['reviews'] }) {
  return (
    <section id="reviews" className="section-pad bg-[#F4F1E8]" aria-label="Customer reviews">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="grid lg:grid-cols-2 gap-10 lg:gap-20 items-center mb-16">
          <div>
            <div className="eyebrow mb-4">{data.eyebrow}</div>
            <h2 className="h2-dark">
              {data.title}<br />
              <span className="font-serif-accent font-normal text-[#173F2B]">{data.accent}</span>
            </h2>
          </div>
          <div>
            <p className="text-[#6B7280] text-lg leading-relaxed mb-7">
              {data.text}
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
              {data.url && data.button && (
                <a href={safeUrl(data.url)} target="_blank" rel="noopener noreferrer" onClick={() => track('cta_click', { location: 'google_reviews' })} className="btn-dark" aria-label="Read our Google reviews (opens in a new tab)">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="#F28C28" /></svg>
                  {data.button}
                </a>
              )}
              {data.yelpUrl && data.yelpButton && (
                <a href={safeUrl(data.yelpUrl)} target="_blank" rel="noopener noreferrer" onClick={() => track('cta_click', { location: 'yelp_reviews' })} className="btn-outline-green" aria-label="Read our Yelp reviews (opens in a new tab)">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="#F28C28" /></svg>
                  {data.yelpButton}
                </a>
              )}
            </div>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-4 md:gap-6">
          {data.cards.map((p, i) => (
            <Reveal key={p.title} delay={i * 90}>
              <div className="bg-white p-8 h-full border-t-4 border-[#F28C28]">
                <h3 className="font-black text-lg text-[#060E09] mb-2 font-heading">{p.title}</h3>
                <p className="text-[#6B7280] text-sm leading-relaxed">{p.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

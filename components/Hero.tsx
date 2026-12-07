'use client'
import type { Content } from '@/lib/content'
import { telHref, goToEstimate } from '@/lib/links'
import { track } from '@/lib/track'
import Image from 'next/image'

export default function Hero({ business, hero }: { business: Content['business']; hero: Content['hero'] }) {

  return (
    <section id="home" className="relative bg-[#060E09] overflow-hidden" aria-label="Hero">
      {/* Photo — clearly visible, only faded where text sits */}
      <div className="relative h-[54svh] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[62%]">
        <Image
          src={hero.image}
          alt={hero.alt}
          fill
          priority
          sizes="(min-width: 1024px) 62vw, 100vw"
          className="object-cover object-[50%_28%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060E09] via-[#060E09]/20 via-40% to-transparent lg:hidden" />
        <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-[#060E09] via-[#060E09]/10 via-35% to-transparent" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/50 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:min-h-[100svh] flex flex-col lg:justify-center -mt-20 lg:mt-0 pt-0 lg:pt-28 pb-36 lg:pb-40">
        <div className="max-w-2xl">
          <div className="eyebrow fade-in-up">{hero.eyebrow}</div>

          <h1 className="text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl xl:text-[5.5rem] font-black text-white mb-6 fade-in-up fade-in-up-delay-1">
            {hero.title}<br />
            <span className="text-[#F28C28] font-serif-accent font-normal">{hero.accent}</span><br />
            {hero.titleEnd}
          </h1>

          <p className="text-white/80 text-base sm:text-lg leading-relaxed max-w-xl mb-8 fade-in-up fade-in-up-delay-2">
            {hero.text}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8 fade-in-up fade-in-up-delay-3">
            <button onClick={() => { goToEstimate(); track('cta_click', { location: 'hero' }) }} className="btn-orange-lg" aria-label="Get a free estimate">
              {hero.button}
            </button>
            <a href={telHref(business.phone)} onClick={() => track('phone_click', { location: 'hero' })} className="btn-outline-white px-8 py-5 text-base" aria-label={`Call ${business.company}`}>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" /></svg>
              {business.phone}
            </a>
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-white/80 text-sm font-semibold fade-in-up fade-in-up-delay-3">
            {hero.chips.map((c) => (
              <li key={c} className="flex items-center gap-2">
                <svg className="w-4 h-4 text-[#F28C28]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5l-4-4 1.41-1.41L10 13.67l6.59-6.59L18 8.5l-8 8z" /></svg>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Facts strip */}
      <div className="absolute bottom-0 inset-x-0 z-10 border-t border-white/10 bg-[#060E09]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-flow-col auto-cols-fr">
          {hero.stats.map((s, i) => (
            <div key={s.label} className={`py-4 md:py-6 text-center ${i < hero.stats.length - 1 ? 'border-r border-white/10' : ''}`}>
              <div className="text-xl md:text-3xl font-black text-[#F28C28] font-heading leading-none mb-1">{s.value}</div>
              <div className="text-white/60 text-[9px] md:text-xs uppercase tracking-wider md:tracking-widest font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

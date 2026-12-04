'use client'
import Image from 'next/image'

export default function FinalCTA() {
  const go = (id: string) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section className="relative py-28 md:py-40 overflow-hidden bg-[#060E09]" aria-label="Final call to action">
      <Image
        src="/images/hero-wide.webp"
        alt="All Terrain crew member at work with a wood chipper"
        fill
        sizes="100vw"
        className="object-cover object-[50%_35%]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#060E09]/70 via-[#060E09]/55 to-[#060E09]/80" />

      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
        <div className="eyebrow justify-center mb-6">Sacramento, CA</div>
        <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.05] mb-8">
          Let&apos;s Take Care of Your<br />
          <span className="text-[#F28C28] font-serif-accent font-normal">Trees Today.</span>
        </h2>
        <p className="text-white/85 text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
          Free estimate visits. Licensed, insured and bonded. Call or text any time.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => go('#contact')} className="btn-orange-lg">GET FREE ESTIMATE</button>
          <a href="tel:+15105002651" className="btn-outline-white px-10 py-5 text-base">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" /></svg>
            (510) 500-2651
          </a>
        </div>
      </div>
    </section>
  )
}

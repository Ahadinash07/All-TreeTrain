'use client'
import Image from 'next/image'

const services = ['Tree Removal', 'Tree Trimming', 'Tree Pruning', 'Emergency Service', 'Cleanup & Hauling', 'Stump Grinding']
const areas = ['Sacramento', 'Folsom', 'Roseville', 'Fair Oaks', 'Carmichael', 'Citrus Heights', 'Auburn', 'Grass Valley', 'Placerville']
const links = ['About', 'Services', 'Gallery', 'Service Areas', 'Reviews', 'FAQ', 'Contact']

export default function Footer() {
  const go = (id: string) => document.querySelector(`#${id.toLowerCase().replace(/\s+/g, '-').replace('faq', 'faq')}`)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <footer className="bg-[#040A06] text-white" aria-label="Site footer">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-28 md:py-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 mb-12">

          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 mb-5">
              <div className="relative w-11 h-11 rounded-full overflow-hidden bg-white ring-2 ring-[#F28C28]">
                <Image src="/images/logo.webp" alt="All Terrain Tree Service logo" fill sizes="44px" className="object-cover scale-[1.4]" />
              </div>
              <div>
                <div className="font-black text-sm tracking-wider leading-tight">ALL TERRAIN</div>
                <div className="text-[#F28C28] text-[10px] tracking-[0.15em] font-semibold uppercase">Tree Service Inc.</div>
              </div>
            </div>
            <p className="text-white/40 text-sm leading-relaxed mb-5">
              Professional tree removal, trimming, and emergency service throughout Sacramento and surrounding communities.
            </p>
            <div className="space-y-2.5">
              <a href="tel:+15105002651" className="flex items-center gap-2.5 text-white/60 hover:text-white text-sm transition-colors">
                <svg className="w-4 h-4 text-[#F28C28]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
                </svg>
                (510) 500-2651
              </a>
              <div className="flex items-start gap-2.5 text-white/60 text-sm">
                <svg className="w-4 h-4 text-[#F28C28] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                Sacramento, CA
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/30 mb-5">Quick Links</h3>
            <ul className="space-y-3">
              {links.map(l => (
                <li key={l}>
                  <button
                    onClick={() => go(l)}
                    className="text-white/55 hover:text-[#F28C28] text-sm transition-colors"
                  >
                    {l}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/30 mb-5">Services</h3>
            <ul className="space-y-3">
              {services.map(s => (
                <li key={s}>
                  <button
                    onClick={() => go('services')}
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
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/30 mb-5">Service Areas</h3>
            <ul className="space-y-3">
              {areas.map(a => (
                <li key={a}>
                  <button
                    onClick={() => go('service-areas')}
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
            © 2026 All Terrain Tree Service Inc. All Rights Reserved.
          </p>
          <div className="flex items-center gap-4 text-white/25 text-xs">
            <span>Sacramento, CA</span>
            <span>·</span>
            <span>Licensed, Insured &amp; Bonded</span>
            <span>·</span>
            <span>Lic #1118520</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

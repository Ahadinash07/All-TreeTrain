'use client'

const areas = [
  'Sacramento', 'Folsom', 'Roseville', 'Fair Oaks',
  'Carmichael', 'Citrus Heights', 'Auburn', 'Grass Valley', 'Placerville',
]

export default function ServiceAreas() {
  return (
    <section id="service-areas" className="section-pad bg-[#060E09]" aria-label="Service areas">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <div className="eyebrow mb-4">Where We Work</div>
            <h2 className="h2-white mb-6">
              Serving Sacramento<br />
              <span className="font-serif-accent font-normal text-[#F28C28]">& Surrounding Areas</span>
            </h2>
            <p className="text-white/55 text-lg leading-relaxed mb-10">
              We provide professional tree services throughout Sacramento and the greater Sacramento region. Not sure if we cover your area? Give us a call — we likely do.
            </p>
            <a
              href="tel:+15105002651"
              className="btn-orange-lg"
              aria-label="Call to check service area coverage"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
              </svg>
              CALL (510) 500-2651
            </a>
          </div>

          {/* Right — areas grid */}
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {areas.map((area) => (
                <div
                  key={area}
                  className="border border-white/10 px-5 py-4 hover:border-[#F28C28] hover:bg-[#F28C28]/5 transition-colors duration-200 group"
                >
                  <div className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 text-[#F28C28] flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                    </svg>
                    <span className="text-white/70 group-hover:text-white text-sm font-semibold transition-colors">
                      {area}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-white/30 text-xs mt-6">
              * Additional areas available. Call to confirm coverage for your location.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

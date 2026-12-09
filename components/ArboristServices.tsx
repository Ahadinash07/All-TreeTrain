import type { Content } from '@/lib/content'
import { telHref } from '@/lib/links'

export default function ArboristServices({
  business,
  data,
}: {
  business: Content['business']
  data: Content['arboristServices']
}) {
  return (
    <section id="arborist-services" className="section-pad cv-auto bg-white" aria-label="Professional arborist services">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Intro */}
        <div className="reveal grid lg:grid-cols-12 gap-10 lg:gap-14 items-end mb-14 md:mb-16">
          <div className="lg:col-span-6">
            <div className="eyebrow mb-4">{data.eyebrow}</div>
            <h2 className="h2-dark">
              {data.title}<br />
              <span className="font-serif-accent font-normal text-[#173F2B]">{data.accent}</span>
            </h2>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <p className="text-[#6B7280] text-base sm:text-lg leading-relaxed">
              {data.text}
            </p>
            {data.text2 && (
              <p className="text-[#4B5563] text-sm sm:text-base leading-relaxed border-l-4 border-[#F28C28] pl-4">
                {data.text2}
              </p>
            )}
          </div>
        </div>

        {/* Our Arborist Services */}
        {data.items.length > 0 && (
          <div className="mb-14 md:mb-16">
            <h3 className="text-xl sm:text-2xl font-black text-[#060E09] font-heading mb-6 flex items-center gap-3">
              <span className="w-3 h-3 bg-[#F28C28] inline-block" aria-hidden="true" />
              {data.servicesTitle}
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {data.items.map((item, i) => (
                <div key={`${item.title}-${i}`} className="reveal h-full" style={{ transitionDelay: `${i * 60}ms` }}>
                  <div className="group h-full bg-[#F4F1E8] p-7 border-t-4 border-[#F28C28] hover:bg-[#173F2B] transition-colors duration-300">
                    <div className="text-xs font-black tracking-widest text-[#F28C28] mb-3 font-heading">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <h4 className="font-black text-lg sm:text-xl text-[#060E09] group-hover:text-white mb-2.5 font-heading transition-colors duration-300">
                      {item.title}
                    </h4>
                    <p className="text-[#6B7280] group-hover:text-white/75 text-sm leading-relaxed transition-colors duration-300">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Why Choose Our Arborists + Consultation CTA */}
        <div className="reveal grid lg:grid-cols-12 gap-6 items-stretch">
          {data.whyItems.length > 0 && (
            <div className="lg:col-span-6 bg-[#F4F1E8] p-8 sm:p-10 border-l-4 border-[#173F2B] flex flex-col justify-center">
              <h3 className="text-xl sm:text-2xl font-black text-[#060E09] font-heading mb-6">
                {data.whyTitle}
              </h3>
              <ul className="space-y-3.5" aria-label={data.whyTitle}>
                {data.whyItems.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm sm:text-base text-[#1A1A1A] font-medium">
                    <svg className="w-5 h-5 text-[#F28C28] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5l-4-4 1.41-1.41L10 13.67l6.59-6.59L18 8.5l-8 8z" />
                    </svg>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={`${data.whyItems.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12'} bg-[#060E09] text-white p-8 sm:p-10 border-t-4 border-[#F28C28] flex flex-col justify-between`}>
            <div>
              <div className="eyebrow mb-4">Arborist Consultation</div>
              <h3 className="text-2xl sm:text-3xl font-black font-heading text-white leading-tight mb-4">
                {data.ctaTitle}
              </h3>
              <p className="text-white/75 text-base leading-relaxed mb-8">
                {data.ctaText}
              </p>
            </div>
            <div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
                <button
                  type="button"
                  data-scroll="estimate-form"
                  data-select-service="Arborist Consultation"
                  data-track-cta="arborist_services"
                  className="btn-orange"
                >
                  {data.button}
                </button>
                <a
                  href={telHref(business.phone)}
                  data-track-phone="arborist_services"
                  className="btn-outline-white"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" />
                  </svg>
                  {business.phone}
                </a>
              </div>
              <p className="text-white/60 text-xs sm:text-sm font-medium">
                {data.ctaNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

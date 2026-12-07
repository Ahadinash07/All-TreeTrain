'use client'
import type { Content } from '@/lib/content'
import { telHref } from '@/lib/links'
import { track } from '@/lib/track'

export default function Emergency({ business, emergency }: { business: Content['business']; emergency: Content['emergency'] }) {
  return (
    <section className="bg-[#F28C28] py-5" aria-label="Emergency tree service">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white/20 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L1 21h22L12 2zm0 3.99L19.53 19H4.47L12 5.99zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z"/>
              </svg>
            </div>
            <div>
              <span className="text-white font-black text-sm md:text-base uppercase tracking-wider">
                {emergency.title}
              </span>
              <span className="text-white/80 text-sm ml-2 hidden md:inline">{emergency.text}</span>
            </div>
          </div>
          <a
            href={telHref(business.phone)}
            onClick={() => track('phone_click', { location: 'emergency' })}
            className="bg-white text-[#F28C28] font-black text-sm uppercase tracking-widest px-8 py-3 hover:bg-[#060E09] hover:text-white transition-colors whitespace-nowrap flex items-center gap-2"
            aria-label="Call for emergency tree service"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
            </svg>
            {emergency.button}
          </a>
        </div>
      </div>
    </section>
  )
}

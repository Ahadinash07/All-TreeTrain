'use client'
import { useState } from 'react'
import Image from 'next/image'
import Reveal from './Reveal'

const services = [
  { title: 'Tree Removal', desc: 'Safe removal of trees of any size, rigged and lowered piece by piece when space is tight.', img: '/images/tree-0646.webp', pos: '50% 30%', alt: 'Arborist removing a tall tree beside a house' },
  { title: 'Tree Trimming', desc: 'Trimming that keeps trees healthy and clear of your roof, fence and power lines.', img: '/images/tree-0629.webp', pos: '40% 45%', alt: 'Crew member cutting a trunk with a chainsaw' },
  { title: 'Tree Pruning', desc: 'Selective pruning to shape growth, remove dead wood and reduce storm risk.', img: '/images/tree-0646.webp', pos: '55% 60%', alt: 'Tree climber pruning at height' },
  { title: 'Emergency Service', desc: 'Fallen tree or storm damage? We are available 24/7 for emergency calls.', img: '/images/tree-0466.webp', pos: '40% 40%', alt: 'Crew clearing storm debris with a wood chipper', badge: '24/7' },
  { title: 'Cleanup & Hauling', desc: 'We chip and haul away branches, logs and debris so your property is left clean.', img: '/images/tree-0650.webp', pos: '50% 35%', alt: 'All Terrain dump truck unloading wood chips' },
  { title: 'Wood Chips & Logs', desc: 'Ask about wood chips or logs from your job for mulch, landscaping or firewood.', img: '/images/tree-0650.webp', pos: '15% 70%', alt: 'Pile of fresh wood chips from a tree job' },
]

export default function Services() {
  const [active, setActive] = useState(0)
  const go = (id: string) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section id="services" className="section-pad bg-[#060E09]" aria-label="Tree services">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="max-w-2xl mb-14">
          <div className="eyebrow mb-4">What We Do</div>
          <h2 className="h2-white mb-5">
            Complete Tree Care<br />
            <span className="font-serif-accent font-normal text-[#F28C28]">Services</span>
          </h2>
          <p className="text-white/70 text-lg leading-relaxed">
            Everything your trees need, from routine maintenance to emergency response.
          </p>
        </Reveal>

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Image panel */}
          <div className="relative hidden lg:block aspect-[4/5] overflow-hidden bg-[#0D2318] lg:sticky lg:top-28 lg:order-last">
            {services.map((s, i) => (
              <Image
                key={s.title}
                src={s.img}
                alt={s.alt}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                loading={i === 0 ? 'eager' : 'lazy'}
                className={`object-cover transition-opacity duration-500 ${active === i ? 'opacity-100' : 'opacity-0'}`}
                style={{ objectPosition: s.pos }}
              />
            ))}
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#060E09]/80 to-transparent pointer-events-none" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
              <span className="text-white font-black text-lg font-heading">{services[active].title}</span>
              <span className="text-[#F28C28] text-xs font-bold tracking-widest">{String(active + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}</span>
            </div>
          </div>

          {/* List */}
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {services.map((s, i) => {
              const open = active === i
              return (
                <li key={s.title}>
                  <button
                    onClick={() => setActive(i)}
                    onMouseEnter={() => window.matchMedia('(min-width: 1024px)').matches && setActive(i)}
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
                          <span className="block text-white/70 leading-relaxed max-w-md mb-4">{s.desc}</span>
                          {open && (
                            <span className="block lg:hidden relative aspect-[16/10] mb-4 overflow-hidden bg-[#0D2318]">
                              <Image src={s.img} alt={s.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: s.pos }} />
                            </span>
                          )}
                          <span
                            role="link"
                            tabIndex={open ? 0 : -1}
                            onClick={(e) => { e.stopPropagation(); go('#contact') }}
                            onKeyDown={(e) => { if (e.key === 'Enter') go('#contact') }}
                            className="inline-flex items-center gap-2 text-[#F28C28] text-xs font-bold uppercase tracking-widest"
                          >
                            Get a Quote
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
            <p className="text-white font-bold text-xl">Ready to get started?</p>
            <p className="text-white/60 text-sm mt-1">Free estimate visits, call or text any time.</p>
          </div>
          <button onClick={() => go('#contact')} className="btn-orange-lg">GET FREE ESTIMATE</button>
        </div>
      </div>
    </section>
  )
}

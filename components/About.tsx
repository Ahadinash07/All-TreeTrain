'use client'
import Image from 'next/image'
import Reveal from './Reveal'

const benefits = [
  'Free estimate visits',
  'Residential & commercial projects',
  'Complete cleanup & hauling',
  'Licensed, insured & bonded',
  '24/7 emergency availability',
  'Large & small projects',
]

export default function About() {
  const go = (id: string) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section id="about" className="section-pad bg-white overflow-hidden" aria-label="About All Terrain Tree Service">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">

          <Reveal>
            <div className="relative max-w-md mx-auto lg:mx-0 pb-10 pr-8 sm:pr-12">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src="/images/tree-0629.webp"
                  alt="All Terrain crew member cutting a tree trunk with a chainsaw"
                  fill
                  sizes="(min-width: 1024px) 28rem, 90vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute bottom-0 right-0 w-36 sm:w-44 aspect-[3/4] border-[6px] border-white overflow-hidden shadow-2xl">
                <Image
                  src="/images/tree-0466.webp"
                  alt="Tree service crew with wood chipper and debris cleanup"
                  fill
                  sizes="176px"
                  className="object-cover object-[40%_40%]"
                />
              </div>
              <div className="absolute top-5 -left-3 sm:-left-5 bg-[#F28C28] text-white px-5 py-4 shadow-xl">
                <div className="text-[10px] font-bold uppercase tracking-widest leading-tight">Licensed · Insured · Bonded</div>
                <div className="text-lg font-black font-heading leading-tight mt-1">LIC #1118520</div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="eyebrow mb-4">Who We Are</div>
            <h2 className="h2-dark mb-6">
              Sacramento&apos;s Trusted<br />
              <span className="font-serif-accent font-normal text-[#173F2B]">Tree Experts</span>
            </h2>
            <p className="text-[#6B7280] text-lg leading-relaxed mb-6">
              All Terrain Tree Service Inc. serves homeowners and businesses across Sacramento and nearby communities. From routine trimming to large tree removal and 24/7 emergency response, our crew handles it safely and cleans up when the job is done.
            </p>
            <p className="text-[#6B7280] leading-relaxed mb-10">
              Our estimate visits are completely free. Call or text any time to book yours.
            </p>

            <ul className="grid sm:grid-cols-2 gap-3 mb-10" aria-label="Our commitments">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm text-[#1A1A1A] font-medium">
                  <svg className="w-5 h-5 text-[#F28C28] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5l-4-4 1.41-1.41L10 13.67l6.59-6.59L18 8.5l-8 8z" /></svg>
                  {b}
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-4">
              <button onClick={() => go('#contact')} className="btn-orange">GET FREE ESTIMATE</button>
              <button onClick={() => go('#services')} className="btn-outline-green">VIEW SERVICES</button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

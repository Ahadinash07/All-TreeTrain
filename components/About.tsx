'use client'
import type { Content } from '@/lib/content'
import { goTo, goToEstimate } from '@/lib/links'
import { track } from '@/lib/track'
import Image from 'next/image'
import Reveal from './Reveal'

export default function About({ about }: { about: Content['about'] }) {

  return (
    <section id="about" className="section-pad bg-white overflow-hidden" aria-label="About All Terrain Tree Service">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">

          <Reveal>
            <div className="relative max-w-md mx-auto lg:mx-0 pb-10 pr-8 sm:pr-12">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={about.image}
                  alt={about.alt}
                  fill
                  sizes="(min-width: 1024px) 28rem, 90vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute bottom-0 right-0 w-36 sm:w-44 aspect-[3/4] border-[6px] border-white overflow-hidden shadow-2xl">
                <Image
                  src={about.secondImage}
                  alt={about.secondAlt}
                  fill
                  sizes="176px"
                  className="object-cover object-[40%_40%]"
                />
              </div>
              <div className="absolute top-5 -left-3 sm:-left-5 bg-[#F28C28] text-white px-5 py-4 shadow-xl">
                <div className="text-[10px] font-bold uppercase tracking-widest leading-tight">{about.badgeText}</div>
                <div className="text-lg font-black font-heading leading-tight mt-1">{about.badgeValue}</div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="eyebrow mb-4">{about.eyebrow}</div>
            <h2 className="h2-dark mb-6">
              {about.title}<br />
              <span className="font-serif-accent font-normal text-[#173F2B]">{about.accent}</span>
            </h2>
            <p className="text-[#6B7280] text-lg leading-relaxed mb-6">
              {about.text}
            </p>
            <p className="text-[#6B7280] leading-relaxed mb-10">
              {about.text2}
            </p>

            <ul className="grid sm:grid-cols-2 gap-3 mb-10" aria-label="Our commitments">
              {about.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm text-[#1A1A1A] font-medium">
                  <svg className="w-5 h-5 text-[#F28C28] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5l-4-4 1.41-1.41L10 13.67l6.59-6.59L18 8.5l-8 8z" /></svg>
                  {b}
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-4">
              <button onClick={() => { goToEstimate(); track('cta_click', { location: 'about' }) }} className="btn-orange">{about.button}</button>
              <button onClick={() => { goTo('services'); track('cta_click', { location: 'about_services' }) }} className="btn-outline-green">{about.secondButton}</button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

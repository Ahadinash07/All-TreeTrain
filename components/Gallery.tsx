'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import Reveal from './Reveal'

const photos = [
  { src: '/images/tree-0646.webp', alt: 'Arborist climbing a tree to remove it above a Sacramento home', pos: '50% 30%' },
  { src: '/images/tree-0629.webp', alt: 'Crew member cutting a tree trunk with a chainsaw', pos: '45% 50%' },
  { src: '/images/tree-0466.webp', alt: 'All Terrain crew clearing debris next to a wood chipper', pos: '40% 40%' },
  { src: '/images/tree-0650.webp', alt: 'All Terrain truck unloading fresh wood chips', pos: '50% 35%' },
]

export default function Gallery() {
  const [light, setLight] = useState<number | null>(null)
  const touchX = useRef(0)
  const step = useCallback((d: number) => setLight((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [])

  useEffect(() => {
    if (light === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLight(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [light, step])

  return (
    <section id="gallery" className="section-pad bg-white" aria-label="Our work gallery">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div>
            <div className="eyebrow mb-4">Our Work</div>
            <h2 className="h2-dark">
              Real Jobs,<br />
              <span className="font-serif-accent font-normal text-[#173F2B]">Real Crew</span>
            </h2>
          </div>
          <p className="text-[#6B7280] max-w-sm text-sm leading-relaxed sm:text-right">
            Photos from our own jobs around Sacramento. Tap any photo to enlarge.
          </p>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {photos.map((p, i) => (
            <Reveal key={p.src} delay={i * 80} className={i % 2 ? 'lg:translate-y-10' : ''}>
              <button
                className="gallery-card relative block w-full aspect-[3/4] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28]"
                onClick={() => setLight(i)}
                aria-label={`Enlarge photo: ${p.alt}`}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover"
                  style={{ objectPosition: p.pos }}
                />
                <div className="overlay absolute inset-0 bg-[#060E09]/40 flex items-center justify-center">
                  <div className="w-12 h-12 border-2 border-white flex items-center justify-center text-white">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
        <div className="hidden lg:block h-10" />
      </div>

      {light !== null && (
        <div className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4" onClick={() => setLight(null)} role="dialog" aria-modal="true" aria-label="Image viewer"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1) }}>
          <button className="absolute top-5 right-5 text-white/80 hover:text-white p-2" onClick={() => setLight(null)} aria-label="Close image viewer">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          <button className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 z-10" onClick={(e) => { e.stopPropagation(); step(-1) }} aria-label="Previous image">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div className="relative w-full max-w-3xl h-[85vh]" onClick={(e) => e.stopPropagation()}>
            <Image src={photos[light].src} alt={photos[light].alt} fill sizes="(min-width: 768px) 48rem, 100vw" className="object-contain" priority />
          </div>
          <button className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 z-10" onClick={(e) => { e.stopPropagation(); step(1) }} aria-label="Next image">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      )}
    </section>
  )
}

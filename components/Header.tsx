'use client'
import type { Content } from '@/lib/content'
import { telHref, goTo, goToEstimate } from '@/lib/links'
import { track } from '@/lib/track'
import { useState, useEffect } from 'react'
import Image from 'next/image'

export default function Header({ business, header }: { business: Content['business']; header: Content['header'] }) {
  const navLinks = header.links
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    document.body.style.overflow = ''
    goTo(id)
  }

  const goEstimate = () => {
    setOpen(false)
    document.body.style.overflow = ''
    goToEstimate()
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open
          ? 'bg-[#060E09]/95 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-black/60 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between h-[72px] md:h-20">

          {/* Logo */}
          <button onClick={() => go('home')} className="flex items-center gap-3 group" aria-label={`${business.company} — Home`}>
            <div className="relative w-[104px] h-14 md:w-[120px] md:h-16 flex-shrink-0">
              <Image src={business.logo} alt="" fill sizes="(min-width: 768px) 120px, 104px" priority className="object-contain object-left" />
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((l) => (
              <button
                key={l.label}
                onClick={() => go(l.target)}
                className="text-white/70 hover:text-white text-sm font-medium px-3.5 py-2 transition-colors duration-150 hover:text-[#F28C28]"
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Desktop right */}
          <div className="hidden md:flex items-center gap-4">
            <a
              href={telHref(business.phone)}
              onClick={() => track('phone_click', { location: 'header' })}
              className="text-white/80 hover:text-white text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
              </svg>
              {business.phone}
            </a>
            <button
              onClick={() => { goEstimate(); track('cta_click', { location: 'header' }) }}
              className="btn-orange text-xs py-3 px-6"
              aria-label="Get a free estimate"
            >
              {header.button}
            </button>
          </div>

          {/* Mobile */}
          <div className="flex items-center gap-3 xl:hidden">
            <a href={telHref(business.phone)} onClick={() => track('phone_click', { location: 'header_mobile' })} className="md:hidden w-9 h-9 bg-[#F28C28] flex items-center justify-center text-white" aria-label="Call us">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
              </svg>
            </a>
            <button
              onClick={() => setOpen(!open)}
              className="text-white p-1"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              <div className="w-6 flex flex-col gap-1.5">
                <span className={`block h-0.5 bg-white transition-all duration-300 ${open ? 'rotate-45 translate-y-2' : ''}`} />
                <span className={`block h-0.5 bg-white transition-all duration-300 ${open ? 'opacity-0' : ''}`} />
                <span className={`block h-0.5 bg-white transition-all duration-300 ${open ? '-rotate-45 -translate-y-2' : ''}`} />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <button
          className="xl:hidden fixed inset-0 top-[72px] bg-black/60 -z-10"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
          tabIndex={-1}
        />
      )}
      <div className={`xl:hidden overflow-hidden transition-all duration-300 ${open ? 'max-h-[calc(100svh-72px)] overflow-y-auto' : 'max-h-0'}`}>
        <div className="bg-[#060E09] border-t border-white/5 px-5 py-6">
          <nav className="space-y-1 mb-6" aria-label="Mobile navigation">
            {navLinks.map((l) => (
              <button
                key={l.label}
                onClick={() => go(l.target)}
                className="block w-full text-left text-white/70 hover:text-[#F28C28] text-base font-medium py-3 border-b border-white/5 last:border-0 transition-colors"
              >
                {l.label}
              </button>
            ))}
          </nav>
          <div className="flex flex-col gap-3">
            <a href={telHref(business.phone)} onClick={() => track('phone_click', { location: 'header_drawer' })} className="btn-outline-white py-3.5 text-sm text-center">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>
              CALL {business.phone}
            </a>
            <button onClick={() => { goEstimate(); track('cta_click', { location: 'header_drawer' }) }} className="btn-orange py-3.5 text-sm">
              {header.button}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

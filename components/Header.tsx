'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Our Work', href: '#gallery' },
  { label: 'Service Areas', href: '#service-areas' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
]

export default function Header() {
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

  const go = (href: string) => {
    setOpen(false)
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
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
        <div className="flex items-center justify-between h-18 md:h-20 py-4">

          {/* Logo */}
          <button onClick={() => go('#home')} className="flex items-center gap-3 group" aria-label="All Terrain Tree Service — Home">
            <div className="relative w-11 h-11 flex-shrink-0 rounded-full overflow-hidden bg-white ring-2 ring-[#F28C28]">
              <Image src="/images/logo.webp" alt="" fill sizes="44px" priority className="object-cover scale-[1.4]" />
            </div>
            <div>
              <div className="text-white font-black text-sm tracking-wider leading-tight font-heading">ALL TERRAIN</div>
              <div className="text-[#F28C28] font-semibold text-[10px] tracking-[0.15em] leading-tight uppercase">Tree Service Inc.</div>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((l) => (
              <button
                key={l.href}
                onClick={() => go(l.href)}
                className="text-white/70 hover:text-white text-sm font-medium px-3.5 py-2 transition-colors duration-150 hover:text-[#F28C28]"
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Desktop right */}
          <div className="hidden md:flex items-center gap-4">
            <a
              href="tel:+15105002651"
              className="text-white/80 hover:text-white text-sm font-semibold flex items-center gap-2 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
              </svg>
              (510) 500-2651
            </a>
            <button
              onClick={() => go('#contact')}
              className="btn-orange text-xs py-3 px-6"
              aria-label="Get a free estimate"
            >
              FREE ESTIMATE
            </button>
          </div>

          {/* Mobile */}
          <div className="flex items-center gap-3 lg:hidden">
            <a href="tel:+15105002651" className="w-9 h-9 bg-[#F28C28] flex items-center justify-center text-white" aria-label="Call us">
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
          className="lg:hidden fixed inset-0 top-[72px] bg-black/60 -z-10"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
          tabIndex={-1}
        />
      )}
      <div className={`lg:hidden overflow-hidden transition-all duration-300 ${open ? 'max-h-[calc(100svh-72px)] overflow-y-auto' : 'max-h-0'}`}>
        <div className="bg-[#060E09] border-t border-white/5 px-5 py-6">
          <nav className="space-y-1 mb-6" aria-label="Mobile navigation">
            {navLinks.map((l) => (
              <button
                key={l.href}
                onClick={() => go(l.href)}
                className="block w-full text-left text-white/70 hover:text-[#F28C28] text-base font-medium py-3 border-b border-white/5 last:border-0 transition-colors"
              >
                {l.label}
              </button>
            ))}
          </nav>
          <div className="flex flex-col gap-3">
            <a href="tel:+15105002651" className="btn-outline-white py-3.5 text-sm text-center">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>
              CALL (510) 500-2651
            </a>
            <button onClick={() => go('#contact')} className="btn-orange py-3.5 text-sm">
              GET FREE ESTIMATE
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

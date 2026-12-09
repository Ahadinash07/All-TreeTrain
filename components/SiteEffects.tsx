'use client'
import { useEffect } from 'react'
import { goTo, goToEstimate } from '@/lib/links'
import { track } from '@/lib/track'

export default function SiteEffects() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null
      if (!target) return

      const phoneEl = target.closest<HTMLElement>('[data-track-phone]')
      if (phoneEl) {
        track('phone_click', { location: phoneEl.dataset.trackPhone || 'phone' })
      }

      const ctaEl = target.closest<HTMLElement>('[data-track-cta]')
      const scrollEl = target.closest<HTMLElement>('[data-scroll]')

      if (scrollEl) {
        const dest = scrollEl.dataset.scroll || ''
        const selectService = scrollEl.dataset.selectService
        if (selectService) {
          window.dispatchEvent(new CustomEvent('att:select-service', { detail: selectService }))
        }
        if (dest === 'estimate-form') goToEstimate()
        else if (dest) goTo(dest)
      }

      if (ctaEl) {
        track('cta_click', { location: ctaEl.dataset.trackCta || 'cta' })
      }
    }

    document.addEventListener('click', onClick)

    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.in)'))
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries, observer) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  entry.target.classList.add('in')
                  observer.unobserve(entry.target)
                }
              }
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
          )
        : null

    for (const el of els) {
      if (!io || el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        el.classList.add('in')
      } else {
        io.observe(el)
      }
    }

    return () => {
      document.removeEventListener('click', onClick)
      io?.disconnect()
    }
  }, [])

  return null
}

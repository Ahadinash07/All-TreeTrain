'use client'
import type { Content } from '@/lib/content'
import Image from 'next/image'
import { telHref } from '@/lib/links'
import { track } from '@/lib/track'

export default function PageShell({ business, children }: { business: Content['business']; children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F1E8]">
      <header className="bg-[#060E09] px-5 sm:px-8 py-2">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <button onClick={() => window.location.assign('/')} className="flex items-center gap-3 text-left" aria-label="Home">
            <span className="relative w-[104px] h-14 sm:w-[120px] sm:h-16 flex-shrink-0">
              <Image src={business.logo} alt="" fill sizes="(min-width: 640px) 120px, 104px" className="object-contain object-left" />
            </span>
          </button>
          <a href={telHref(business.phone)} onClick={() => track('phone_click', { location: 'subpage_header' })} className="text-white text-sm font-semibold whitespace-nowrap">{business.phone}</a>
        </div>
      </header>
      <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-20">{children}</main>
      <footer className="bg-[#040A06] text-white/50 text-xs text-center px-5 py-6">
        © {new Date().getFullYear()} {business.company}
      </footer>
    </div>
  )
}

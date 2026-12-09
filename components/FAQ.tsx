'use client'
import type { Content } from '@/lib/content'
import { telHref } from '@/lib/links'
import { track } from '@/lib/track'
import { useState } from 'react'

export default function FAQ({ business, data }: { business: Content['business']; data: Content['faq'] }) {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="section-pad cv-auto bg-white" aria-label="Frequently asked questions">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="eyebrow justify-center mb-4">{data.eyebrow}</div>
          <h2 className="h2-dark mb-4">
            {data.title}
          </h2>
          <p className="text-[#6B7280]">{data.text} <a href={telHref(business.phone)} onClick={() => track('phone_click', { location: 'faq' })} className="text-[#F28C28] font-semibold">{business.phone}</a></p>
        </div>

        {/* Accordion */}
        <div className="space-y-2" role="list">
          {data.items.map((faq, i) => (
            <div
              key={i}
              className="border border-gray-100 hover:border-[#F28C28]/30 transition-colors"
              role="listitem"
            >
              <button
                className="w-full flex items-center justify-between gap-4 px-7 py-5 text-left"
                onClick={() => {
                  const next = open === i ? null : i
                  setOpen(next)
                  if (next !== null) track('faq_open', { location: 'faq', label: faq.question })
                }}
                aria-expanded={open === i}
                aria-controls={`faq-${i}`}
              >
                <span className="font-bold text-[#060E09] text-base leading-snug">{faq.question}</span>
                <svg
                  className={`w-5 h-5 text-[#F28C28] flex-shrink-0 transition-transform duration-300 ${open === i ? 'rotate-45' : ''}`}
                  fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
                </svg>
              </button>
              <div
                id={`faq-${i}`}
                className="accordion-body"
                style={{ maxHeight: open === i ? '600px' : '0' }}
              >
                <p className="px-7 pb-5 text-[#6B7280] leading-relaxed text-sm">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

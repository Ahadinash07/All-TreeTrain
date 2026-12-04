'use client'
import { useState } from 'react'

const faqs = [
  {
    q: 'Do you offer free estimates?',
    a: 'Yes — we provide free, no-obligation estimates for all jobs. We come to your property, assess the work needed and give you a clear price upfront. No hidden fees.',
  },
  {
    q: 'Are you licensed and insured?',
    a: 'Yes. All Terrain Tree Service Inc. is licensed, insured and bonded. Our contractor license number is 1118520.',
  },
  {
    q: 'Do you offer emergency tree service?',
    a: 'Yes. We\'re available 24/7 for emergency situations — fallen trees, storm damage, trees threatening structures or utilities. Call (510) 500-2651 anytime.',
  },
  {
    q: 'What areas do you serve?',
    a: 'We serve Sacramento, Folsom, Roseville, Fair Oaks, Carmichael, Citrus Heights, Auburn, Grass Valley, Placerville and surrounding communities. Call to confirm coverage for your location.',
  },
  {
    q: 'Do you clean up after the job?',
    a: 'Absolutely. We haul away all debris — branches, logs, chips — and leave your property looking clean. Full cleanup is included in every job unless you request the wood or chips.',
  },
  {
    q: 'Can I get free wood chips or logs from my project?',
    a: 'Yes! If we\'re chipping wood from your property, you\'re welcome to request the chips for mulching or the logs for firewood. Just let us know when you book.',
  },
  {
    q: 'How much does tree removal cost?',
    a: 'Tree removal costs vary based on tree size, location, complexity and local access. The best way to get an accurate price is a free on-site estimate. Call or fill out our contact form.',
  },
  {
    q: 'How soon can you schedule service?',
    a: 'Call or text us at (510) 500-2651 and we will book your free estimate visit. For emergencies we are available 24/7.',
  },
]

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="section-pad bg-white" aria-label="Frequently asked questions">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="eyebrow justify-center mb-4">FAQ</div>
          <h2 className="h2-dark mb-4">
            Common Questions
          </h2>
          <p className="text-[#6B7280]">Can't find your answer? Call us at <a href="tel:+15105002651" className="text-[#F28C28] font-semibold">(510) 500-2651</a></p>
        </div>

        {/* Accordion */}
        <div className="space-y-2" role="list">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="border border-gray-100 hover:border-[#F28C28]/30 transition-colors"
              role="listitem"
            >
              <button
                className="w-full flex items-center justify-between gap-4 px-7 py-5 text-left"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                aria-controls={`faq-${i}`}
              >
                <span className="font-bold text-[#060E09] text-base leading-snug">{faq.q}</span>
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
                style={{ maxHeight: open === i ? '300px' : '0' }}
              >
                <p className="px-7 pb-5 text-[#6B7280] leading-relaxed text-sm">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

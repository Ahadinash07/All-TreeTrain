'use client'

const reasons = [
  {
    title: 'Free Estimates',
    desc: 'No charge, no pressure. We come to you, assess the job, and give you a clear upfront price.',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
    ),
  },
  {
    title: 'All Project Sizes',
    desc: 'From a single tree in your backyard to large commercial lots — we have the crew and equipment for it.',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
      </svg>
    ),
  },
  {
    title: '24/7 Availability',
    desc: 'Storms don\'t keep business hours. Our emergency team is on-call around the clock, every day.',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
    ),
  },
  {
    title: 'Complete Cleanup',
    desc: 'We don\'t just cut — we haul every branch, log and chip away. Your property stays spotless.',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
      </svg>
    ),
  },
  {
    title: 'Residential & Commercial',
    desc: 'We serve homeowners, HOAs, property managers and commercial businesses throughout Sacramento.',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
      </svg>
    ),
  },
  {
    title: 'Licensed, Insured & Bonded',
    desc: 'California contractor license #1118520. Your property and our crew are protected on every job.',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
      </svg>
    ),
  },
]

export default function WhyChooseUs() {
  return (
    <section className="section-pad bg-[#F4F1E8]" aria-label="Why choose us">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="grid lg:grid-cols-2 gap-12 items-end mb-16">
          <div>
            <div className="eyebrow mb-4">Why All Terrain</div>
            <h2 className="h2-dark">
              The Difference Is<br />
              <span className="font-serif-accent font-normal text-[#173F2B]">In The Details</span>
            </h2>
          </div>
          <div>
            <p className="text-[#6B7280] text-lg leading-relaxed">
              We built our reputation one job at a time, earning the trust of Sacramento homeowners and businesses through consistent quality, honest pricing and exceptional service.
            </p>
          </div>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((r, i) => (
            <div
              key={r.title}
              className="group bg-white p-8 hover:bg-[#173F2B] transition-colors duration-300 cursor-default"
            >
              <div className="w-14 h-14 bg-[#F28C28]/10 flex items-center justify-center text-[#F28C28] mb-6 group-hover:bg-white/10 group-hover:text-white transition-colors duration-300">
                {r.icon}
              </div>
              <h3 className="font-black text-xl text-[#060E09] mb-3 font-heading group-hover:text-white transition-colors duration-300">
                {r.title}
              </h3>
              <p className="text-[#6B7280] text-sm leading-relaxed group-hover:text-white/60 transition-colors duration-300">
                {r.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

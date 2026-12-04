'use client'

export default function MobileCTABar() {
  const scrollToContact = () => {
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' })
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'cta_click', { event_category: 'mobile_bar', event_label: 'free_quote' })
    }
  }

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden mobile-cta-bar"
      role="navigation"
      aria-label="Mobile quick contact"
    >
      <div className="grid grid-cols-2 h-16">
        {/* Call */}
        <a
          href="tel:+15105002651"
          className="flex flex-col items-center justify-center gap-0.5 bg-[#173F2B] text-white active:bg-[#102D20] transition-colors"
          onClick={() => typeof window !== 'undefined' && window.gtag?.('event', 'phone_click', { event_category: 'contact', event_label: 'mobile_bar' })}
          aria-label="Call All Terrain Tree Service"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
          </svg>
          <span className="text-xs font-bold uppercase tracking-wide">CALL</span>
        </a>

        {/* Free Quote */}
        <button
          onClick={scrollToContact}
          className="flex flex-col items-center justify-center gap-0.5 bg-[#F28C28] text-white active:bg-orange-500 transition-colors"
          aria-label="Get a free quote"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <span className="text-xs font-bold uppercase tracking-wide">FREE QUOTE</span>
        </button>
      </div>
    </div>
  )
}

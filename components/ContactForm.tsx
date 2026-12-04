'use client'
import { useState } from 'react'

const services = [
  'Tree Removal', 'Tree Trimming', 'Tree Pruning',
  'Emergency Service', 'Stump Grinding', 'Cleanup & Hauling', 'Other',
]

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: '', service: '', message: '', website: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.phone.trim()) e.phone = 'Phone is required'
    if (!form.city.trim()) e.city = 'City is required'
    if (!form.service) e.service = 'Please select a service'
    if (!form.message.trim()) e.message = 'Please describe your project'
    return e
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      document.getElementById(Object.keys(errs)[0])?.focus()
      return
    }
    if (form.website) return
    setStatus('loading')
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (res.ok) {
        setStatus('success')
        typeof window !== 'undefined' && window.gtag?.('event', 'form_submission', { event_category: 'lead', event_label: form.service })
      } else setStatus('error')
    } catch { setStatus('error') }
  }

  const field = (key: keyof typeof form, val: string) => {
    setForm(f => ({ ...f, [key]: val }))
    if (errors[key]) setErrors(e => { const n = { ...e }; delete n[key]; return n })
  }

  if (status === 'success') {
    return (
      <section id="contact" className="section-pad bg-[#060E09]" aria-label="Contact form success">
        <div className="max-w-2xl mx-auto px-5 sm:px-8 text-center">
          <div className="w-16 h-16 bg-[#F28C28] flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <h2 className="text-3xl font-black text-white mb-4">We'll Be In Touch!</h2>
          <p className="text-white/60 text-lg mb-8">Thank you for reaching out. Our team will contact you within a few hours to schedule your free estimate.</p>
          <a href="tel:+15105002651" className="btn-orange">CALL US NOW FOR FASTER RESPONSE</a>
        </div>
      </section>
    )
  }

  return (
    <section id="contact" className="section-pad bg-[#060E09]" aria-label="Contact form">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-5 gap-14 items-start">

          {/* Left — 2/5 */}
          <div className="lg:col-span-2">
            <div className="eyebrow mb-4">Get In Touch</div>
            <h2 className="h2-white mb-6">
              Request Your<br />
              <span className="font-serif-accent font-normal text-[#F28C28]">Free Estimate</span>
            </h2>
            <p className="text-white/55 leading-relaxed mb-10">
              Tell us about your project and we'll schedule a free on-site visit. No obligation, no pressure — just an honest assessment and clear pricing.
            </p>

            <div className="space-y-5">
              <a href="tel:+15105002651" className="flex items-center gap-4 group">
                <div className="w-11 h-11 bg-[#F28C28] flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
                  </svg>
                </div>
                <div>
                  <div className="text-white/40 text-xs uppercase tracking-wider">Call Anytime</div>
                  <div className="text-white font-bold text-lg group-hover:text-[#F28C28] transition-colors">(510) 500-2651</div>
                </div>
              </a>
              <a
                href={`https://wa.me/15105002651?text=${encodeURIComponent('Hi! I need tree service in Sacramento. Can I get a free estimate?')}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 group"
                aria-label="WhatsApp us"
              >
                <div className="w-11 h-11 bg-[#25D366] flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </div>
                <div>
                  <div className="text-white/40 text-xs uppercase tracking-wider">WhatsApp</div>
                  <div className="text-white font-bold group-hover:text-[#25D366] transition-colors">Message Us</div>
                </div>
              </a>
            </div>
          </div>

          {/* Right — form 3/5 */}
          <form onSubmit={submit} noValidate className="lg:col-span-3 bg-white p-5 sm:p-8 md:p-10" aria-label="Free estimate request form">
            <input type="text" name="website" value={form.website} onChange={e => field('website', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <div className="grid sm:grid-cols-2 gap-5 mb-5">
              <div>
                <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-2">Full Name *</label>
                <input
                  id="name" type="text" autoComplete="name" enterKeyHint="next" value={form.name} onChange={e => field('name', e.target.value)}
                  placeholder="John Smith"
                  className={`w-full border ${errors.name ? 'border-red-500' : 'border-gray-200'} px-4 py-3.5 text-base focus:outline-none focus:border-[#F28C28] transition-colors`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="phone" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-2">Phone Number *</label>
                <input
                  id="phone" type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" value={form.phone} onChange={e => field('phone', e.target.value)}
                  placeholder="(916) 555-0100"
                  className={`w-full border ${errors.phone ? 'border-red-500' : 'border-gray-200'} px-4 py-3.5 text-base focus:outline-none focus:border-[#F28C28] transition-colors`}
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5 mb-5">
              <div>
                <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-2">Email (optional)</label>
                <input
                  id="email" type="email" inputMode="email" autoComplete="email" enterKeyHint="next" value={form.email} onChange={e => field('email', e.target.value)}
                  placeholder="john@example.com"
                  className="w-full border border-gray-200 px-4 py-3.5 text-base focus:outline-none focus:border-[#F28C28] transition-colors"
                />
              </div>
              <div>
                <label htmlFor="city" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-2">City / ZIP *</label>
                <input
                  id="city" type="text" autoComplete="address-level2" enterKeyHint="next" value={form.city} onChange={e => field('city', e.target.value)}
                  placeholder="Sacramento, CA"
                  className={`w-full border ${errors.city ? 'border-red-500' : 'border-gray-200'} px-4 py-3.5 text-base focus:outline-none focus:border-[#F28C28] transition-colors`}
                />
                {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="service" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-2">Service Needed *</label>
              <select
                id="service" value={form.service} onChange={e => field('service', e.target.value)}
                className={`w-full border ${errors.service ? 'border-red-500' : 'border-gray-200'} px-4 py-3.5 text-base bg-white focus:outline-none focus:border-[#F28C28] transition-colors appearance-none`}
              >
                <option value="">Select a service...</option>
                {services.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.service && <p className="text-red-500 text-xs mt-1">{errors.service}</p>}
            </div>

            <div className="mb-7">
              <label htmlFor="message" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-2">Describe Your Project *</label>
              <textarea
                id="message" rows={4} value={form.message} onChange={e => field('message', e.target.value)}
                placeholder="Tell us about your trees — number of trees, approximate size, any concerns..."
                className={`w-full border ${errors.message ? 'border-red-500' : 'border-gray-200'} px-4 py-3.5 text-base resize-none focus:outline-none focus:border-[#F28C28] transition-colors`}
              />
              {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
            </div>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="btn-orange-lg w-full disabled:opacity-60 disabled:cursor-not-allowed"
              aria-label="Submit free estimate request"
            >
              {status === 'loading' ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  SENDING...
                </span>
              ) : 'GET MY FREE ESTIMATE'}
            </button>

            {status === 'error' && (
              <p className="text-red-500 text-sm mt-3 text-center">Something went wrong. Please call us directly at (510) 500-2651.</p>
            )}
          </form>
        </div>
      </div>
    </section>
  )
}

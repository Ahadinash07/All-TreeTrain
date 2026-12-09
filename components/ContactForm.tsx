'use client'
import type { Content } from '@/lib/content'
import { telHref } from '@/lib/links'
import { adChannel, getAttribution, track } from '@/lib/track'
import { useEffect, useRef, useState } from 'react'

const DEFAULT_LEAD_EMAIL = 'allterraints@gmail.com'
const EMAIL_RE = /^[^\s@/?#<>]+@[^\s@/?#<>]+\.[^\s@/?#<>]+$/

function parseLeadRecipients(raw?: string): string[] {
  const list = (raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => EMAIL_RE.test(s))
  return list.length ? list : [DEFAULT_LEAD_EMAIL]
}

export default function ContactForm({
  business,
  data,
  recipientEmails,
}: {
  business: Content['business']
  data: Content['contact']
  recipientEmails?: string
}) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: '', service: '', message: '', website: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const started = useRef(false)

  useEffect(() => {
    const onSelectService = (e: Event) => {
      const value = (e as CustomEvent<string>).detail
      if (value && data.serviceOptions.includes(value)) {
        setForm((f) => ({ ...f, service: value }))
        setErrors((err) => {
          if (!err.service) return err
          const next = { ...err }
          delete next.service
          return next
        })
      }
    }
    window.addEventListener('att:select-service', onSelectService)
    return () => window.removeEventListener('att:select-service', onSelectService)
  }, [data.serviceOptions])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.phone.trim()) e.phone = 'Phone is required'
    if (!form.city.trim()) e.city = 'City is required'
    if (!form.service) e.service = 'Please select a service'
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
      const attribution = getAttribution()
      const recipients = parseLeadRecipients(recipientEmails)
      const [primaryRecipient, ...ccRecipients] = recipients
      const cleanEmail = form.email.trim()
      const hasValidEmail = EMAIL_RE.test(cleanEmail)

      const formSubmitParams = new URLSearchParams()
      formSubmitParams.append('Name', form.name.trim())
      formSubmitParams.append('Phone', form.phone.trim())
      formSubmitParams.append('Email', hasValidEmail ? cleanEmail : 'Not provided')
      formSubmitParams.append('City / ZIP', form.city.trim())
      formSubmitParams.append('Service', form.service)
      formSubmitParams.append('Message', form.message.trim() || 'Not provided')
      formSubmitParams.append('Channel', adChannel(attribution))
      if (attribution.device) formSubmitParams.append('Device', attribution.device)
      if (attribution.utmCampaign) formSubmitParams.append('UTM Campaign', attribution.utmCampaign)
      if (attribution.utmSource) formSubmitParams.append('UTM Source', attribution.utmSource)
      if (attribution.utmMedium) formSubmitParams.append('UTM Medium', attribution.utmMedium)
      if (attribution.utmTerm) formSubmitParams.append('UTM Term', attribution.utmTerm)
      if (attribution.gclid) formSubmitParams.append('GCLID', attribution.gclid)
      if (attribution.fbclid) formSubmitParams.append('FBCLID', attribution.fbclid)
      if (attribution.msclkid) formSubmitParams.append('MSCLKID', attribution.msclkid)
      if (attribution.landingPage) formSubmitParams.append('Landing Page', attribution.landingPage)
      formSubmitParams.append('_subject', `New Estimate Request: ${form.service} (${form.city.trim()}) - ${business.company}`)
      formSubmitParams.append('_captcha', 'false')
      formSubmitParams.append('_template', 'table')
      if (hasValidEmail) formSubmitParams.append('_replyto', cleanEmail)
      if (ccRecipients.length) formSubmitParams.append('_cc', ccRecipients.join(','))

      let formSubmitOk = false
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 8000)
      try {
        const fsRes = await fetch(`https://formsubmit.co/ajax/${primaryRecipient}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
          body: formSubmitParams.toString(),
          signal: ctrl.signal,
        })
        const fsJson = await fsRes.json().catch(() => null)
        formSubmitOk = fsRes.ok && fsJson?.success !== 'false' && fsJson?.success !== false
      } catch {
      } finally {
        clearTimeout(timer)
      }

      const apiRes = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, attribution, clientEmailed: formSubmitOk }),
      }).catch(() => null)

      if (formSubmitOk || apiRes?.ok) {
        track('form_submit', { location: 'contact_form', label: form.service })
        // The thank-you page records the conversion once.
        try { sessionStorage.setItem('lead', form.service) } catch {}
        window.location.assign('/thank-you')
      } else setStatus('error')
    } catch { setStatus('error') }
  }

  const field = (key: keyof typeof form, val: string) => {
    if (!started.current && key !== 'website' && val.trim()) {
      started.current = true
      track('form_start', { location: 'contact_form' })
    }
    setForm(f => ({ ...f, [key]: val }))
    if (errors[key]) setErrors(e => { const n = { ...e }; delete n[key]; return n })
  }

  return (
    <section id="contact" className="cv-auto py-14 md:py-20 lg:py-24 bg-[#060E09]" aria-label="Contact form">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-5 gap-10 lg:gap-12 items-start">

          {/* Left — 2/5 */}
          <div className="lg:col-span-2">
            <div className="eyebrow mb-4">{data.eyebrow}</div>
            <h2 className="h2-white mb-6">
              {data.title}<br />
              <span className="font-serif-accent font-normal text-[#F28C28]">{data.accent}</span>
            </h2>
            <p className="text-white/55 leading-relaxed mb-10">
              {data.text}
            </p>

            <div className="space-y-5">
              <a href={telHref(business.phone)} onClick={() => track('phone_click', { location: 'contact' })} className="flex items-center gap-4 group">
                <div className="w-11 h-11 bg-[#F28C28] flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
                  </svg>
                </div>
                <div>
                  <div className="text-white/40 text-xs uppercase tracking-wider">{data.callLabel}</div>
                  <div className="text-white font-bold text-lg group-hover:text-[#F28C28] transition-colors">{business.phone}</div>
                </div>
              </a>
            </div>
          </div>

          {/* Right — form 3/5 */}
          <form id="estimate-form" onSubmit={submit} noValidate className="lg:col-span-3 bg-white p-4 sm:p-7 lg:p-8 scroll-mt-2" aria-label="Free estimate request form">
            <input type="text" name="website" value={form.website} onChange={e => field('website', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4 mb-3.5 sm:mb-4">
              <div>
                <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">{data.nameLabel} *</label>
                <input
                  id="name" type="text" autoComplete="name" enterKeyHint="next" value={form.name} onChange={e => field('name', e.target.value)}
                  placeholder={data.namePlaceholder}
                  className={`w-full border ${errors.name ? 'border-red-500' : 'border-gray-200'} px-3.5 py-2.5 sm:py-3 text-base sm:text-sm focus:outline-none focus:border-[#F28C28] transition-colors`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="phone" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">{data.phoneLabel} *</label>
                <input
                  id="phone" type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" value={form.phone} onChange={e => field('phone', e.target.value)}
                  placeholder={data.phonePlaceholder}
                  className={`w-full border ${errors.phone ? 'border-red-500' : 'border-gray-200'} px-3.5 py-2.5 sm:py-3 text-base sm:text-sm focus:outline-none focus:border-[#F28C28] transition-colors`}
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4 mb-3.5 sm:mb-4">
              <div>
                <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">{data.emailLabel}</label>
                <input
                  id="email" type="email" inputMode="email" autoComplete="email" enterKeyHint="next" value={form.email} onChange={e => field('email', e.target.value)}
                  placeholder={data.emailPlaceholder}
                  className="w-full border border-gray-200 px-3.5 py-2.5 sm:py-3 text-base sm:text-sm focus:outline-none focus:border-[#F28C28] transition-colors"
                />
              </div>
              <div>
                <label htmlFor="city" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">{data.cityLabel} *</label>
                <input
                  id="city" type="text" autoComplete="address-level2" enterKeyHint="next" value={form.city} onChange={e => field('city', e.target.value)}
                  placeholder={data.cityPlaceholder}
                  className={`w-full border ${errors.city ? 'border-red-500' : 'border-gray-200'} px-3.5 py-2.5 sm:py-3 text-base sm:text-sm focus:outline-none focus:border-[#F28C28] transition-colors`}
                />
                {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
              </div>
            </div>

            <div className="mb-3.5 sm:mb-4">
              <label htmlFor="service" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">{data.serviceLabel} *</label>
              <select
                id="service" value={form.service} onChange={e => field('service', e.target.value)}
                className={`w-full border ${errors.service ? 'border-red-500' : 'border-gray-200'} px-3.5 py-2.5 sm:py-3 text-base sm:text-sm bg-white focus:outline-none focus:border-[#F28C28] transition-colors appearance-none`}
              >
                <option value="">{data.servicePlaceholder}</option>
                {data.serviceOptions.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.service && <p className="text-red-500 text-xs mt-1">{errors.service}</p>}
            </div>

            <div className="mb-4 sm:mb-5">
              <label htmlFor="message" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">{data.messageLabel}</label>
              <textarea
                id="message" rows={2} value={form.message} onChange={e => field('message', e.target.value)}
                placeholder={data.messagePlaceholder}
                className="w-full border border-gray-200 px-3.5 py-2.5 sm:py-3 text-base sm:text-sm resize-none focus:outline-none focus:border-[#F28C28] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="btn-orange w-full py-3.5 sm:py-4 text-sm sm:text-base disabled:opacity-60 disabled:cursor-not-allowed"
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
              ) : data.button}
            </button>

            {status === 'error' && (
              <p className="text-red-500 text-sm mt-3 text-center">{data.errorMessage}</p>
            )}
            <p className="text-[#6B7280] text-xs mt-3 text-center">
              {data.consent} <a href="/privacy-policy" onClick={(e) => { e.preventDefault(); window.location.assign('/privacy-policy') }} className="underline">Privacy Policy</a>
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}

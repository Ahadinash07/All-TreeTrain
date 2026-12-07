export const telHref = (phone: string) => {
  const d = phone.replace(/\D/g, '')
  return `tel:+${d.length === 10 ? '1' : ''}${d}`
}
export const safeUrl = (url: string) => (/^https?:\/\//i.test(url) ? url : '#')
/** Smooth-scroll on the home page; from any other page, go there. */
export const goTo = (id: string) => {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  else window.location.assign(`/#${id}`)
}
/** Scroll straight to the estimate form with exact header clearance on mobile and laptop. */
export const goToEstimate = () => {
  const form = document.getElementById('estimate-form')
  if (form) {
    const isTabletOrDesktop = window.matchMedia('(min-width: 768px)').matches
    const offset = isTabletOrDesktop ? 96 : 80
    const top = Math.max(0, form.getBoundingClientRect().top + window.scrollY - offset)
    window.scrollTo({ top, behavior: 'smooth' })
    return
  }
  const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  window.location.assign(`/#${isDesktop ? 'contact' : 'estimate-form'}`)
}

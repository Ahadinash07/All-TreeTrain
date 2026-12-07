export const telHref = (phone: string) => {
  const d = phone.replace(/\D/g, '')
  return `tel:+${d.length === 10 ? '1' : ''}${d}`
}
export const safeUrl = (url: string) => (/^https?:\/\//i.test(url) ? url : '#')
/** Smooth-scroll on the home page; from any other page, go there. */
export const goTo = (id: string) => {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
  else window.location.assign(`/#${id}`)
}

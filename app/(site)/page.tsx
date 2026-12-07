import { getContent } from '@/lib/content'
import { baseUrl } from '@/lib/site'
import { telHref } from '@/lib/links'
import Header from '@/components/Header'
import Hero from '@/components/Hero'
import Emergency from '@/components/Emergency'
import About from '@/components/About'
import Services from '@/components/Services'
import WhyChooseUs from '@/components/WhyChooseUs'
import Gallery from '@/components/Gallery'
import BeforeAfter from '@/components/BeforeAfter'
import ServiceAreas from '@/components/ServiceAreas'
import Reviews from '@/components/Reviews'
import FAQ from '@/components/FAQ'
import ContactForm from '@/components/ContactForm'
import FinalCTA from '@/components/FinalCTA'
import Footer from '@/components/Footer'
import MobileCTABar from '@/components/MobileCTABar'

export async function generateMetadata() {
  const { seo } = await getContent()
  return { alternates: { canonical: baseUrl(seo.siteUrl) } }
}

export default async function Home() {
  const c = await getContent()
  const { business, sections: show } = c
  const url = baseUrl(c.seo.siteUrl)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LocalBusiness', '@id': `${url}/#business`, url,
        name: business.company, description: c.seo.description,
        telephone: telHref(business.phone).slice(4), email: business.email || undefined,
        image: c.seo.ogImage ? url + c.seo.ogImage : undefined, priceRange: c.seo.priceRange,
        areaServed: c.serviceAreas.areas,
        hasOfferCatalog: {
          '@type': 'OfferCatalog', name: c.services.eyebrow,
          itemListElement: c.services.items.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title } })),
        },
      },
      ...(show.faq && c.faq.items.length
        ? [{ '@type': 'FAQPage', mainEntity: c.faq.items.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) }]
        : []),
    ],
  }

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Header business={business} header={c.header} />
      <Hero business={business} hero={c.hero} />
      {show.emergency && <Emergency business={business} emergency={c.emergency} />}
      {show.about && <About about={c.about} />}
      {show.beforeAfter && <BeforeAfter data={c.beforeAfter} />}
      {show.services && c.services.items.length > 0 && <Services data={c.services} />}
      {show.whyChooseUs && <WhyChooseUs data={c.whyChooseUs} />}
      {show.gallery && c.gallery.photos.length > 0 && <Gallery data={c.gallery} />}
      {show.serviceAreas && <ServiceAreas business={business} data={c.serviceAreas} />}
      {show.reviews && <Reviews data={c.reviews} />}
      {show.faq && <FAQ business={business} data={c.faq} />}
      <ContactForm business={business} data={c.contact} />
      {show.finalCta && <FinalCTA business={business} data={c.finalCta} />}
      <Footer business={business} data={c.footer} services={c.services.items.map((s) => s.title)} areas={c.serviceAreas.areas} />
      {show.mobileBar && <MobileCTABar business={business} data={c.mobileBar} />}
    </main>
  )
}

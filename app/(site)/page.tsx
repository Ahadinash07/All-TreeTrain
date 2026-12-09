import { getContent } from '@/lib/content'
import { baseUrl } from '@/lib/site'
import { telHref } from '@/lib/links'
import Header from '@/components/Header'
import Hero from '@/components/Hero'
import Emergency from '@/components/Emergency'
import About from '@/components/About'
import Services from '@/components/Services'
import ArboristServices from '@/components/ArboristServices'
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
import SiteEffects from '@/components/SiteEffects'

export async function generateMetadata() {
  const { seo } = await getContent()
  return { alternates: { canonical: `${baseUrl(seo.siteUrl)}/` } }
}

function parseLocality(cityRaw: string) {
  const parts = cityRaw.split(',').map((s) => s.trim()).filter(Boolean)
  return {
    '@type': 'PostalAddress',
    addressLocality: parts[0] || 'Sacramento',
    addressRegion: parts[1] || 'CA',
    addressCountry: 'US',
  }
}

export default async function Home() {
  const c = await getContent()
  const { business, sections: show } = c
  const url = baseUrl(c.seo.siteUrl)
  const sameAs = [c.reviews.url, c.reviews.yelpUrl].filter((u) => /^https?:\/\//i.test(u))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${url}/#website`,
        url: `${url}/`,
        name: business.company,
        alternateName: 'All Terrain Tree Service',
        publisher: { '@id': `${url}/#business` },
      },
      {
        '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'],
        '@id': `${url}/#business`,
        url: `${url}/`,
        name: business.company,
        description: c.seo.description,
        telephone: telHref(business.phone).slice(4),
        email: business.email || undefined,
        logo: business.logo ? { '@type': 'ImageObject', url: url + business.logo } : undefined,
        image: c.seo.ogImage ? url + c.seo.ogImage : undefined,
        priceRange: c.seo.priceRange,
        address: parseLocality(business.city),
        areaServed: c.serviceAreas.areas.map((area) => ({ '@type': 'City', name: area })),
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            opens: '00:00',
            closes: '23:59',
          },
        ],
        ...(sameAs.length ? { sameAs } : {}),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: c.services.eyebrow,
          itemListElement: [
            ...c.services.items,
            ...(show.arboristServices ? c.arboristServices.items : []),
          ].map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title } })),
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
      {show.arboristServices && <ArboristServices business={business} data={c.arboristServices} />}
      {show.whyChooseUs && <WhyChooseUs data={c.whyChooseUs} />}
      {show.gallery && c.gallery.photos.length > 0 && <Gallery data={c.gallery} />}
      {show.serviceAreas && <ServiceAreas business={business} data={c.serviceAreas} />}
      {show.reviews && <Reviews data={c.reviews} />}
      {show.faq && <FAQ business={business} data={c.faq} />}
      <ContactForm business={business} data={c.contact} recipientEmails={c.leads.recipientEmails} />
      {show.finalCta && <FinalCTA business={business} data={c.finalCta} />}
      <Footer business={business} data={c.footer} services={c.services.items.map((s) => s.title)} areas={c.serviceAreas.areas} />
      {show.mobileBar && <MobileCTABar business={business} data={c.mobileBar} />}
      <SiteEffects />
    </main>
  )
}

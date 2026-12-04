import type { Metadata } from 'next'
import { Poppins, Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://allterraintreeserviceinc.com'),
  title: 'Tree Service Sacramento CA | Tree Removal & Trimming | All Terrain',
  description:
    'Need tree removal or tree trimming in Sacramento, CA? All Terrain Tree Service offers free estimates, cleanup and 24/7 emergency service. Call today!',
  keywords: [
    'Tree Service Sacramento CA','Tree Removal Sacramento CA','Tree Trimming Sacramento',
    'Tree Pruning Sacramento CA','Emergency Tree Service Sacramento','Tree Service Near Me',
    'Tree Removal Near Me','Tree Cleanup Sacramento','Residential Tree Services',
    'Commercial Tree Services','Storm Damage Tree Removal','Tree Debris Hauling',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://allterraintreeserviceinc.com',
    siteName: 'All Terrain Tree Service Inc.',
    title: 'Tree Service Sacramento CA | Tree Removal & Trimming | All Terrain',
    description: 'Professional tree removal, tree trimming and emergency tree service in Sacramento, CA. Free estimates. Call (510) 500-2651.',
    images: [{ url: '/images/hero-wide.webp', width: 2000, height: 1323, alt: 'All Terrain Tree Service crew at work in Sacramento' }],
  },
  icons: { icon: '/images/logo.webp', apple: '/images/logo.webp' },
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://allterraintreeserviceinc.com' },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      '@id': 'https://allterraintreeserviceinc.com/#business',
      name: 'All Terrain Tree Service Inc.',
      description: 'Professional tree removal, tree trimming, pruning and cleanup services in Sacramento, CA.',
      url: 'https://allterraintreeserviceinc.com',
      telephone: '+15105002651',
      priceRange: '$$',
      areaServed: ['Sacramento, CA','Folsom, CA','Roseville, CA','Fair Oaks, CA','Carmichael, CA','Citrus Heights, CA','Auburn, CA','Grass Valley, CA','Placerville, CA'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog', name: 'Tree Services',
        itemListElement: [
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Tree Removal' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Tree Trimming' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Emergency Tree Service' } },
        ],
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'Do you offer free tree service estimates?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. All Terrain Tree Service Inc. offers free estimate visits.' } },
        { '@type': 'Question', name: 'Do you provide emergency tree services?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. We offer 24/7 emergency tree service availability. Call (510) 500-2651.' } },
        { '@type': 'Question', name: 'What areas do you serve?', acceptedAnswer: { '@type': 'Answer', text: 'Sacramento, Folsom, Roseville, Fair Oaks, Carmichael, Citrus Heights, Auburn, Grass Valley and Placerville.' } },
      ],
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable} ${playfair.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="antialiased bg-white text-[#1A1A1A]">
        {children}
      </body>
    </html>
  )
}

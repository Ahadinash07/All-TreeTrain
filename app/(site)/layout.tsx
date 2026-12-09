import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import { baseUrl } from '@/lib/site'
import Tracking from '@/components/Tracking'

export async function generateMetadata(): Promise<Metadata> {
  const { seo, business, tracking } = await getContent()
  const url = baseUrl(seo.siteUrl)
  return {
    metadataBase: new URL(url),
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    openGraph: {
      type: 'website', locale: 'en_US', url: `${url}/`, siteName: business.company,
      title: seo.ogTitle || seo.title, description: seo.ogDescription || seo.description,
      images: seo.ogImage ? [{ url: seo.ogImage, alt: business.company }] : [],
    },
    twitter: { card: 'summary_large_image' },
    icons: { icon: seo.favicon, apple: seo.favicon },
    robots: { index: seo.allowIndexing, follow: seo.allowIndexing },
    verification: {
      google: tracking.googleSiteVerification || undefined,
      other: {
        ...(tracking.bingSiteVerification ? { 'msvalidate.01': tracking.bingSiteVerification } : {}),
        ...(tracking.facebookDomainVerification ? { 'facebook-domain-verification': tracking.facebookDomainVerification } : {}),
      },
    },
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { tracking } = await getContent()
  return (
    <>
      <Tracking ids={tracking} />
      {children}
    </>
  )
}

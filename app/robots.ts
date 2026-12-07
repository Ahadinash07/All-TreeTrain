import type { MetadataRoute } from 'next'
import { getContent } from '@/lib/content'
import { baseUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getContent()
  return {
    rules: seo.allowIndexing ? { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] } : { userAgent: '*', disallow: '/' },
    sitemap: `${baseUrl(seo.siteUrl)}/sitemap.xml`,
  }
}

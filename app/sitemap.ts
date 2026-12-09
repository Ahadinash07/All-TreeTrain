import type { MetadataRoute } from 'next'
import { getContent } from '@/lib/content'
import { baseUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = baseUrl((await getContent()).seo.siteUrl)
  const now = new Date()
  return [
    { url: `${url}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${url}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]
}

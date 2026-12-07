import type { MetadataRoute } from 'next'
import { getContent } from '@/lib/content'
import { baseUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = baseUrl((await getContent()).seo.siteUrl)
  return [{ url }, { url: `${url}/privacy-policy` }]
}

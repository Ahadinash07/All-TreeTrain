import PageShell from '@/components/PageShell'
import ThankYou from '@/components/ThankYou'
import { trackingIds } from '@/components/Tracking'
import { getContent } from '@/lib/content'

export async function generateMetadata() {
  const { thankYou, business } = await getContent()
  return { title: `${thankYou.title} | ${business.company}`, robots: { index: false, follow: false } }
}

export default async function Page() {
  const c = await getContent()
  const { ads, adsLabel } = trackingIds(c.tracking)
  return (
    <PageShell business={c.business}>
      <ThankYou data={c.thankYou} phone={c.business.phone} ads={ads} adsLabel={adsLabel} />
    </PageShell>
  )
}

import PageShell from '@/components/PageShell'
import { getContent } from '@/lib/content'
import { baseUrl } from '@/lib/site'

export async function generateMetadata() {
  const { privacy, business, seo } = await getContent()
  return {
    title: `${privacy.title} | ${business.company}`,
    description: privacy.intro,
    alternates: { canonical: `${baseUrl(seo.siteUrl)}/privacy-policy` },
  }
}

export default async function Page() {
  const { privacy, business } = await getContent()
  return (
    <PageShell business={business}>
      <article className="bg-white p-6 sm:p-12">
        <h1 className="text-4xl font-black text-[#060E09] mb-2 font-heading">{privacy.title}</h1>
        <p className="text-[#6B7280] text-sm mb-8">Last updated: {privacy.updated}</p>
        <p className="leading-relaxed mb-8 whitespace-pre-line">{privacy.intro}</p>
        {privacy.sections.map((s, i) => (
          <section key={i} className="mb-8">
            <h2 className="text-xl font-black text-[#173F2B] mb-2 font-heading">{s.heading}</h2>
            <p className="text-[#4B5563] leading-relaxed whitespace-pre-line">{s.body}</p>
          </section>
        ))}
      </article>
    </PageShell>
  )
}

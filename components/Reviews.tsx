'use client'
import Reveal from './Reveal'

const GOOGLE = 'https://g.page/r/CZNm4CKL-5p2EAE/review'

const promises = [
  { t: 'Free Estimate Visits', d: 'We come to you, look at the job and give you a clear price. No charge.' },
  { t: 'Licensed, Insured & Bonded', d: 'California contractor license #1118520, so you and your property are protected.' },
  { t: 'Cleanup Included', d: 'We chip and haul away debris so your yard is left clean.' },
]

export default function Reviews() {
  const track = () => window.gtag?.('event', 'cta_click', { event_category: 'reviews', event_label: 'google_reviews' })

  return (
    <section id="reviews" className="section-pad bg-[#F4F1E8]" aria-label="Customer reviews">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="grid lg:grid-cols-2 gap-10 lg:gap-20 items-center mb-16">
          <div>
            <div className="eyebrow mb-4">Reviews</div>
            <h2 className="h2-dark">
              See What Sacramento<br />
              <span className="font-serif-accent font-normal text-[#173F2B]">Is Saying</span>
            </h2>
          </div>
          <div>
            <p className="text-[#6B7280] text-lg leading-relaxed mb-7">
              Don&apos;t take our word for it. Read what our customers have shared about their experience with All Terrain Tree Service on Google.
            </p>
            <a href={GOOGLE} target="_blank" rel="noopener noreferrer" onClick={track} className="btn-dark" aria-label="Read our Google reviews (opens in a new tab)">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" className="text-[#F28C28]" fill="#F28C28" /></svg>
              SEE OUR GOOGLE REVIEWS
            </a>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-4 md:gap-6">
          {promises.map((p, i) => (
            <Reveal key={p.t} delay={i * 90}>
              <div className="bg-white p-8 h-full border-t-4 border-[#F28C28]">
                <h3 className="font-black text-lg text-[#060E09] mb-2 font-heading">{p.t}</h3>
                <p className="text-[#6B7280] text-sm leading-relaxed">{p.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

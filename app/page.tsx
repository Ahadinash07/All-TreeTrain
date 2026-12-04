import Header from '@/components/Header'
import Hero from '@/components/Hero'
import Emergency from '@/components/Emergency'
import About from '@/components/About'
import Services from '@/components/Services'
import WhyChooseUs from '@/components/WhyChooseUs'
import Gallery from '@/components/Gallery'
import ServiceAreas from '@/components/ServiceAreas'
import Reviews from '@/components/Reviews'
import FAQ from '@/components/FAQ'
import ContactForm from '@/components/ContactForm'
import FinalCTA from '@/components/FinalCTA'
import Footer from '@/components/Footer'
import FloatingWhatsApp from '@/components/FloatingWhatsApp'
import MobileCTABar from '@/components/MobileCTABar'

export default function Home() {
  return (
    <main>
      <Header />
      <Hero />
      <Emergency />
      <About />
      <Services />
      <WhyChooseUs />
      <Gallery />
      <ServiceAreas />
      <Reviews />
      <FAQ />
      <ContactForm />
      <FinalCTA />
      <Footer />
      <FloatingWhatsApp />
      <MobileCTABar />
    </main>
  )
}

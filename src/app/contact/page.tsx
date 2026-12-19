import { getCompany } from '@/lib/company'
import ContactForm from './ContactForm'
import PageHero from '@/components/hero/PageHero'
import { metadataFromRouteSeo, ROUTE_SEO } from '@/lib/route-seo'

export async function generateMetadata() {
  return metadataFromRouteSeo(ROUTE_SEO['/contact']!)
}

export default async function ContactPage() {
  const company = await getCompany()
  const contact = company.contact
  const businessHours: Record<string, string> = {}

  return (
    <div className="min-h-screen bg-vintage-background">
      <PageHero pageSlug="contact" fallback={null} />
      <section className="py-12 bg-vintage-primary text-white">
        <div className="container-wide">
          <h1 className="text-3xl md:text-4xl font-bold font-playfair mb-2">Contact Louisa</h1>
          <p className="text-lg text-green-100 max-w-2xl">
            Questions about an order, your delivery day or a combo box? Send us a message and we&apos;ll help.
          </p>
          <p className="text-sm text-green-100/90 mt-4 max-w-2xl">
            We deliver Monday to Friday in the Brits and Hartbeespoort area. Please order at least 2 days ahead.
          </p>
        </div>
      </section>
      <section className="py-12">
        <div className="container-wide">
          <ContactForm contact={contact} businessHours={businessHours} />
        </div>
      </section>
    </div>
  )
}
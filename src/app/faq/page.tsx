import Link from 'next/link'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { buildLouisaFaqs } from '@/lib/louisa-faq'
import { metadataFromRouteSeo, ROUTE_SEO } from '@/lib/route-seo'

export async function generateMetadata() {
  return metadataFromRouteSeo(ROUTE_SEO['/faq']!)
}

export default function FAQPage() {
  const faqs = buildLouisaFaqs()
  return (
    <div className="min-h-screen bg-vintage-background">
      <section className="py-12 bg-vintage-primary text-white">
        <div className="container-wide">
          <h1 className="text-3xl md:text-4xl font-bold font-playfair mb-2">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-green-100">Delivery, orders, payment and returns at Louisa</p>
        </div>
      </section>

      <section className="py-12">
        <div className="container-narrow">
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <details key={index} className="card group">
                <summary className="p-6 cursor-pointer list-none flex items-center justify-between">
                  <h3 className="font-semibold text-text pr-4">{faq.question}</h3>
                  <ChevronDown className="w-5 h-5 text-text-muted flex-shrink-0 group-open:hidden" />
                  <ChevronUp className="w-5 h-5 text-text-muted flex-shrink-0 hidden group-open:block" />
                </summary>
                <div className="px-6 pb-6 pt-0">
                  <p className="text-text-light">{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>

          <div className="mt-12 text-center p-8 bg-white rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold font-playfair text-text mb-2">Still have questions?</h2>
            <p className="text-text-muted mb-4">We&apos;re happy to help with orders and delivery days.</p>
            <Link href="/contact" className="btn btn-primary">
              Contact Louisa
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
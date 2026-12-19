import { Truck, Clock, MapPin, Snowflake, CircleDollarSign } from 'lucide-react'
import { metadataFromRouteSeo, ROUTE_SEO } from '@/lib/route-seo'

export async function generateMetadata() {
  return metadataFromRouteSeo(ROUTE_SEO['/shipping']!)
}

export default function ShippingPage() {
  return (
    <div className="min-h-screen bg-vintage-background">
      <section className="py-12 bg-vintage-primary text-white">
        <div className="container-wide">
          <h1 className="text-3xl md:text-4xl font-bold font-playfair mb-2">Delivery Information</h1>
          <p className="text-lg text-green-100 max-w-2xl">
            Cold-chain delivery in the Brits and Hartbeespoort area, Monday to Friday, with 2 days&apos;
            notice. Delivery is included in the price.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container-narrow space-y-10">
          <article className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-6 h-6 text-vintage-primary" aria-hidden />
              <h2 className="text-xl font-bold font-playfair text-text">When we deliver</h2>
            </div>
            <p className="text-text-light leading-relaxed">
              We deliver <strong>Monday to Friday</strong>. Please place your order at least{' '}
              <strong>2 days ahead</strong> so we can plan cold-chain delivery on your chosen weekday.
            </p>
          </article>

          <article className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="w-6 h-6 text-vintage-primary" aria-hidden />
              <h2 className="text-xl font-bold font-playfair text-text">Where we deliver</h2>
            </div>
            <p className="text-text-light leading-relaxed">
              Brits and Hartbeespoort, North West — including surrounding areas we can reach on our weekday
              delivery route. If you are unsure whether your address qualifies, contact us before ordering.
            </p>
          </article>

          <article className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <CircleDollarSign className="w-6 h-6 text-vintage-primary" aria-hidden />
              <h2 className="text-xl font-bold font-playfair text-text">Delivery cost</h2>
            </div>
            <p className="text-text-light leading-relaxed">
              Delivery is <strong>built into every listed product price</strong>. You will not pay a separate
              delivery line item at checkout.
            </p>
          </article>

          <article className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Snowflake className="w-6 h-6 text-vintage-primary" aria-hidden />
              <h2 className="text-xl font-bold font-playfair text-text">Keeping your order frozen</h2>
            </div>
            <p className="text-text-light leading-relaxed mb-4">
              Your chicken and steaks travel cold-chain and should arrive frozen. As soon as your delivery
              arrives, move everything into your home freezer.
            </p>
            <p className="text-text-muted text-sm flex items-center gap-2">
              <Truck className="w-4 h-4" aria-hidden />
              Weekday delivery only — plan ahead so someone can receive and pack away the order.
            </p>
          </article>
        </div>
      </section>
    </div>
  )
}
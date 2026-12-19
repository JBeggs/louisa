import Link from 'next/link'
import { Snowflake, Package, Truck, CircleDollarSign, Thermometer } from 'lucide-react'
import { getCompany } from '@/lib/company'
import PageHero from '@/components/hero/PageHero'
import AboutPageClient, { AnimatedSection, AnimatedCard } from '@/components/about/AboutPageClient'
import { metadataFromRouteSeo, ROUTE_SEO } from '@/lib/route-seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  return metadataFromRouteSeo(ROUTE_SEO['/about']!)
}

export default async function AboutPage() {
  const company = await getCompany()
  const sections = [
    { id: 'story', label: 'Our Story' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'believe', label: 'What We Believe' },
  ]

  return (
    <div className="min-h-screen bg-vintage-background">
      <PageHero pageSlug="about" fallback={null} />

      <section className="py-16 md:py-20 brand-gradient-band">
        <div className="container-wide">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-playfair mb-6 text-on-dark">
              About Louisa
            </h1>
            <p className="text-xl text-on-dark-muted">
              Frozen chicken pieces and vacuum-packed steaks, delivered cold to Brits and Hartbeespoort.
            </p>
          </div>
        </div>
      </section>

      <AboutPageClient sections={sections}>
        <AnimatedSection id="story" className="py-16">
          <div className="container-narrow">
            <div className="prose prose-lg max-w-none">
              <p className="text-lg text-text-light leading-relaxed mb-6">
                Louisa started with a simple goal: make it easy for families in Brits and Hartbeespoort to keep
                the freezer stocked with quality chicken and steaks — without chasing separate suppliers or
                guessing what delivery will cost. Every product price you see includes cold-chain delivery.
              </p>
              <p className="text-lg text-text-light leading-relaxed">
                We focus on freezer-ready portions and individually vacuum-packed steaks, plus ready-made combo
                boxes when you want a full braai or weeknight plan in one order. You order at least two days ahead;
                we deliver Monday to Friday and your job on arrival is simple — straight into the freezer.
              </p>
            </div>
          </div>
        </AnimatedSection>

        <AnimatedSection id="how-it-works" className="py-16 bg-vintage-background">
          <div className="container-narrow">
            <h2 className="text-2xl md:text-3xl font-bold font-playfair text-text mb-6">How It Works</h2>
            <ol className="space-y-4 text-text-light leading-relaxed list-decimal list-inside">
              <li>Choose frozen chicken, vacuum-packed steaks or a combo box and check out securely online.</li>
              <li>
                Place your order at least <strong>2 days ahead</strong> so we can schedule your delivery day.
              </li>
              <li>We deliver <strong>Monday to Friday</strong> in the Brits and Hartbeespoort area, cold-chain.</li>
              <li>When your order arrives, move it into your freezer immediately to keep everything frozen.</li>
            </ol>
          </div>
        </AnimatedSection>

        <AnimatedSection id="believe" className="py-16 bg-white" stagger>
          <div className="container-narrow">
            <h2 className="text-2xl font-bold font-playfair text-text mb-6">What We Believe</h2>
            <div className="grid md:grid-cols-2 gap-6 my-8">
              <AnimatedCard className="card-vintage p-6 hover:shadow-md transition-shadow duration-300">
                <div className="w-12 h-12 bg-vintage-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Snowflake className="w-6 h-6 text-vintage-primary" />
                </div>
                <h3 className="font-semibold text-text mb-2">Freezer-ready packs</h3>
                <p className="text-text-muted text-sm">
                  Portions and packs sized for family meals — IQF chicken, braai packs, star packs and breast fillets.
                </p>
              </AnimatedCard>
              <AnimatedCard className="card p-6 hover:shadow-md transition-shadow duration-300">
                <div className="w-12 h-12 bg-modern-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Package className="w-6 h-6 text-modern-primary" />
                </div>
                <h3 className="font-semibold text-text mb-2">Individually vacuum-packed steaks</h3>
                <p className="text-text-muted text-sm">
                  T-bone, rump, sirloin and family steak packs, sealed for the freezer and ready for the braai.
                </p>
              </AnimatedCard>
              <AnimatedCard className="card p-6 hover:shadow-md transition-shadow duration-300">
                <div className="w-12 h-12 bg-vintage-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <Truck className="w-6 h-6 text-vintage-accent" />
                </div>
                <h3 className="font-semibold text-text mb-2">Cold-chain delivery</h3>
                <p className="text-text-muted text-sm">
                  Weekday delivery in Brits and Hartbeespoort with frozen product handled cold from our door to yours.
                </p>
              </AnimatedCard>
              <AnimatedCard className="card p-6 hover:shadow-md transition-shadow duration-300">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <CircleDollarSign className="w-6 h-6 text-green-700" />
                </div>
                <h3 className="font-semibold text-text mb-2">Clear prices</h3>
                <p className="text-text-muted text-sm">
                  Delivery is included in every listed price — no surprise fees at checkout.
                </p>
              </AnimatedCard>
            </div>
            <h2 className="text-2xl font-bold font-playfair text-text mt-12 mb-6">Our Promise</h2>
            <p className="text-text-light leading-relaxed mb-6">
              When you shop with {company.name}, you get honest product descriptions, careful cold-chain handling,
              and a team that answers questions about your order, delivery day or combo box.
            </p>
            <p className="text-text-light leading-relaxed flex items-start gap-2">
              <Thermometer className="w-5 h-5 text-vintage-primary flex-shrink-0 mt-0.5" aria-hidden />
              <span>
                We stand behind every pack we deliver. If something isn&apos;t right, contact us and we&apos;ll make it
                right under our returns policy.
              </span>
            </p>
          </div>
        </AnimatedSection>

        <section className="py-16 bg-modern-primary text-white">
          <div className="container-wide text-center">
            <h2 className="text-3xl font-bold font-playfair mb-4">Ready to fill the freezer?</h2>
            <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
              Browse frozen chicken, steaks and combo boxes with delivery included.
            </p>
            <Link href="/products" className="btn btn-gold text-lg px-8 py-3">
              Shop now
            </Link>
          </div>
        </section>
      </AboutPageClient>
    </div>
  )
}
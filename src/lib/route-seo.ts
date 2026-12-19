import type { Metadata } from 'next'
import { LOUISA_DESCRIPTION, LOUISA_NAME, LOUISA_TAGLINE } from '@/lib/storefront-copy'

export const ROOT_SEO_TITLE = `${LOUISA_NAME} | ${LOUISA_TAGLINE}`
export const ROOT_SEO_DESCRIPTION = LOUISA_DESCRIPTION

type RouteSeo = { title: string; description: string }

export const ROUTE_SEO: Record<string, RouteSeo> = {
  '/products': {
    title: 'Shop Frozen Chicken & Steaks | Louisa',
    description:
      'Shop 19 freezer favourites: frozen chicken portions and packs, individually vacuum-packed steaks, and Family Chicken, Steak Night and Mixed Freezer boxes.',
  },
  '/products?category=frozen-chicken': {
    title: 'Frozen Chicken | Louisa',
    description:
      'Frozen chicken for the family freezer: IQF assorted portions, 5 kg braai, drumstick and wing packs, star packs and breast fillets.',
  },
  '/products?category=vacuum-packed-steaks': {
    title: 'Vacuum-Packed Steaks | Louisa',
    description:
      'Individually vacuum-packed steaks: T-bone, rump, sirloin, tenderised steak family packs and rump tail bulk packs, ready for the braai.',
  },
  '/products?category=combo-boxes': {
    title: 'Combo Boxes | Louisa',
    description:
      'Family Chicken Box, Steak Night Box and Mixed Freezer Box: ready-made freezer and braai boxes with delivery included.',
  },
  '/about': {
    title: 'About Louisa',
    description:
      'Louisa brings frozen chicken pieces and vacuum-packed steaks to homes in Brits and Hartbeespoort, with cold-chain weekday delivery.',
  },
  '/contact': {
    title: 'Contact Louisa',
    description:
      'Questions about an order, delivery day or a combo box? Contact Louisa for help with frozen chicken and steak orders in Brits and Hartbeespoort.',
  },
  '/faq': {
    title: 'FAQ | Louisa',
    description:
      "Answers about delivery days, the 2 days' notice, keeping your order frozen, payment and returns at Louisa.",
  },
  '/shipping': {
    title: 'Delivery Information | Louisa',
    description:
      "Louisa delivers frozen chicken and steaks cold-chain, Monday to Friday, in the Brits and Hartbeespoort area, with 2 days' notice. Delivery is included in the price.",
  },
}

export function productsPageSeoKey(category?: string | null): string {
  const slug = (category ?? '').trim()
  if (!slug) return '/products'
  return `/products?category=${slug}`
}

export function resolveProductsPageSeo(category?: string | null): RouteSeo {
  return ROUTE_SEO[productsPageSeoKey(category)] ?? ROUTE_SEO['/products']!
}

export function metadataFromRouteSeo(seo: RouteSeo): Metadata {
  return {
    title: seo.title,
    description: seo.description,
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
    },
  }
}

export function rootLayoutMetadata(): Metadata {
  return metadataFromRouteSeo({ title: ROOT_SEO_TITLE, description: ROOT_SEO_DESCRIPTION })
}
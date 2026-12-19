/**
 * Louisa storefront copy, contact fallbacks, and category shelf descriptions.
 * Single source for customer-facing defaults when CRM settings are empty.
 */

export const LOUISA_NAME = 'Louisa'

export const LOUISA_TAGLINE = 'Frozen Chicken & Vacuum-Packed Steaks'

export const LOUISA_DESCRIPTION =
  'Frozen chicken portions, vacuum-packed steaks and freezer combo boxes, delivered cold-chain on weekdays in Brits and Hartbeespoort. Delivery included in the price.'

export const LOUISA_CONTACT_EMAIL = 'django.python.pro@gmail.com'
export const LOUISA_CONTACT_PHONE = '0725235515'
export const LOUISA_CONTACT_WHATSAPP = '0725235515'
export const LOUISA_CONTACT_ADDRESS = '6 Paddle Power Rd, Broederstroom, Brits, North West'

export const LOUISA_HOME_HERO_DESCRIPTION =
  'Frozen chicken portions, individually vacuum-packed steaks and ready-made freezer boxes, delivered cold-chain to Brits and Hartbeespoort, Monday to Friday. Delivery is included in the price.'

export const LOUISA_HOME_PRIMARY_CTA = 'Shop frozen chicken & steaks'
export const LOUISA_HOME_SECONDARY_CTA = 'View combo boxes'
export const LOUISA_HOME_SECONDARY_HREF = '/products?category=combo-boxes'

export const LOUISA_HOME_TRUST_STRIP =
  "Cold-chain delivery · Monday to Friday, 2 days' notice · Brits & Hartbeespoort · Delivery included in the price"

export const LOUISA_FOOTER_DESCRIPTION =
  'Frozen chicken pieces and vacuum-packed steaks, delivered cold-chain in Brits and Hartbeespoort. Delivery included in the price.'

export const LOUISA_PRODUCTS_ALL_SUBTITLE =
  'Frozen chicken, vacuum-packed steaks and combo boxes, delivered cold-chain in Brits and Hartbeespoort.'

/** Per-category home shelf blurbs (keyed by category slug). */
export const CATEGORY_SHELF_DESCRIPTIONS: Record<string, string> = {
  'frozen-chicken':
    'IQF assorted portions in 2 kg and 5 kg packs, 5 kg braai, drumstick and wing packs, star packs and breast fillets for easy family meals.',
  'vacuum-packed-steaks':
    'Individually vacuum-packed T-bone, rump and sirloin, tenderised steak family packs and rump tail bulk packs, ready for the pan or the braai.',
  'combo-boxes':
    'Family Chicken Box, Steak Night Box and Mixed Freezer Box: ready-made freezer and braai boxes with delivery included.',
}

export function categoryShelfDescription(slug: string, categoryName: string): string {
  const key = slug.trim().toLowerCase()
  return CATEGORY_SHELF_DESCRIPTIONS[key] ?? `Shop ${categoryName} from Louisa.`
}

export const FOOTER_SHOP_LINKS = [
  { title: 'All Products', href: '/products' },
  { title: 'Frozen Chicken', href: '/products?category=frozen-chicken' },
  { title: 'Vacuum-Packed Steaks', href: '/products?category=vacuum-packed-steaks' },
  { title: 'Combo Boxes', href: '/products?category=combo-boxes' },
  { title: 'About', href: '/about' },
] as const
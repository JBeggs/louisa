import { describe, expect, it } from 'vitest'
import {
  ROOT_SEO_DESCRIPTION,
  ROOT_SEO_TITLE,
  resolveProductsPageSeo,
  productsPageSeoKey,
  ROUTE_SEO,
} from '@/lib/route-seo'
import { buildLouisaFaqs } from '@/lib/louisa-faq'

describe('route-seo', () => {
  it('exposes Louisa root metadata', () => {
    expect(ROOT_SEO_TITLE).toBe('Louisa | Frozen Chicken & Vacuum-Packed Steaks')
    expect(ROOT_SEO_DESCRIPTION).toContain('Brits and Hartbeespoort')
  })

  it('maps product category query keys', () => {
    expect(productsPageSeoKey()).toBe('/products')
    expect(productsPageSeoKey('combo-boxes')).toBe('/products?category=combo-boxes')
    expect(resolveProductsPageSeo('frozen-chicken').title).toBe('Frozen Chicken | Louisa')
  })

  it('defines metadata for all required routes', () => {
    for (const key of [
      '/products',
      '/products?category=frozen-chicken',
      '/products?category=vacuum-packed-steaks',
      '/products?category=combo-boxes',
      '/about',
      '/contact',
      '/faq',
      '/shipping',
    ]) {
      expect(ROUTE_SEO[key]?.title).toBeTruthy()
      expect(ROUTE_SEO[key]?.description).toBeTruthy()
    }
  })
})

describe('louisa-faq', () => {
  it('returns eight Louisa FAQs', () => {
    expect(buildLouisaFaqs()).toHaveLength(8)
  })
})
import { serverEcommerceApi } from '@/lib/api-server'
import { unwrapEcommerceList, unwrapEcommerceProductList } from '@/lib/ecommerce-list'
import type { Product } from '@/lib/types'
import { homeCategoryProductListParams } from '@/lib/home-category-shelves'

export type StorefrontCategory = { id: string; name: string; slug: string }

export function storefrontCategorySlugFromName(name: string): string {
  const s = name
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
  return s || 'category'
}

export async function listStorefrontCategories(): Promise<StorefrontCategory[]> {
  const res = await serverEcommerceApi.categories.list()
  const rows = unwrapEcommerceList<{ id: string; name: string; slug?: string | null }>(res)
  return rows
    .filter((c) => Boolean(c.name?.trim()))
    .map((c) => {
      const raw = c.slug != null ? String(c.slug).trim() : ''
      const slug = raw || storefrontCategorySlugFromName(c.name)
      return { id: String(c.id), name: c.name, slug }
    })
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
}

function hasActiveProduct(raw: unknown): boolean {
  const products = unwrapEcommerceProductList(raw) as Product[]
  return products.some((p) => p && typeof p === 'object' && p.status !== 'archived')
}

/** Categories that have at least one active, non-archived product (hides empty Baking, etc.). */
export async function getCategoriesWithActiveProducts(): Promise<StorefrontCategory[]> {
  try {
    const categories = await listStorefrontCategories()
    const settled = await Promise.allSettled(
      categories.map((c) =>
        serverEcommerceApi.products.list({ ...homeCategoryProductListParams(c.slug), page_size: 1 }),
      ),
    )
    return categories.filter((_, i) => {
      const res = settled[i]
      return res?.status === 'fulfilled' && hasActiveProduct(res.value)
    })
  } catch (error) {
    console.error('Error resolving categories with products:', error)
    return []
  }
}
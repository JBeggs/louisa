import { getCompany } from '@/lib/company'
import { FOOTER_SHOP_LINKS, LOUISA_FOOTER_DESCRIPTION } from '@/lib/storefront-copy'
import FooterClient from './FooterClient'

export async function Footer() {
  const company = await getCompany()
  const brandDescription = company.description?.trim() || LOUISA_FOOTER_DESCRIPTION
  return (
    <FooterClient
      company={company}
      shopLinks={[...FOOTER_SHOP_LINKS]}
      brandDescription={brandDescription}
    />
  )
}

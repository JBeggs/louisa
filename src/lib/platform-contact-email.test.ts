import { describe, expect, it } from 'vitest'
import { resolvePublicContactEmail } from '@/lib/platform-contact-email'
import { LOUISA_CONTACT_EMAIL } from '@/lib/storefront-copy'

describe('resolvePublicContactEmail', () => {
  it('returns Louisa inbox for this storefront', () => {
    expect(resolvePublicContactEmail('', {})).toBe(LOUISA_CONTACT_EMAIL)
    expect(resolvePublicContactEmail('other@example.com', { custom_contact_email_enabled: 'true' })).toBe(
      'other@example.com',
    )
  })
})
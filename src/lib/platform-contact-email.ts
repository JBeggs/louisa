import { LOUISA_CONTACT_EMAIL } from '@/lib/storefront-copy'

export const PLATFORM_CONTACT_EMAIL = 'admin@3pillars.co.za'
export const CUSTOM_CONTACT_EMAIL_SETTING = 'custom_contact_email_enabled'

export function isCustomContactEmailEnabled(map: Record<string, unknown>): boolean {
  return String(map[CUSTOM_CONTACT_EMAIL_SETTING] ?? '').toLowerCase() === 'true'
}

/** Public-facing inbox for Louisa (never the generic platform default on this storefront). */
export function resolvePublicContactEmail(dbEmail: string, map: Record<string, unknown>): string {
  if (isCustomContactEmailEnabled(map)) {
    return dbEmail.trim() || LOUISA_CONTACT_EMAIL
  }
  return LOUISA_CONTACT_EMAIL
}

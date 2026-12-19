import { describe, expect, it } from 'vitest'
import {
  businessCardCanvasSize,
  CARD_BLEED_MM,
  CARD_EXPORT_DPI,
  CARD_HEIGHT_MM,
  CARD_WIDTH_MM,
  defaultLouisaBusinessCardFields,
  mmToPx,
} from '@/lib/business-card'

describe('business-card', () => {
  it('converts mm to px at 300 DPI', () => {
    expect(mmToPx(90, CARD_EXPORT_DPI)).toBe(1063)
    expect(mmToPx(50, CARD_EXPORT_DPI)).toBe(591)
  })

  it('computes print dimensions with and without bleed', () => {
    const noBleed = businessCardCanvasSize(false)
    expect(noBleed.widthPx).toBe(mmToPx(CARD_WIDTH_MM))
    expect(noBleed.heightPx).toBe(mmToPx(CARD_HEIGHT_MM))

    const bleed = businessCardCanvasSize(true)
    expect(bleed.widthPx).toBe(mmToPx(CARD_WIDTH_MM + CARD_BLEED_MM * 2))
    expect(bleed.heightPx).toBe(mmToPx(CARD_HEIGHT_MM + CARD_BLEED_MM * 2))
    expect(bleed.widthPx).toBe(1134)
    expect(bleed.heightPx).toBe(661)
  })

  it('seeds Louisa defaults', () => {
    const fields = defaultLouisaBusinessCardFields({
      qrDataUrl: 'data:image/png;base64,abc',
      websiteUrl: 'https://louisa.test',
    })
    expect(fields.storeName).toBe('Louisa')
    expect(fields.email).toBe('django.python.pro@gmail.com')
    expect(fields.qrDataUrl).toContain('base64')
  })
})
import { describe, expect, it } from 'vitest'
import {
  generateQrPngDataUrl,
  generateQrSvgString,
  louisaHomepageUrl,
  productPublicUrl,
  QR_PNG_PIXEL_SIZE,
  sanitizeQrFilenamePart,
} from '@/lib/qr-codes'

describe('qr-codes', () => {
  it('generates non-empty PNG and SVG for a URL', async () => {
    const url = 'https://example.com/products/test-chicken'
    const png = await generateQrPngDataUrl(url, { width: 256 })
    expect(png.startsWith('data:image/png;base64,')).toBe(true)
    expect(png.length).toBeGreaterThan(100)

    const svg = await generateQrSvgString(url)
    expect(svg.includes('<svg')).toBe(true)
    expect(svg.length).toBeGreaterThan(50)
  })

  it('uses default high-res PNG size constant', () => {
    expect(QR_PNG_PIXEL_SIZE).toBe(1024)
  })

  it('builds product and homepage URLs', () => {
    expect(louisaHomepageUrl('https://shop.example/')).toBe('https://shop.example')
    expect(productPublicUrl('https://shop.example', 'iqf-breast')).toBe(
      'https://shop.example/products/iqf-breast',
    )
  })

  it('rejects empty QR text', async () => {
    await expect(generateQrPngDataUrl('')).rejects.toThrow(/required/i)
  })

  it('sanitizes download filenames', () => {
    expect(sanitizeQrFilenamePart('Family Box #1')).toBe('family-box-1')
  })
})
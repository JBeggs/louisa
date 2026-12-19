import QRCode from 'qrcode'

export const QR_PNG_PIXEL_SIZE = 1024

export type QrGenerateOptions = {
  width?: number
  margin?: number
}

/**
 * Generate a high-resolution QR code as a PNG data URL (browser or Node).
 */
export async function generateQrPngDataUrl(
  text: string,
  options: QrGenerateOptions = {},
): Promise<string> {
  const trimmed = text.trim()
  if (!trimmed) {
    throw new Error('QR code text is required')
  }
  const width = options.width ?? QR_PNG_PIXEL_SIZE
  const margin = options.margin ?? 2
  return QRCode.toDataURL(trimmed, {
    width,
    margin,
    errorCorrectionLevel: 'M',
    type: 'image/png',
  })
}

/**
 * Generate QR code as SVG markup string.
 */
export async function generateQrSvgString(
  text: string,
  options: Pick<QrGenerateOptions, 'margin'> = {},
): Promise<string> {
  const trimmed = text.trim()
  if (!trimmed) {
    throw new Error('QR code text is required')
  }
  const margin = options.margin ?? 2
  return QRCode.toString(trimmed, {
    type: 'svg',
    margin,
    errorCorrectionLevel: 'M',
  })
}

export function productPublicUrl(siteOrigin: string, slug: string): string {
  const base = siteOrigin.replace(/\/$/, '')
  const path = `/products/${encodeURIComponent(slug.trim())}`
  return `${base}${path}`
}

export function louisaHomepageUrl(siteOrigin: string): string {
  return siteOrigin.replace(/\/$/, '') || siteOrigin
}

export function sanitizeQrFilenamePart(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}
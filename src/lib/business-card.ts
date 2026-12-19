/** South African standard business card — millimetres */
export const CARD_WIDTH_MM = 90
export const CARD_HEIGHT_MM = 50
export const CARD_BLEED_MM = 3
export const CARD_EXPORT_DPI = 300

export type BusinessCardLayoutId = 'classic-light' | 'deep-slate' | 'split-accent'

export type BusinessCardFields = {
  personName?: string
  personRole?: string
  storeName: string
  tagline: string
  phone: string
  email: string
  address: string
  websiteUrl: string
  logoDataUrl?: string | null
  qrDataUrl: string
  accentColor?: string
}

export type BusinessCardRenderOptions = {
  layout: BusinessCardLayoutId
  includeBleed: boolean
  showGuides?: boolean
}

export function mmToPx(mm: number, dpi = CARD_EXPORT_DPI): number {
  return Math.round((mm * dpi) / 25.4)
}

export function businessCardCanvasSize(includeBleed: boolean): { widthPx: number; heightPx: number; widthMm: number; heightMm: number } {
  const widthMm = includeBleed ? CARD_WIDTH_MM + CARD_BLEED_MM * 2 : CARD_WIDTH_MM
  const heightMm = includeBleed ? CARD_HEIGHT_MM + CARD_BLEED_MM * 2 : CARD_HEIGHT_MM
  return {
    widthMm,
    heightMm,
    widthPx: mmToPx(widthMm),
    heightPx: mmToPx(heightMm),
  }
}

export function defaultLouisaBusinessCardFields(
  overrides: Partial<BusinessCardFields> & { qrDataUrl: string },
): BusinessCardFields {
  return {
    storeName: 'Louisa',
    tagline: 'Frozen Chicken & Vacuum-Packed Steaks',
    phone: '0725235515',
    email: 'django.python.pro@gmail.com',
    address: '6 Paddle Power Rd, Broederstroom, Brits, North West',
    websiteUrl: overrides.websiteUrl ?? '',
    personName: '',
    personRole: '',
    logoDataUrl: null,
    accentColor: '#1e4d47',
    ...overrides,
  }
}

function layoutColors(layout: BusinessCardLayoutId, accent?: string) {
  const accentCol = accent?.trim() || '#1e4d47'
  switch (layout) {
    case 'deep-slate':
      return {
        bg: '#17211f',
        text: '#fbf5ea',
        muted: '#c8d4d0',
        accent: accentCol,
      }
    case 'split-accent':
      return {
        bg: '#fbf5ea',
        text: '#17211f',
        muted: '#4a5c57',
        accent: accentCol,
      }
    default:
      return {
        bg: '#ffffff',
        text: '#17211f',
        muted: '#4a5c57',
        accent: accentCol,
      }
  }
}

async function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = dataUrl
  })
}

/**
 * Render a business card to a canvas (browser only).
 */
export async function renderBusinessCardToCanvas(
  fields: BusinessCardFields,
  options: BusinessCardRenderOptions,
): Promise<HTMLCanvasElement> {
  if (typeof document === 'undefined') {
    throw new Error('Business card rendering requires a browser canvas')
  }
  const { widthPx, heightPx, widthMm } = businessCardCanvasSize(options.includeBleed)
  const canvas = document.createElement('canvas')
  canvas.width = widthPx
  canvas.height = heightPx
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not get canvas context')

  const colors = layoutColors(options.layout, fields.accentColor)
  const bleedPx = options.includeBleed ? mmToPx(CARD_BLEED_MM) : 0
  const cardW = mmToPx(CARD_WIDTH_MM)
  const cardH = mmToPx(CARD_HEIGHT_MM)

  ctx.fillStyle = colors.bg
  ctx.fillRect(0, 0, widthPx, heightPx)

  if (options.layout === 'split-accent') {
    ctx.fillStyle = colors.accent
    ctx.fillRect(bleedPx, bleedPx, mmToPx(28), cardH)
  }

  const safeX = bleedPx + mmToPx(4)
  const safeY = bleedPx + mmToPx(4)
  const contentW = cardW - mmToPx(8)
  const qrSize = mmToPx(22)
  const qrX = bleedPx + cardW - mmToPx(4) - qrSize
  const qrY = bleedPx + (cardH - qrSize) / 2

  const textColor = options.layout === 'split-accent' ? '#fbf5ea' : colors.text
  const bodyColor = colors.text
  const mutedColor = colors.muted

  let textX = safeX
  if (options.layout === 'split-accent') {
    textX = bleedPx + mmToPx(30)
  }

  const maxTextW = qrX - textX - mmToPx(3)

  ctx.fillStyle = textColor
  ctx.font = `bold ${mmToPx(5)}px system-ui, sans-serif`
  ctx.fillText(fields.storeName, textX, safeY + mmToPx(5), maxTextW)

  ctx.fillStyle = options.layout === 'split-accent' ? '#e8f0ed' : mutedColor
  ctx.font = `${mmToPx(2.8)}px system-ui, sans-serif`
  const tagLines = wrapText(ctx, fields.tagline, maxTextW)
  let y = safeY + mmToPx(8)
  for (const line of tagLines.slice(0, 2)) {
    ctx.fillText(line, textX, y, maxTextW)
    y += mmToPx(3.5)
  }

  if (fields.personName?.trim()) {
    y += mmToPx(1)
    ctx.fillStyle = bodyColor
    ctx.font = `600 ${mmToPx(3)}px system-ui, sans-serif`
    ctx.fillText(fields.personName.trim(), textX, y, maxTextW)
    y += mmToPx(3.5)
    if (fields.personRole?.trim()) {
      ctx.fillStyle = mutedColor
      ctx.font = `${mmToPx(2.5)}px system-ui, sans-serif`
      ctx.fillText(fields.personRole.trim(), textX, y, maxTextW)
      y += mmToPx(3.5)
    }
  } else {
    y += mmToPx(2)
  }

  ctx.fillStyle = bodyColor
  ctx.font = `${mmToPx(2.6)}px system-ui, sans-serif`
  const lines = [
    fields.phone.trim(),
    fields.email.trim(),
    ...fields.address.split(',').map((s) => s.trim()).filter(Boolean),
    fields.websiteUrl.replace(/^https?:\/\//, ''),
  ].filter(Boolean)
  for (const line of lines) {
    ctx.fillText(line, textX, y, maxTextW)
    y += mmToPx(3.2)
  }

  const qrImg = await loadImage(fields.qrDataUrl)
  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize)

  if (fields.logoDataUrl) {
    try {
      const logo = await loadImage(fields.logoDataUrl)
      const logoSize = mmToPx(10)
      ctx.drawImage(logo, safeX, bleedPx + cardH - mmToPx(4) - logoSize, logoSize, logoSize)
    } catch {
      /* omit broken logo */
    }
  }

  if (options.includeBleed && options.showGuides) {
    ctx.strokeStyle = '#999'
    ctx.lineWidth = 1
    ctx.strokeRect(bleedPx + 0.5, bleedPx + 0.5, cardW - 1, cardH - 1)
    ctx.setLineDash([4, 4])
    ctx.strokeRect(safeX + 0.5, safeY + 0.5, contentW - mmToPx(8) - 1, cardH - mmToPx(8) - 1)
    ctx.setLineDash([])
  }

  if (options.includeBleed) {
    drawCropMarks(ctx, bleedPx, cardW, cardH, widthPx, heightPx)
  }

  void widthMm
  return canvas
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = next
    }
  }
  if (current) lines.push(current)
  return lines
}

function drawCropMarks(
  ctx: CanvasRenderingContext2D,
  bleedPx: number,
  cardW: number,
  cardH: number,
  widthPx: number,
  heightPx: number,
) {
  const markLen = mmToPx(2)
  ctx.strokeStyle = '#333'
  ctx.lineWidth = 1
  const left = bleedPx
  const top = bleedPx
  const right = bleedPx + cardW
  const bottom = bleedPx + cardH
  const pairs: Array<[number, number, number, number]> = [
    [left, top - markLen, left, top],
    [left - markLen, top, left, top],
    [right, top - markLen, right, top],
    [right + markLen, top, right, top],
    [left, bottom, left, bottom + markLen],
    [left - markLen, bottom, left, bottom],
    [right, bottom, right, bottom + markLen],
    [right + markLen, bottom, right, bottom],
  ]
  for (const [x1, y1, x2, y2] of pairs) {
  if (x1 >= 0 && x2 >= 0 && y1 >= 0 && y2 >= 0 && x1 <= widthPx && x2 <= widthPx && y1 <= heightPx && y2 <= heightPx) {
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
  }
}

export async function exportBusinessCardPng(
  fields: BusinessCardFields,
  options: BusinessCardRenderOptions,
): Promise<Blob> {
  const canvas = await renderBusinessCardToCanvas(fields, { ...options, showGuides: options.includeBleed })
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('PNG export failed'))
    }, 'image/png')
  })
}

export async function exportBusinessCardPdf(
  fields: BusinessCardFields,
  options: BusinessCardRenderOptions,
): Promise<Blob> {
  const { jsPDF } = await import('jspdf')
  const { widthMm, heightMm } = businessCardCanvasSize(options.includeBleed)
  const canvas = await renderBusinessCardToCanvas(fields, { ...options, showGuides: options.includeBleed })
  const dataUrl = canvas.toDataURL('image/png')
  const doc = new jsPDF({
    orientation: widthMm > heightMm ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [widthMm, heightMm],
  })
  doc.addImage(dataUrl, 'PNG', 0, 0, widthMm, heightMm)
  return doc.output('blob')
}
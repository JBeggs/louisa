'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Download, Loader2, QrCode, Search } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { ecommerceApi } from '@/lib/api'
import type { Product } from '@/lib/types'
import {
  generateQrPngDataUrl,
  generateQrSvgString,
  louisaHomepageUrl,
  productPublicUrl,
  sanitizeQrFilenamePart,
} from '@/lib/qr-codes'
import { downloadBlob, downloadDataUrl, downloadTextFile } from '@/lib/download-blob'
import {
  type BusinessCardFields,
  type BusinessCardLayoutId,
  businessCardCanvasSize,
  defaultLouisaBusinessCardFields,
  exportBusinessCardPdf,
  exportBusinessCardPng,
} from '@/lib/business-card'
import { useCompany } from '@/contexts/CompanyContext'

const LAYOUT_OPTIONS: { id: BusinessCardLayoutId; label: string }[] = [
  { id: 'classic-light', label: 'Classic Light' },
  { id: 'deep-slate', label: 'Deep Slate' },
  { id: 'split-accent', label: 'Split Accent' },
]

function resolveSiteOrigin(): string {
  const fromEnv = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/$/, '')
  if (fromEnv) return fromEnv
  if (typeof window !== 'undefined') return window.location.origin.replace(/\/$/, '')
  return ''
}

export default function QrCardsClient() {
  const { profile, loading: authLoading } = useAuth()
  const company = useCompany()
  const isAuthorized = profile?.role === 'admin' || profile?.role === 'business_owner'

  const [products, setProducts] = useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [productSearch, setProductSearch] = useState('')
  const [homeUrl, setHomeUrl] = useState('')
  const [homePng, setHomePng] = useState<string | null>(null)
  const [homeSvg, setHomeSvg] = useState<string | null>(null)
  const [homeError, setHomeError] = useState<string | null>(null)

  const [cardLayout, setCardLayout] = useState<BusinessCardLayoutId>('classic-light')
  const [cardBleed, setCardBleed] = useState(true)
  const [cardFields, setCardFields] = useState<BusinessCardFields | null>(null)
  const [cardPreviewUrl, setCardPreviewUrl] = useState<string | null>(null)
  const [cardBusy, setCardBusy] = useState(false)

  const siteOrigin = useMemo(() => resolveSiteOrigin(), [])

  useEffect(() => {
    const origin = siteOrigin || resolveSiteOrigin()
    if (origin) setHomeUrl(louisaHomepageUrl(origin))
  }, [siteOrigin])

  const loadHomeQr = useCallback(async (url: string) => {
    const trimmed = url.trim()
    if (!trimmed) {
      setHomeError('Homepage URL is required')
      return
    }
    setHomeError(null)
    try {
      const [png, svg] = await Promise.all([
        generateQrPngDataUrl(trimmed),
        generateQrSvgString(trimmed),
      ])
      setHomePng(png)
      setHomeSvg(svg)
      setCardFields((prev) =>
        prev
          ? { ...prev, qrDataUrl: png, websiteUrl: trimmed }
          : defaultLouisaBusinessCardFields({ qrDataUrl: png, websiteUrl: trimmed }),
      )
    } catch (e) {
      setHomeError(e instanceof Error ? e.message : 'QR generation failed')
      setHomePng(null)
      setHomeSvg(null)
    }
  }, [])

  useEffect(() => {
    if (homeUrl) void loadHomeQr(homeUrl)
  }, [homeUrl, loadHomeQr])

  useEffect(() => {
    if (!isAuthorized) return
    let cancelled = false
    ;(async () => {
      setLoadingProducts(true)
      try {
        const res: unknown = await ecommerceApi.products.listForAdmin({
          status: 'active',
          limit: 9999,
        })
        const rows =
          (res as { data?: Product[] })?.data ||
          (Array.isArray(res) ? res : (res as { results?: Product[] })?.results || [])
        if (!cancelled) {
          setProducts(rows.filter((p) => p.status !== 'archived'))
        }
      } catch {
        if (!cancelled) setProducts([])
      } finally {
        if (!cancelled) setLoadingProducts(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isAuthorized])

  useEffect(() => {
    if (!cardFields?.qrDataUrl || typeof document === 'undefined') return
    let cancelled = false
    ;(async () => {
      try {
        const { renderBusinessCardToCanvas } = await import('@/lib/business-card')
        const scale = 0.35
        const canvas = await renderBusinessCardToCanvas(cardFields, {
          layout: cardLayout,
          includeBleed: cardBleed,
          showGuides: cardBleed,
        })
        if (cancelled) return
        setCardPreviewUrl(canvas.toDataURL('image/png'))
        const preview = document.getElementById('bc-preview-canvas') as HTMLCanvasElement | null
        if (preview) {
          const ctx = preview.getContext('2d')
          if (ctx) {
            preview.width = Math.round(canvas.width * scale)
            preview.height = Math.round(canvas.height * scale)
            ctx.drawImage(canvas, 0, 0, preview.width, preview.height)
          }
        }
      } catch {
        if (!cancelled) setCardPreviewUrl(null)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [cardFields, cardLayout, cardBleed])

  useEffect(() => {
    if (homePng && !cardFields) {
      setCardFields(
        defaultLouisaBusinessCardFields({
          qrDataUrl: homePng,
          websiteUrl: homeUrl,
          storeName: company.name || 'Louisa',
          tagline: company.tagline || 'Frozen Chicken & Vacuum-Packed Steaks',
          phone: company.contact.phone || '0725235515',
          email: company.contact.email || 'django.python.pro@gmail.com',
          address: company.contact.address || '6 Paddle Power Rd, Broederstroom, Brits, North West',
          logoDataUrl: company.logoUrl,
        }),
      )
    }
  }, [homePng, homeUrl, cardFields, company])

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.slug?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q),
    )
  }, [products, productSearch])

  const previewMm = businessCardCanvasSize(cardBleed)

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-vintage-background">
        <Loader2 className="w-10 h-10 animate-spin text-vintage-primary" />
      </div>
    )
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <p className="text-text-muted mb-4">Sign in as an admin to manage QR codes and business cards.</p>
        <Link href="/login" className="btn btn-primary">
          Sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-vintage-background pb-20">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="container-wide py-4 flex flex-wrap items-center gap-4 justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin/inventory" className="p-2 hover:bg-gray-100 rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <QrCode className="w-6 h-6 text-vintage-primary" />
            <h1 className="text-xl font-bold text-text">QR &amp; Business Cards</h1>
          </div>
          <nav className="flex flex-wrap gap-2 text-sm">
            <Link href="/admin/inventory" className="btn btn-secondary btn-sm">
              Inventory
            </Link>
            <Link href="/admin/branding" className="btn btn-secondary btn-sm">
              Branding
            </Link>
          </nav>
        </div>
      </header>

      <div className="container-wide py-10 space-y-12">
        <section className="card p-6 space-y-4">
          <h2 className="text-lg font-bold text-text">Storefront homepage QR</h2>
          <label className="block text-sm text-text-muted">
            Canonical URL
            <input
              type="url"
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2"
              value={homeUrl}
              onChange={(e) => setHomeUrl(e.target.value)}
              onBlur={() => void loadHomeQr(homeUrl)}
            />
          </label>
          {homeError && <p className="text-sm text-red-600">{homeError}</p>}
          <div className="flex flex-wrap gap-6 items-start">
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 min-w-[12rem] min-h-[12rem] flex items-center justify-center">
              {homePng ? (
                <img src={homePng} alt="Homepage QR preview" className="w-40 h-40" />
              ) : (
                <Loader2 className="w-8 h-8 animate-spin text-text-muted" />
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={!homePng}
                onClick={() => homePng && downloadDataUrl(homePng, 'louisa-homepage-qr.png')}
              >
                <Download className="w-4 h-4 mr-1" /> Download PNG
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={!homeSvg}
                onClick={() => homeSvg && downloadTextFile(homeSvg, 'louisa-homepage-qr.svg', 'image/svg+xml')}
              >
                <Download className="w-4 h-4 mr-1" /> Download SVG
              </button>
            </div>
          </div>
        </section>

        <section className="card p-6 space-y-4">
          <h2 className="text-lg font-bold text-text">Product QR codes</h2>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="search"
              placeholder="Search products…"
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
            />
          </div>
          {loadingProducts ? (
            <Loader2 className="w-8 h-8 animate-spin text-vintage-primary" />
          ) : (
            <ul className="divide-y divide-gray-100 max-h-[28rem] overflow-y-auto">
              {filteredProducts.map((product) => (
                <ProductQrRow key={product.id} product={product} siteOrigin={siteOrigin || resolveSiteOrigin()} />
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6 space-y-6">
          <h2 className="text-lg font-bold text-text">Business card builder</h2>
          <p className="text-sm text-text-muted">
            South African standard 90 × 50 mm
            {cardBleed ? ' with 3 mm bleed (96 × 56 mm export at 300 DPI)' : ' (no bleed)'}.
          </p>
          {cardFields && (
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-3 text-sm">
                {(
                  [
                    ['personName', 'Name (optional)'],
                    ['personRole', 'Role (optional)'],
                    ['storeName', 'Store name'],
                    ['tagline', 'Tagline'],
                    ['phone', 'Phone / WhatsApp'],
                    ['email', 'Email'],
                    ['address', 'Address'],
                    ['websiteUrl', 'Website URL'],
                    ['accentColor', 'Accent colour'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="block text-text-muted">
                    {label}
                    <input
                      className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-text"
                      value={(cardFields[key] as string) || ''}
                      onChange={(e) => setCardFields({ ...cardFields, [key]: e.target.value })}
                    />
                  </label>
                ))}
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={cardBleed} onChange={(e) => setCardBleed(e.target.checked)} />
                  Include 3 mm print bleed &amp; crop marks
                </label>
                <div className="flex flex-wrap gap-2">
                  {LAYOUT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCardLayout(opt.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                        cardLayout === opt.id
                          ? 'bg-vintage-primary text-white border-vintage-primary'
                          : 'border-gray-200 text-text-muted'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-gray-100 rounded-xl p-4 flex justify-center items-center min-h-[12rem]">
                  <canvas id="bc-preview-canvas" className="max-w-full shadow-md bg-white" aria-label="Business card preview" />
                </div>
                <p className="text-xs text-text-muted text-center">
                  Preview scale ~35% · export {previewMm.widthPx}×{previewMm.heightPx}px ({previewMm.widthMm}×
                  {previewMm.heightMm} mm)
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={cardBusy}
                    onClick={async () => {
                      if (!cardFields) return
                      setCardBusy(true)
                      try {
                        const blob = await exportBusinessCardPng(cardFields, {
                          layout: cardLayout,
                          includeBleed: cardBleed,
                        })
                        downloadBlob(blob, 'louisa-business-card.png')
                      } finally {
                        setCardBusy(false)
                      }
                    }}
                  >
                    Download Print-Ready PNG
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={cardBusy}
                    onClick={async () => {
                      if (!cardFields) return
                      setCardBusy(true)
                      try {
                        const blob = await exportBusinessCardPdf(cardFields, {
                          layout: cardLayout,
                          includeBleed: cardBleed,
                        })
                        downloadBlob(blob, 'louisa-business-card.pdf')
                      } finally {
                        setCardBusy(false)
                      }
                    }}
                  >
                    Download Print-Ready PDF
                  </button>
                </div>
                {cardPreviewUrl && (
                  <p className="text-xs text-text-muted">Live preview updates as you edit fields.</p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function ProductQrRow({ product, siteOrigin }: { product: Product; siteOrigin: string }) {
  const [png, setPng] = useState<string | null>(null)
  const [svg, setSvg] = useState<string | null>(null)
  const url = productPublicUrl(siteOrigin, product.slug)
  const fileBase = sanitizeQrFilenamePart(product.slug || product.name)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [p, s] = await Promise.all([generateQrPngDataUrl(url), generateQrSvgString(url)])
        if (!cancelled) {
          setPng(p)
          setSvg(s)
        }
      } catch {
        if (!cancelled) {
          setPng(null)
          setSvg(null)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [url])

  return (
    <li className="py-4 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-text truncate">{product.name}</p>
        <p className="text-xs text-text-muted break-all">{url}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-16 h-16 bg-gray-50 border rounded-lg flex items-center justify-center">
          {png ? (
            <img src={png} alt="" className="w-14 h-14" />
          ) : (
            <Loader2 className="w-5 h-5 animate-spin text-text-muted" />
          )}
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!png}
          onClick={() => png && downloadDataUrl(png, `louisa-${fileBase}-qr.png`)}
        >
          PNG
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!svg}
          onClick={() => svg && downloadTextFile(svg, `louisa-${fileBase}-qr.svg`, 'image/svg+xml')}
        >
          SVG
        </button>
      </div>
    </li>
  )
}
'use client'

import { Fragment, useCallback, useEffect, useState } from 'react'
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react'
import { Copy, Download, QrCode, X } from 'lucide-react'
import { generateQrPngDataUrl, generateQrSvgString, sanitizeQrFilenamePart } from '@/lib/qr-codes'
import { downloadDataUrl, downloadTextFile } from '@/lib/download-blob'
import { useToast } from '@/contexts/ToastContext'

type ProductQrShareModalProps = {
  open: boolean
  onClose: () => void
  productName: string
  productSlug: string
  publicUrl: string
}

export default function ProductQrShareModal({
  open,
  onClose,
  productName,
  productSlug,
  publicUrl,
}: ProductQrShareModalProps) {
  const { showSuccess, showError } = useToast()
  const [pngUrl, setPngUrl] = useState<string | null>(null)
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const baseName = sanitizeQrFilenamePart(productSlug || productName) || 'product'

  const loadQr = useCallback(async () => {
    if (!publicUrl.trim()) {
      setError('Product URL is not available')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const [png, svg] = await Promise.all([
        generateQrPngDataUrl(publicUrl),
        generateQrSvgString(publicUrl),
      ])
      setPngUrl(png)
      setSvgMarkup(svg)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not generate QR code'
      setError(msg)
      setPngUrl(null)
      setSvgMarkup(null)
    } finally {
      setLoading(false)
    }
  }, [publicUrl])

  useEffect(() => {
    if (open) void loadQr()
  }, [open, loadQr])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl)
      showSuccess('Link copied')
    } catch {
      showError('Could not copy link')
    }
  }

  return (
    <Transition show={open} as={Fragment}>
      <Dialog onClose={onClose} className="relative z-50">
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40" aria-hidden />
        </TransitionChild>
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <DialogPanel className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-gray-100 p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-vintage-primary" aria-hidden />
                  <DialogTitle className="font-semibold text-text">Share product</DialogTitle>
                </div>
                <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100" aria-label="Close">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-text-muted mb-1 line-clamp-2">{productName}</p>
              <p className="text-xs text-text-muted break-all mb-4">{publicUrl}</p>
              <div className="flex justify-center mb-4 min-h-[200px] items-center bg-gray-50 rounded-xl border border-gray-100 p-4">
                {loading && <p className="text-sm text-text-muted">Generating QR…</p>}
                {error && <p className="text-sm text-red-600">{error}</p>}
                {!loading && !error && pngUrl && (
                  <img src={pngUrl} alt={`QR code for ${productName}`} className="w-48 h-48" />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-secondary flex-1 min-w-[7rem] text-sm"
                  disabled={!pngUrl}
                  onClick={() => pngUrl && downloadDataUrl(pngUrl, `louisa-${baseName}-qr.png`)}
                >
                  <Download className="w-4 h-4 mr-1" />
                  PNG
                </button>
                <button
                  type="button"
                  className="btn btn-secondary flex-1 min-w-[7rem] text-sm"
                  disabled={!svgMarkup}
                  onClick={() => svgMarkup && downloadTextFile(svgMarkup, `louisa-${baseName}-qr.svg`, 'image/svg+xml')}
                >
                  <Download className="w-4 h-4 mr-1" />
                  SVG
                </button>
                <button type="button" className="btn btn-primary flex-1 min-w-[7rem] text-sm" onClick={() => void copyLink()}>
                  <Copy className="w-4 h-4 mr-1" />
                  Copy link
                </button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  )
}
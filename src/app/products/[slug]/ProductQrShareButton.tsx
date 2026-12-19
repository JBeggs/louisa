'use client'

import { useEffect, useState } from 'react'
import { QrCode } from 'lucide-react'
import ProductQrShareModal from '@/components/qr/ProductQrShareModal'
import { productPublicUrl } from '@/lib/qr-codes'

type ProductQrShareButtonProps = {
  productName: string
  productSlug: string
  publicUrl: string
}

export default function ProductQrShareButton({ productName, productSlug, publicUrl }: ProductQrShareButtonProps) {
  const [open, setOpen] = useState(false)
  const [resolvedUrl, setResolvedUrl] = useState(publicUrl)

  useEffect(() => {
    if (publicUrl.trim()) {
      setResolvedUrl(publicUrl)
      return
    }
    if (typeof window !== 'undefined') {
      setResolvedUrl(productPublicUrl(window.location.origin, productSlug))
    }
  }, [publicUrl, productSlug])

  if (!productSlug.trim()) return null

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-gray-200 text-text hover:bg-gray-50 transition-colors text-sm font-medium"
      >
        <QrCode className="w-4 h-4" aria-hidden />
        QR / Share
      </button>
      <ProductQrShareModal
        open={open}
        onClose={() => setOpen(false)}
        productName={productName}
        productSlug={productSlug}
        publicUrl={resolvedUrl}
      />
    </>
  )
}
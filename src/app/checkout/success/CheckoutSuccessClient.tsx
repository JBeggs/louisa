'use client'

import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Phone, FileText, ShoppingBag, AlertCircle, Loader2 } from 'lucide-react'
import { formatMoney } from '@/lib/money'
import { useCart } from '@/contexts/CartContext'
import { ecommerceApi, getApiErrorMessage } from '@/lib/api'
import type { Order } from '@/lib/types'

export interface CheckoutSuccessClientProps {
  highValueThreshold: number | null
  currency: string
  locale: string
}

function StatusBadge({ status }: { status: string }) {
  const key = status?.toLowerCase?.() || ''
  const styles: Record<string, string> = {
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    shipped: 'bg-blue-100 text-blue-700',
    processing: 'bg-indigo-100 text-indigo-700',
    paid: 'bg-vintage-primary/10 text-vintage-primary',
    pending: 'bg-gray-100 text-gray-700',
  }
  const label = status.replace(/_/g, ' ')
  return (
    <span
      className={`inline-flex px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wide ${styles[key] || 'bg-gray-100 text-gray-700'}`}
    >
      {label}
    </span>
  )
}

export function CheckoutSuccessClient({
  highValueThreshold,
  currency,
  locale,
}: CheckoutSuccessClientProps) {
  const searchParams = useSearchParams()
  const orderIdFromQuery = searchParams.get('orderId')
  const isHighValue = searchParams.get('highValue') === 'true'
  const { clearCart } = useCart()
  const syncStartedRef = useRef(false)

  const [order, setOrder] = useState<Order | null>(null)
  const [syncing, setSyncing] = useState(Boolean(orderIdFromQuery))
  const [syncError, setSyncError] = useState<string | null>(null)

  const thresholdText =
    highValueThreshold != null && highValueThreshold > 0
      ? formatMoney(highValueThreshold, currency, locale)
      : null

  const displayOrderNumber = order?.order_number || orderIdFromQuery || '---'

  useEffect(() => {
    if (!orderIdFromQuery) return
    if (syncStartedRef.current) return
    syncStartedRef.current = true

    const syncOrderAndClearCart = async () => {
      setSyncing(true)
      setSyncError(null)
      try {
        const response = await ecommerceApi.orders.getByNumber(orderIdFromQuery, { syncPayment: true })
        const data = (response as { data?: Order })?.data ?? (response as Order)
        setOrder(data)
        await clearCart()
      } catch (err) {
        console.error('Checkout success payment sync failed:', err)
        setSyncError(
          getApiErrorMessage(
            err,
            'We could not confirm your payment. Please contact support and quote your order number.',
          ),
        )
      } finally {
        setSyncing(false)
      }
    }

    void syncOrderAndClearCart()
  }, [orderIdFromQuery, clearCart])

  return (
    <div className="min-h-screen bg-vintage-background py-20">
      <div className="container-narrow">
        <div className="card p-8 md:p-12 text-center space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            {syncing ? (
              <Loader2 className="w-12 h-12 text-vintage-primary animate-spin" aria-hidden />
            ) : syncError ? (
              <AlertCircle className="w-12 h-12 text-amber-600" aria-hidden />
            ) : (
              <CheckCircle className="w-12 h-12 text-green-600" />
            )}
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold font-playfair text-text">Order Successfully Placed!</h1>
            <div className="space-y-3 text-text-muted">
              <p>
                Order Number:{' '}
                <span className="font-mono font-bold text-text break-all">{displayOrderNumber}</span>
              </p>
              {order && !syncError && (
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                  <StatusBadge status={order.status} />
                  <StatusBadge status={order.payment_status} />
                </div>
              )}
            </div>
          </div>

          {syncing && orderIdFromQuery && (
            <p className="text-sm text-text-muted">Confirming your payment with our store…</p>
          )}

          {syncError && (
            <div
              className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-left text-sm text-amber-900"
              role="alert"
            >
              {syncError}
            </div>
          )}

          {!syncing && !syncError && isHighValue ? (
            <div className="bg-vintage-primary/5 border border-vintage-primary/10 rounded-2xl p-6 md:p-8 space-y-6 text-left">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                  <Phone className="w-5 h-5 text-vintage-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-text">What happens next?</h3>
                  <p className="text-sm text-text-light leading-relaxed">
                    {thresholdText ? (
                      <>
                        Since your order is over {thresholdText}, we follow a personalized process. A representative
                        will contact you shortly via email or phone to finalize the paperwork and payment details.
                      </>
                    ) : (
                      <>
                        This order may require additional verification. A representative will contact you shortly via
                        email or phone to finalize next steps.
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                  <FileText className="w-5 h-5 text-vintage-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-text">No payment required yet</h3>
                  <p className="text-sm text-text-light leading-relaxed">
                    Your items have been reserved. No money will be deposited until the necessary paperwork is
                    completed and you&apos;ve spoken with our team.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            !syncing &&
            !syncError && (
              <p className="text-text-light max-w-md mx-auto">
                Thank you for your purchase! We&apos;ve received your order and are getting it ready for shipment.
                You&apos;ll receive a confirmation email shortly.
              </p>
            )
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/products" className="btn btn-primary px-8 py-3 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              Continue Shopping
            </Link>
            <Link href="/" className="btn btn-secondary px-8 py-3">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
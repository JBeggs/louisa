'use client'

import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  CheckCircle,
  Phone,
  FileText,
  ShoppingBag,
  AlertCircle,
  Loader2,
  Clock,
  XCircle,
} from 'lucide-react'
import { formatMoney } from '@/lib/money'
import { useCart } from '@/contexts/CartContext'
import { ecommerceApi, type ApiError } from '@/lib/api'
import type { Order } from '@/lib/types'

export interface CheckoutSuccessClientProps {
  highValueThreshold: number | null
  currency: string
  locale: string
}

type SuccessView =
  | 'loading'
  | 'missing_order_id'
  | 'sync_error'
  | 'paid'
  | 'pending_payment'
  | 'payment_failed'

function StatusBadge({ status }: { status: string }) {
  const key = status?.toLowerCase?.() || ''
  const styles: Record<string, string> = {
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    shipped: 'bg-blue-100 text-blue-700',
    processing: 'bg-indigo-100 text-indigo-700',
    paid: 'bg-vintage-primary/10 text-vintage-primary',
    completed: 'bg-vintage-primary/10 text-vintage-primary',
    pending: 'bg-gray-100 text-gray-700',
    failed: 'bg-red-100 text-red-700',
    refunded: 'bg-red-100 text-red-700',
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

const FAILED_OR_CANCELLED_STATUSES = new Set(['failed', 'refunded', 'cancelled'])

export function isPaymentFailedOrCancelled(order: Order): boolean {
  const paymentStatus = String(order.payment_status || '').toLowerCase()
  const orderStatus = String(order.status || '').toLowerCase()
  return (
    FAILED_OR_CANCELLED_STATUSES.has(paymentStatus) || FAILED_OR_CANCELLED_STATUSES.has(orderStatus)
  )
}

export function isPaymentConfirmed(order: Order): boolean {
  if (isPaymentFailedOrCancelled(order)) return false
  const paymentStatus = String(order.payment_status || '').toLowerCase()
  const orderStatus = String(order.status || '').toLowerCase()
  return paymentStatus === 'completed' || paymentStatus === 'paid' || orderStatus === 'paid'
}

function friendlySyncErrorMessage(error: unknown): string {
  const fallback =
    'We could not verify your order right now. Please return to checkout to try again, or contact support if you were charged.'

  if (error && typeof error === 'object') {
    const o = error as ApiError & { details?: { error?: unknown } }
    const nested = o.details?.error
    if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
      const msg = (nested as { message?: unknown }).message
      if (typeof msg === 'string' && msg.trim()) return msg.trim()
    }
    const top = typeof o.message === 'string' ? o.message.trim() : ''
    if (top) {
      const extracted = top.match(/message:\s*([^;]+)/i)?.[1]?.trim()
      if (extracted) return extracted
      if (!top.includes('INTERNAL_SERVER_ERROR') && !/^code:/i.test(top)) return top
    }
  }

  return fallback
}

function resolveSuccessView(
  orderIdFromQuery: string | null,
  syncing: boolean,
  syncError: string | null,
  order: Order | null,
): SuccessView {
  if (syncing) return 'loading'
  if (syncError) return 'sync_error'
  if (!orderIdFromQuery) return 'missing_order_id'
  if (!order) return 'sync_error'
  if (isPaymentFailedOrCancelled(order)) return 'payment_failed'
  if (isPaymentConfirmed(order)) return 'paid'
  return 'pending_payment'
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

  const view = resolveSuccessView(orderIdFromQuery, syncing, syncError, order)
  const displayOrderNumber = order?.order_number || orderIdFromQuery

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
        if (isPaymentConfirmed(data)) {
          await clearCart()
        }
      } catch (err) {
        console.error('Checkout success payment sync failed:', err)
        setSyncError(friendlySyncErrorMessage(err))
      } finally {
        setSyncing(false)
      }
    }

    void syncOrderAndClearCart()
  }, [orderIdFromQuery, clearCart])

  const headingByView: Record<SuccessView, string> = {
    loading: 'Confirming your order',
    missing_order_id: "Couldn't Verify Your Order",
    sync_error: "Couldn't Verify Your Order",
    paid: 'Order Successfully Placed!',
    pending_payment: 'Order Received — Payment Pending',
    payment_failed: 'Payment Not Completed',
  }

  const iconShellClassByView: Record<SuccessView, string> = {
    loading: 'bg-vintage-primary/10',
    missing_order_id: 'bg-amber-100',
    sync_error: 'bg-amber-100',
    paid: 'bg-green-100',
    pending_payment: 'bg-amber-100',
    payment_failed: 'bg-red-100',
  }

  function renderIcon() {
    switch (view) {
      case 'loading':
        return <Loader2 className="w-12 h-12 text-vintage-primary animate-spin" aria-hidden />
      case 'missing_order_id':
      case 'sync_error':
        return <AlertCircle className="w-12 h-12 text-amber-600" aria-hidden />
      case 'paid':
        return <CheckCircle className="w-12 h-12 text-green-600" aria-hidden />
      case 'pending_payment':
        return <Clock className="w-12 h-12 text-amber-600" aria-hidden />
      case 'payment_failed':
        return <XCircle className="w-12 h-12 text-red-600" aria-hidden />
      default:
        return <AlertCircle className="w-12 h-12 text-amber-600" aria-hidden />
    }
  }

  const showOrderNumber = Boolean(displayOrderNumber) && view !== 'missing_order_id' && view !== 'sync_error'
  const showPaidThankYou = view === 'paid' && !isHighValue
  const showHighValueBlock = view === 'paid' && isHighValue

  return (
    <div className="min-h-screen bg-vintage-background py-20 pb-32 md:pb-28">
      <div className="container-narrow">
        <div className="card p-8 md:p-12 text-center space-y-8 animate-in fade-in zoom-in duration-500">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${iconShellClassByView[view]}`}
          >
            {renderIcon()}
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold font-playfair text-text">{headingByView[view]}</h1>
            {showOrderNumber && (
              <div className="space-y-3 text-text-muted">
                <p>
                  Order Number:{' '}
                  <span className="font-mono font-bold text-text break-all">{displayOrderNumber}</span>
                </p>
                {order && (
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                    <StatusBadge status={order.status} />
                    <StatusBadge status={order.payment_status} />
                  </div>
                )}
              </div>
            )}
          </div>

          {view === 'loading' && orderIdFromQuery && (
            <p className="text-sm text-text-muted">Confirming your payment with our store…</p>
          )}

          {view === 'missing_order_id' && (
            <p className="text-text-light max-w-md mx-auto text-sm sm:text-base">
              We could not find an order reference on this page. If you completed payment, check your email or contact
              support. Otherwise return to checkout to try again.
            </p>
          )}

          {view === 'sync_error' && syncError && (
            <div
              className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-left text-sm text-amber-900 max-w-md mx-auto"
              role="alert"
            >
              {syncError}
            </div>
          )}

          {view === 'pending_payment' && (
            <p className="text-text-light max-w-md mx-auto text-sm sm:text-base">
              Your payment has not been confirmed yet. Your cart has been kept so you can complete checkout when you
              are ready.
            </p>
          )}

          {view === 'payment_failed' && (
            <p className="text-text-light max-w-md mx-auto text-sm sm:text-base">
              This payment was not completed or was cancelled. No charge was confirmed. You can return to checkout to
              try again.
            </p>
          )}

          {showHighValueBlock ? (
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
          ) : null}

          {showPaidThankYou ? (
            <p className="text-text-light max-w-md mx-auto text-sm sm:text-base">
              Thank you for your purchase! We&apos;ve received your order and are getting it ready for shipment.
              You&apos;ll receive a confirmation email shortly.
            </p>
          ) : null}

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            {view === 'paid' ? (
              <>
                <Link
                  href="/products"
                  className="btn btn-primary px-8 py-3 min-h-11 flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Continue Shopping
                </Link>
                <Link href="/" className="btn btn-secondary px-8 py-3 min-h-11 flex items-center justify-center">
                  Return Home
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/checkout"
                  className="btn btn-primary px-8 py-3 min-h-11 flex items-center justify-center"
                >
                  Return to Checkout
                </Link>
                <Link href="/" className="btn btn-secondary px-8 py-3 min-h-11 flex items-center justify-center">
                  Return Home
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
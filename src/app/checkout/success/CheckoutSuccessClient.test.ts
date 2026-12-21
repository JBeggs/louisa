import { describe, expect, it } from 'vitest'
import { isPaymentConfirmed, isPaymentFailedOrCancelled } from './CheckoutSuccessClient'
import type { Order } from '@/lib/types'

function order(partial: Partial<Order>): Order {
  return {
    id: '1',
    order_number: 'LOU-1',
    status: 'pending',
    payment_status: 'pending',
    customer_email: 'a@b.c',
    customer_name: 'Test',
    shipping_address_line1: 'x',
    shipping_city: 'c',
    shipping_postal_code: '1',
    shipping_country: 'ZA',
    billing_same_as_shipping: true,
    subtotal: 1,
    tax: 0,
    shipping_cost: 0,
    discount: 0,
    total: 1,
    ...partial,
  } as Order
}

describe('isPaymentConfirmed', () => {
  it('returns true for completed payment_status', () => {
    expect(isPaymentConfirmed(order({ payment_status: 'completed' }))).toBe(true)
  })

  it('returns true for paid order status', () => {
    expect(isPaymentConfirmed(order({ status: 'paid', payment_status: 'pending' }))).toBe(true)
  })

  it('returns false for pending payment', () => {
    expect(isPaymentConfirmed(order({ payment_status: 'pending' }))).toBe(false)
  })

  it('returns false when cancelled order still has completed payment_status', () => {
    const o = order({ status: 'cancelled', payment_status: 'completed' })
    expect(isPaymentConfirmed(o)).toBe(false)
    expect(isPaymentFailedOrCancelled(o)).toBe(true)
  })

  it('returns false when paid order has refunded payment_status', () => {
    const o = order({ status: 'paid', payment_status: 'refunded' })
    expect(isPaymentConfirmed(o)).toBe(false)
    expect(isPaymentFailedOrCancelled(o)).toBe(true)
  })
})

describe('isPaymentFailedOrCancelled', () => {
  it('returns true for failed payment', () => {
    expect(isPaymentFailedOrCancelled(order({ payment_status: 'failed' }))).toBe(true)
  })

  it('returns true for cancelled order', () => {
    expect(isPaymentFailedOrCancelled(order({ status: 'cancelled' }))).toBe(true)
  })
})
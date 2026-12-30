import type { RazorpaySuccess } from 'react-native-razorpay'
import { config } from '@/config'
import type { CreateOrderResponse, VerifyPaymentRequest } from '@/types/api'

export const checkoutOptions = (order: CreateOrderResponse): Record<string, unknown> => ({
  key: order.keyId,
  order_id: order.orderId,
  amount: order.amount,
  currency: order.currency,
  name: config.appName,
  description: order.planName,
  prefill: { name: order.customerName, email: order.customerEmail },
  theme: { color: '#6b3fa0' },
})

export const fromGateway = (r: RazorpaySuccess): VerifyPaymentRequest => ({
  razorpayOrderId: r.razorpay_order_id,
  razorpayPaymentId: r.razorpay_payment_id,
  razorpaySignature: r.razorpay_signature,
})

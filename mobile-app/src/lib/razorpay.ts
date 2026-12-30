import type { RazorpaySuccess } from 'react-native-razorpay'
import type { CreateOrderResponse, VerifyPaymentRequest } from '@/types/api'
import { checkoutOptions, fromGateway } from './razorpayOptions'

type Checkout = typeof import('react-native-razorpay').default

/** The payment sheet is native code, so it's missing in Expo Go; everything else in the app still works there. */
function loadCheckout(): Checkout {
  try {
    // Loaded on demand: importing it at the top would crash the app where the native part is missing.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require('react-native-razorpay') as { default: Checkout }).default
  } catch {
    throw new Error('Payments need the installed Quiree app. They are not available in Expo Go.')
  }
}

/** What Razorpay reports when the sheet closes: a plain text, or JSON with the reason inside. */
function problemText(error: unknown): string {
  const e = (error ?? {}) as { code?: number | string; description?: string }
  let text = typeof e.description === 'string' ? e.description : ''
  try {
    const parsed = JSON.parse(text) as { error?: { description?: string; reason?: string } }
    if (parsed.error?.reason === 'payment_cancelled') return 'Payment cancelled.'
    text = parsed.error?.description ?? text
  } catch {
    /* already plain text */
  }
  // 0 = closed by the customer on Android, 2 on iOS.
  if (/cancel/i.test(text) || ((e.code === 0 || e.code === 2) && !text)) return 'Payment cancelled.'
  return text && text !== 'undefined' ? text : 'Payment failed. Please try again.'
}

/**
 * Opens Razorpay for an order created by the server. The answer MUST go back to the server, which checks the
 * signature; success here is never trusted on its own.
 */
export async function openRazorpayCheckout(order: CreateOrderResponse): Promise<VerifyPaymentRequest> {
  const checkout = loadCheckout()
  let response: RazorpaySuccess
  try {
    response = await checkout.open(checkoutOptions(order))
  } catch (e) {
    throw new Error(problemText(e))
  }
  return fromGateway(response)
}

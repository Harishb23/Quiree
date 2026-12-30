import type { RazorpaySuccess } from 'react-native-razorpay'
import type { CreateOrderResponse, VerifyPaymentRequest } from '@/types/api'
import { checkoutOptions, fromGateway } from './razorpayOptions'

interface Checkout {
  open: () => void
  on: (event: 'payment.failed', handler: (response: { error?: { description?: string } }) => void) => void
}
type CheckoutWindow = Window & { Razorpay?: new (options: Record<string, unknown>) => Checkout }

const SRC = 'https://checkout.razorpay.com/v1/checkout.js'

const loadScript = () =>
  new Promise<void>((resolve, reject) => {
    if ((window as CheckoutWindow).Razorpay) return resolve()
    const script = document.createElement('script')
    script.src = SRC
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Payment gateway failed to load. Please try again.'))
    document.head.appendChild(script)
  })

/** Browser version of the checkout, used when the app runs as a web page. */
export async function openRazorpayCheckout(order: CreateOrderResponse): Promise<VerifyPaymentRequest> {
  await loadScript()
  const Razorpay = (window as CheckoutWindow).Razorpay
  if (!Razorpay) throw new Error('Payment gateway failed to load. Please try again.')
  return new Promise((resolve, reject) => {
    const checkout = new Razorpay({
      ...checkoutOptions(order),
      handler: (r: RazorpaySuccess) => resolve(fromGateway(r)),
      modal: { ondismiss: () => reject(new Error('Payment cancelled.')) },
    })
    checkout.on('payment.failed', (r) => reject(new Error(r.error?.description ?? 'Payment failed. Please try again.')))
    checkout.open()
  })
}

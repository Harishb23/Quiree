export interface EnquiryValues {
  customerName: string
  phone: string
  email: string
  subject: string
  message: string
  /** "product:{id}", "service:{id}" or empty for a general enquiry. */
  related: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[0-9+()\-\s]{6,30}$/

/** Mirrors the server's rules so customers get instant feedback. */
export function validateEnquiry(v: EnquiryValues): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!v.customerName.trim()) errors.customerName = 'Please enter your name.'
  if (!v.phone.trim() && !v.email.trim()) errors.phone = 'Share a phone number or email so the business can reply.'
  if (v.phone.trim() && !PHONE.test(v.phone.trim())) errors.phone = 'Enter a valid phone number.'
  if (v.email.trim() && !EMAIL.test(v.email.trim())) errors.email = 'Enter a valid email address.'
  if (!v.subject.trim()) errors.subject = 'Please add a subject.'
  if (v.message.trim().length < 5) errors.message = 'Please write a short message (at least 5 characters).'
  return errors
}

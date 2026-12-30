export interface ContactValues {
  name: string
  email: string
  phone: string
  subject: string
  message: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+\d][\d\s()-]{5,29}$/

/** Mirrors the server's rules for the "contact us" form. */
export function validateContact(v: ContactValues): Partial<Record<keyof ContactValues, string>> {
  const e: Partial<Record<keyof ContactValues, string>> = {}
  const between = (text: string, min: number, max: number) => text.trim().length >= min && text.trim().length <= max
  if (!between(v.name, 2, 100)) e.name = 'Please enter your name (2–100 characters).'
  if (!EMAIL.test(v.email.trim())) e.email = 'Please enter a valid email address.'
  if (v.phone.trim() && !PHONE.test(v.phone.trim())) e.phone = 'Please enter a valid phone number.'
  if (!between(v.subject, 3, 150)) e.subject = 'Subject must be 3–150 characters.'
  if (!between(v.message, 10, 3000)) e.message = 'Message must be 10–3000 characters.'
  return e
}

import { useState } from 'react'
import { getErrorMessage, getFieldErrors } from '@/api/client'
import { enquiryApi } from '@/api/endpoints'
import { Button } from '@/components/ui/Button'
import { Card, IconTile, ListRow } from '@/components/ui/Card'
import { TextArea, TextField } from '@/components/ui/Field'
import { CircleCheck, Clock, Mail, MapPin, Phone, Send } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { Text } from '@/components/ui/Text'
import { company, isPlaceholder } from '@/content/siteContent'
import { useAuth } from '@/context/AuthContext'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { validateContact, type ContactValues } from '@/lib/forms/contactForm'
import { openUrl } from '@/lib/share'
import { mailHref, telHref } from '@/lib/url'
import { InfoPage } from './parts'

const CONTACTS = [
  { icon: Mail, title: 'Email', value: company.email, href: mailHref(company.email) },
  { icon: Phone, title: 'Phone', value: company.phone, href: telHref(company.phone) },
  { icon: MapPin, title: 'Office', value: company.address },
  { icon: Clock, title: 'Hours', value: company.hours },
].filter((c) => !isPlaceholder(c.value))

export function ContactScreen() {
  const { user } = useAuth()
  const [values, setValues] = useState<ContactValues>({ name: user?.fullName ?? '', email: user?.email ?? '', phone: '', subject: '', message: '' })
  const { errors, setErrors, edited } = useFieldErrors<Partial<Record<keyof ContactValues, string>>>()
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  const field = (key: keyof ContactValues) => ({
    value: values[key],
    error: errors[key],
    onChangeText: (v: string) => {
      setValues((all) => ({ ...all, [key]: v }))
      edited(key)
    },
  })

  async function send() {
    setProblem(null)
    const found = validateContact(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setSending(true)
    try {
      const res = await enquiryApi.create({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || undefined,
        subject: values.subject.trim(),
        message: values.message.trim(),
      })
      setDone(res.message || 'Thank you! We will get back to you shortly.')
      setValues((v) => ({ ...v, subject: '', message: '' }))
    } catch (e) {
      setErrors(getFieldErrors(e))
      setProblem(getErrorMessage(e, 'We could not send your message. Please try again.'))
    } finally {
      setSending(false)
    }
  }

  return (
    <InfoPage name="Contact us" title="Let’s talk" intro="Questions about plans, partnerships or bulk onboarding for your team? Send us an enquiry.">
      {CONTACTS.length > 0 && (
        <Card list>
          {CONTACTS.map((c, i) => (
            <ListRow key={c.title} icon={c.icon} title={c.title} subtitle={c.value} last={i === CONTACTS.length - 1} onPress={c.href ? () => void openUrl(c.href) : undefined} />
          ))}
        </Card>
      )}
      {done ? (
        <Card style={{ alignItems: 'center', gap: 11, paddingVertical: 30 }}>
          <IconTile icon={CircleCheck} size={62} />
          <Text variant="h2" align="center">
            Message sent
          </Text>
          <Text variant="small" align="center">
            {done}
          </Text>
          <Button variant="secondary" onPress={() => setDone(null)}>
            Send another message
          </Button>
        </Card>
      ) : (
        <Card style={{ gap: 16 }}>
          <Notice text={problem} />
          <TextField label="Full name" required maxLength={100} autoComplete="name" {...field('name')} />
          <TextField label="Email" required maxLength={256} autoComplete="email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} {...field('email')} />
          <TextField label="Phone (optional)" maxLength={30} autoComplete="tel" keyboardType="phone-pad" {...field('phone')} />
          <TextField label="Subject" required maxLength={150} {...field('subject')} />
          <TextArea label="Message" required rows={6} maxLength={3000} counter {...field('message')} />
          <Button size="lg" icon={Send} loading={sending} onPress={() => void send()}>
            Send enquiry
          </Button>
        </Card>
      )}
    </InfoPage>
  )
}

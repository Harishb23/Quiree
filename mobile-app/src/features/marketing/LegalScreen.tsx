import { router } from 'expo-router'
import { Button } from '@/components/ui/Button'
import { Card, ListRow } from '@/components/ui/Card'
import { FileText, Mail } from '@/components/ui/icons'
import { InfoPage } from './parts'

const DOCS = {
  privacy: { title: 'Privacy Policy', other: 'terms' },
  terms: { title: 'Terms of Service', other: 'privacy' },
} as const

/** TODO(client): replace with the final, legally reviewed texts (also on the website). App stores require both. */
export function LegalScreen({ kind }: { kind: keyof typeof DOCS }) {
  const { title, other } = DOCS[kind]
  return (
    <InfoPage name={title} title={title} intro={`Our ${title.toLowerCase()} is being finalised and will be published on this page.`}>
      <Button icon={Mail} onPress={() => router.push('/contact')}>
        Contact support
      </Button>
      <Card list>
        <ListRow icon={FileText} title={DOCS[other].title} last onPress={() => router.replace(`/${other}`)} />
      </Card>
    </InfoPage>
  )
}

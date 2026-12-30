import { View } from 'react-native'
import { RepeatableList } from '@/components/forms/RepeatableList'
import { Checkbox } from '@/components/ui/Controls'
import { TextArea, TextField } from '@/components/ui/Field'
import { DateField, MonthField } from '@/components/ui/Pickers'
import type { Achievement, Certification, CustomSection, Education, ProjectItem, ServiceItem, WorkExperience } from '@/types/api'

export type Errors = Record<string, string>
interface EditorProps<T> {
  items: T[]
  onChange: (items: T[]) => void
  errors: Errors
}

/** Two fields next to each other. */
const Pair = ({ children }: { children: [React.ReactElement, React.ReactElement] }) => (
  <View style={{ flexDirection: 'row', gap: 12 }}>
    <View style={{ flex: 1 }}>{children[0]}</View>
    <View style={{ flex: 1 }}>{children[1]}</View>
  </View>
)

const errorIn = (errors: Errors, list: string) => (index: number) => Object.keys(errors).some((k) => k.startsWith(`${list}.${index}.`))
const link = { autoCapitalize: 'none', autoCorrect: false, keyboardType: 'url' } as const
const year = (v: string) => (v.replace(/\D/g, '') ? Number(v.replace(/\D/g, '')) : null)

export function ExperienceEditor({ items, onChange, errors }: EditorProps<WorkExperience>) {
  return (
    <RepeatableList
      items={items}
      onChange={onChange}
      addLabel="Add experience"
      emptyText="Add your roles — they appear as a timeline on your resume."
      itemTitle={(w) => [w.title, w.company].filter(Boolean).join(' · ')}
      createItem={(): WorkExperience => ({ title: '', company: '', isCurrent: false, startDate: null, endDate: null })}
      hasError={errorIn(errors, 'workExperiences')}
      renderItem={(w, update, i) => (
        <>
          <TextField label="Job title" required value={w.title} maxLength={120} error={errors[`workExperiences.${i}.title`]} onChangeText={(title) => update({ title })} />
          <TextField label="Company" required value={w.company} maxLength={150} error={errors[`workExperiences.${i}.company`]} onChangeText={(company) => update({ company })} />
          <Pair>
            <MonthField label="Start" value={w.startDate} onChange={(startDate) => update({ startDate })} />
            <MonthField label="End" value={w.isCurrent ? null : w.endDate} placeholder={w.isCurrent ? 'Present' : undefined} disabled={w.isCurrent} error={errors[`workExperiences.${i}.endDate`]} onChange={(endDate) => update({ endDate })} />
          </Pair>
          <Checkbox label="I currently work here" checked={w.isCurrent} onChange={(isCurrent) => update({ isCurrent, endDate: null })} />
          <TextField label="Location" value={w.location ?? ''} maxLength={150} onChangeText={(location) => update({ location })} />
          <TextArea label="Description" rows={2} maxLength={2000} value={w.description ?? ''} onChangeText={(description) => update({ description })} />
          <TextArea label="Responsibilities & highlights" hint="One per line — shown as bullet points." rows={4} maxLength={4000} value={w.responsibilities ?? ''} onChangeText={(responsibilities) => update({ responsibilities })} />
        </>
      )}
    />
  )
}

export function EducationEditor({ items, onChange, errors }: EditorProps<Education>) {
  return (
    <RepeatableList
      items={items}
      onChange={onChange}
      addLabel="Add education"
      emptyText="No education added yet."
      max={20}
      itemTitle={(e) => [e.degree, e.institution].filter(Boolean).join(' · ')}
      createItem={(): Education => ({ degree: '', institution: '' })}
      hasError={errorIn(errors, 'educations')}
      renderItem={(ed, update, i) => (
        <>
          <TextField label="Degree" required value={ed.degree} maxLength={150} error={errors[`educations.${i}.degree`]} onChangeText={(degree) => update({ degree })} />
          <TextField label="Institution" required value={ed.institution} maxLength={200} error={errors[`educations.${i}.institution`]} onChangeText={(institution) => update({ institution })} />
          <TextField label="Field of study" value={ed.fieldOfStudy ?? ''} maxLength={150} onChangeText={(fieldOfStudy) => update({ fieldOfStudy })} />
          <TextField label="Grade / score" value={ed.grade ?? ''} maxLength={50} onChangeText={(grade) => update({ grade })} />
          <Pair>
            <TextField label="Start year" keyboardType="number-pad" maxLength={4} placeholder="2018" value={ed.startYear ? String(ed.startYear) : ''} onChangeText={(v) => update({ startYear: year(v) })} />
            <TextField label="End year" keyboardType="number-pad" maxLength={4} placeholder="2022" value={ed.endYear ? String(ed.endYear) : ''} error={errors[`educations.${i}.endYear`]} onChangeText={(v) => update({ endYear: year(v) })} />
          </Pair>
          <TextArea label="Description" rows={2} maxLength={1000} value={ed.description ?? ''} onChangeText={(description) => update({ description })} />
        </>
      )}
    />
  )
}

export function ProjectsEditor({ items, onChange, errors, outcomeLabel }: EditorProps<ProjectItem> & { outcomeLabel: string }) {
  return (
    <RepeatableList
      items={items}
      onChange={onChange}
      addLabel="Add project"
      emptyText="Showcase projects, campaigns or business initiatives."
      itemTitle={(p) => p.title}
      createItem={(): ProjectItem => ({ title: '' })}
      hasError={errorIn(errors, 'projects')}
      renderItem={(p, update, i) => (
        <>
          <TextField label="Title" required value={p.title} maxLength={150} error={errors[`projects.${i}.title`]} onChangeText={(title) => update({ title })} />
          <TextField label="Your role" value={p.role ?? ''} maxLength={120} onChangeText={(role) => update({ role })} />
          <TextField label="Tech stack / tools" value={p.techStack ?? ''} maxLength={300} placeholder="Comma separated" onChangeText={(techStack) => update({ techStack })} />
          <TextField label="Link" value={p.url ?? ''} maxLength={500} error={errors[`projects.${i}.url`]} placeholder="https://" onChangeText={(url) => update({ url })} {...link} />
          <TextArea label="Description" rows={3} maxLength={2000} value={p.description ?? ''} onChangeText={(description) => update({ description })} />
          <TextArea label={outcomeLabel} rows={2} maxLength={1000} value={p.outcome ?? ''} onChangeText={(outcome) => update({ outcome })} />
        </>
      )}
    />
  )
}

export function AchievementsEditor({ items, onChange, errors }: EditorProps<Achievement>) {
  return (
    <RepeatableList
      items={items}
      onChange={onChange}
      addLabel="Add achievement"
      emptyText="No achievements added yet."
      itemTitle={(a) => a.title}
      createItem={(): Achievement => ({ title: '' })}
      hasError={errorIn(errors, 'achievements')}
      renderItem={(a, update, i) => (
        <>
          <TextField label="Title" required value={a.title} maxLength={200} error={errors[`achievements.${i}.title`]} onChangeText={(title) => update({ title })} />
          <DateField label="Date" value={a.date} onChange={(date) => update({ date })} />
          <TextArea label="Description" rows={2} maxLength={1000} value={a.description ?? ''} onChangeText={(description) => update({ description })} />
        </>
      )}
    />
  )
}

export function CertificationsEditor({ items, onChange, errors }: EditorProps<Certification>) {
  return (
    <RepeatableList
      items={items}
      onChange={onChange}
      addLabel="Add certification"
      emptyText="No certifications added yet."
      itemTitle={(c) => c.name}
      createItem={(): Certification => ({ name: '' })}
      hasError={errorIn(errors, 'certifications')}
      renderItem={(c, update, i) => (
        <>
          <TextField label="Name" required value={c.name} maxLength={200} error={errors[`certifications.${i}.name`]} onChangeText={(name) => update({ name })} />
          <TextField label="Issuer" value={c.issuer ?? ''} maxLength={150} onChangeText={(issuer) => update({ issuer })} />
          <DateField label="Issue date" value={c.issueDate} onChange={(issueDate) => update({ issueDate })} />
          <TextField label="Credential URL" value={c.credentialUrl ?? ''} maxLength={500} error={errors[`certifications.${i}.credentialUrl`]} onChangeText={(credentialUrl) => update({ credentialUrl })} {...link} />
        </>
      )}
    />
  )
}

export function ServicesEditor({ items, onChange, errors, label }: EditorProps<ServiceItem> & { label: string }) {
  return (
    <RepeatableList
      items={items}
      onChange={onChange}
      addLabel={`Add ${label.toLowerCase()}`}
      emptyText="Nothing added yet."
      itemTitle={(s) => s.name}
      createItem={(): ServiceItem => ({ name: '' })}
      hasError={errorIn(errors, 'services')}
      renderItem={(s, update, i) => (
        <>
          <TextField label="Name" required value={s.name} maxLength={150} error={errors[`services.${i}.name`]} onChangeText={(name) => update({ name })} />
          <TextArea label="Description" rows={2} maxLength={1000} value={s.description ?? ''} onChangeText={(description) => update({ description })} />
        </>
      )}
    />
  )
}

export function CustomSectionsEditor({ items, onChange, errors }: EditorProps<CustomSection>) {
  return (
    <RepeatableList
      items={items}
      onChange={onChange}
      addLabel="Add custom section"
      emptyText="Anything else — languages, volunteering, publications, interests…"
      max={10}
      itemTitle={(c) => c.title}
      createItem={(): CustomSection => ({ title: '', content: '' })}
      hasError={errorIn(errors, 'customSections')}
      renderItem={(c, update, i) => (
        <>
          <TextField label="Section title" required value={c.title} maxLength={100} error={errors[`customSections.${i}.title`]} onChangeText={(title) => update({ title })} />
          <TextArea label="Content" required rows={4} maxLength={4000} value={c.content} error={errors[`customSections.${i}.content`]} onChangeText={(content) => update({ content })} />
        </>
      )}
    />
  )
}

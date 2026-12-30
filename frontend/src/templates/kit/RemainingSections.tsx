import type { OmittedPart, TemplateProps } from '../types'
import { getTemplate } from '../registry'
import { ContactInfo, EntryList, SkillList, duties, profileLists, type Entry } from './ProfileSections'
import { useProfileView } from './useProfileView'
import s from './ProfileSections.module.scss'

/** The parts of a profile a full-page design has no place for (`omits` in the registry), so nothing is missing. */
export function RemainingSections(props: TemplateProps) {
  const v = useProfileView(props)
  const { omits = [], dark } = getTemplate(props.mode.templateKey)
  const missing = (part: string) => omits.includes(part as OmittedPart)

  const roles: Entry[] =
    v.show('experience') && (missing('duties') || missing('responsibilities'))
      ? v.data.experiences
          .map((x) => ({
            title: x.title,
            meta: x.company,
            text: [missing('duties') && x.description, duties(x.bullets)].filter(Boolean).join('\n'),
          }))
          .filter((x) => x.text)
      : []
  const lists = profileLists(v).filter((l) => missing(l.key))
  const custom = missing('custom') && v.show('custom') ? v.data.customSections : []
  const skills = missing('skills') && v.show('skills') && v.mode.skills.length > 0
  const contact = missing('contact') && v.show('contact') && v.data.contact.length > 0
  if (!roles.length && !lists.length && !custom.length && !skills && !contact) return null

  return (
    <section className={s.more} data-tone={dark ? 'dark' : 'light'} style={v.style} aria-label="More about this profile">
      <div className={s.main}>
        {roles.length > 0 && <EntryList title="Roles & responsibilities" entries={roles} />}
        {lists.map((l) => (
          <EntryList key={l.key} title={l.key === 'projects' ? 'Projects' : l.title} entries={l.entries} />
        ))}
        {skills && <SkillList v={v} />}
        {custom.length > 0 && <EntryList title="More" entries={custom.map((c) => ({ title: c.title, text: c.content }))} />}
        {contact && <ContactInfo v={v} />}
      </div>
    </section>
  )
}

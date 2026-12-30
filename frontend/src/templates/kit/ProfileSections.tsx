import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import type { ProfileView } from './useProfileView'
import { Reveal, SocialIcons, VideoBlock, cx } from './parts'
import s from './ProfileSections.module.scss'

export interface Entry {
  title: string
  meta?: string | null
  text?: string | null
  href?: string | null
}

export const duties = (bullets: string[]) => bullets.map((b) => `• ${b.replace(/^[•\-*]\s*/, '')}`).join('\n')

const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' · ')

/** The profile's lists as plain titled entries. Hidden and empty sections are left out. */
export function profileLists(v: ProfileView, withDuties = true): { key: string; title: string; entries: Entry[] }[] {
  const { data, show } = v
  return [
    { key: 'services', title: 'Services', entries: show('services') ? data.services.map((x) => ({ title: x.name, text: x.description })) : [] },
    {
      key: 'projects',
      title: 'Selected work',
      entries: show('projects') ? data.projects.map((x) => ({ title: x.title, meta: x.role, text: [x.description, x.outcome].filter(Boolean).join('\n'), href: x.href })) : [],
    },
    {
      key: 'experience',
      title: 'Experience',
      entries: show('experience') ? data.experiences.map((x) => ({ title: x.title, meta: join(x.company, x.dateRange), text: [x.description, withDuties && duties(x.bullets)].filter(Boolean).join('\n') })) : [],
    },
    {
      key: 'achievements',
      title: 'Achievements',
      entries: show('achievements') ? data.achievements.map((x) => ({ title: x.title, meta: x.dateLabel, text: x.description })) : [],
    },
    {
      key: 'education',
      title: 'Education',
      entries: show('education') ? data.educations.map((x) => ({ title: x.degree, meta: join(x.institution, x.years) })) : [],
    },
    {
      key: 'certifications',
      title: 'Certifications',
      entries: show('certifications') ? data.certifications.map((x) => ({ title: x.name, meta: join(x.issuer, x.dateLabel), href: x.href })) : [],
    },
  ].filter((list) => list.entries.length > 0)
}

export function EntryTitle({ entry }: { entry: Entry }) {
  if (!entry.href) return <>{entry.title}</>
  return (
    <a href={entry.href} target="_blank" rel="noopener noreferrer">
      {entry.title} <ArrowUpRight size={15} aria-hidden />
    </a>
  )
}

/** E-mail, phone, place and website written out, to read, copy and tap. */
export function ContactInfo({ v, still }: { v: ProfileView; still?: boolean }) {
  if (!v.show('contact') || !v.data.contact.length) return null
  return (
    <Reveal className={s.section} disabled={still}>
      <h2>Contact information</h2>
      <ul className={s.contact}>
        {v.data.contact.map((c) => (
          <li key={c.kind}>
            <span>{{ email: 'Email', phone: 'Phone', location: 'Location', website: 'Website' }[c.kind]}</span>
            {c.href ? (
              <a href={c.href} data-action={c.kind} {...(c.kind === 'website' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {c.value}
              </a>
            ) : (
              c.value
            )}
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

export function EntryList({ title, entries, still }: { title: string; entries: Entry[]; still?: boolean }) {
  return (
    <Reveal className={s.section} disabled={still}>
      <h2>{title}</h2>
      <ul className={s.list}>
        {entries.map((entry, i) => (
          <li key={i} style={{ transitionDelay: `${Math.min(i, 6) * 80}ms` }}>
            <h3>
              <EntryTitle entry={entry} />
            </h3>
            {entry.meta && <span>{entry.meta}</span>}
            {entry.text && <p>{entry.text}</p>}
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

export function SkillList({ v, still }: { v: ProfileView; still?: boolean }) {
  if (!v.show('skills') || !v.mode.skills.length) return null
  return (
    <Reveal className={s.section} disabled={still}>
      <h2>Skills</h2>
      <ul className={s.chips}>
        {v.mode.skills.map((skill, i) => (
          <li key={i} style={{ transitionDelay: `${Math.min(i, 10) * 45}ms` }}>
            {skill.name}
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

/**
 * Everything below the opening of a premium template. The template sets the look through the `--k-…` properties;
 * the entries of a section come in one after the other.
 */
export function ProfileSections({ v, still, className, children }: { v: ProfileView; still?: boolean; className?: string; children?: ReactNode }) {
  const { data } = v
  const about = v.show('about') ? (data.summary ?? data.businessDescription) : null
  return (
    <main className={cx(s.main, className)}>
      {about && (
        <Reveal className={s.section} disabled={still}>
          <h2>About</h2>
          <p className={s.about}>{about}</p>
        </Reveal>
      )}
      {v.video && (
        <Reveal className={s.section} disabled={still}>
          <h2>Video</h2>
          <VideoBlock v={v} className={s.video} />
        </Reveal>
      )}
      {profileLists(v).map((list) => (
        <EntryList key={list.key} title={list.title} entries={list.entries} still={still} />
      ))}
      <SkillList v={v} still={still} />
      {v.show('custom') &&
        data.customSections.map((section, i) => (
          <Reveal key={i} className={s.section} disabled={still}>
            <h2>{section.title}</h2>
            <p className={s.about}>{section.content}</p>
          </Reveal>
        ))}
      <ContactInfo v={v} still={still} />
      <SocialIcons v={v} className={s.social} />
      {children}
    </main>
  )
}

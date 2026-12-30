import { Award, BadgeCheck, Briefcase, Contact, FolderKanban, GraduationCap, Handshake, Layers, Link, Palette, Sparkles, Star, User, type LucideIcon } from '@/components/ui/icons'
import type { ModeForm } from '@/lib/forms/modeForm'

/** The parts of a card, in the order they are filled in. */
export const SECTIONS = [
  { value: 'basics', label: 'Basics', icon: User, text: 'Role, job title, company, summary' },
  { value: 'design', label: 'Design', icon: Palette, text: 'How the card looks' },
  { value: 'contact', label: 'Contact', icon: Contact, text: 'Phone, email, location' },
  { value: 'details', label: 'Role details', icon: BadgeCheck, text: 'What belongs to your role' },
  { value: 'skills', label: 'Skills', icon: Sparkles, text: 'What you are good at' },
  { value: 'workExperiences', label: 'Experience', icon: Briefcase, text: 'Where you worked' },
  { value: 'educations', label: 'Education', icon: GraduationCap, text: 'Degrees and courses' },
  { value: 'projects', label: 'Projects', icon: FolderKanban, text: 'What you built or led' },
  { value: 'achievements', label: 'Achievements', icon: Star, text: 'Awards and milestones' },
  { value: 'certifications', label: 'Certifications', icon: Award, text: 'Certificates and licences' },
  { value: 'services', label: 'Services', icon: Handshake, text: 'What you offer' },
  { value: 'customSections', label: 'Custom sections', icon: Layers, text: 'Anything else' },
  { value: 'socialLinks', label: 'Social links', icon: Link, text: 'Only for this card' },
] as const satisfies readonly { value: string; label: string; icon: LucideIcon; text: string }[]

export type Section = (typeof SECTIONS)[number]['value']

/** What people look for first when they want to fill a card. */
export const MAIN_SECTIONS = SECTIONS.filter((s) => ['skills', 'workExperiences', 'projects', 'educations'].includes(s.value))

/** How many entries a part has. Null for parts that aren't a list. */
export function countIn(form: ModeForm, section: Section): number | null {
  const value = section in form ? form[section as keyof ModeForm] : null
  return Array.isArray(value) ? value.length : null
}

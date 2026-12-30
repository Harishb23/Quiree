import { Briefcase, CodeXml, Handshake, Megaphone, Rocket, Users, type LucideIcon } from '@/components/ui/icons'
import type { ModeType } from '@/types/api'

export interface ModeTypeMeta {
  label: string
  /** For buttons, where there is little room. */
  short: string
  icon: LucideIcon
  /** Suggested skill categories shown in the editor for this professional role. */
  skillCategories: string[]
  defaultName: string
  /** Job title shown as an example while the field is empty. */
  example: string
}

export const modeTypes: Record<ModeType, ModeTypeMeta> = {
  General: {
    label: 'General Professional',
    short: 'General',
    icon: Briefcase,
    skillCategories: ['Core Skills', 'Tools', 'Soft Skills'],
    defaultName: 'Professional',
    example: 'Sales Manager',
  },
  Developer: {
    label: 'Software Developer',
    short: 'Developer',
    icon: CodeXml,
    skillCategories: ['Programming Languages', 'Frameworks', 'Technical Skills', 'Databases', 'Cloud & DevOps'],
    defaultName: 'Software Developer',
    example: 'Full Stack Developer',
  },
  HR: {
    label: 'HR Professional',
    short: 'HR',
    icon: Users,
    skillCategories: ['Recruitment', 'Talent Acquisition', 'Employee Relations', 'HR Operations', 'Payroll'],
    defaultName: 'HR Manager',
    example: 'HR Manager',
  },
  Entrepreneur: {
    label: 'Entrepreneur',
    short: 'Entrepreneur',
    icon: Rocket,
    skillCategories: ['Leadership', 'Business Strategy', 'Operations', 'Finance'],
    defaultName: 'Entrepreneur',
    example: 'Founder',
  },
  Marketing: {
    label: 'Digital Marketing',
    short: 'Marketing',
    icon: Megaphone,
    skillCategories: ['SEO', 'Google Ads', 'Social Media Marketing', 'Campaign Management', 'Analytics'],
    defaultName: 'Digital Marketing Specialist',
    example: 'SEO Specialist',
  },
  Consultant: {
    label: 'Business Consultant',
    short: 'Consultant',
    icon: Handshake,
    skillCategories: ['Consulting', 'Industry Expertise', 'Process Improvement', 'Tools'],
    defaultName: 'Business Consultant',
    example: 'Strategy Consultant',
  },
}

export const modeTypeOptions = (Object.keys(modeTypes) as ModeType[]).map((value) => ({
  value,
  label: modeTypes[value].label,
}))

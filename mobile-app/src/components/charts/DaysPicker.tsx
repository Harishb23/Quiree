import { Segmented } from '@/components/ui/Controls'

export type Days = 7 | 30 | 90
const OPTIONS = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
] as const

/** Period switch shared by every statistics page. */
export function DaysPicker({ value, onChange }: { value: Days; onChange: (days: Days) => void }) {
  return <Segmented options={[...OPTIONS]} value={String(value) as '7' | '30' | '90'} onChange={(v) => onChange(Number(v) as Days)} />
}

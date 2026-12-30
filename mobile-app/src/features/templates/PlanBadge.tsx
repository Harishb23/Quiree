import { Badge } from '@/components/ui/Feedback'
import { Crown, Gem, Lock } from '@/components/ui/icons'
import type { PlanTier } from '@/types/api'

/** Free / Premium / Business label. `locked` adds a lock when the viewer's plan doesn't include it. */
export function PlanBadge({ tier, locked = false }: { tier: PlanTier; locked?: boolean }) {
  if (tier === 'Free') return <Badge tone="green">Free</Badge>
  return (
    <Badge tone={tier === 'Business' ? 'violet' : 'gold'} icon={locked ? Lock : tier === 'Business' ? Gem : Crown}>
      {tier === 'Business' ? 'Business' : 'Premium'}
    </Badge>
  )
}

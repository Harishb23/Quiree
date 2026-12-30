import { RequireRole } from '@/features/business/BusinessGate'
import { BusinessWizardScreen } from '@/features/business/wizard/BusinessWizardScreen'
import { useBusiness } from '@/context/BusinessContext'

export default function Page() {
  const { business } = useBusiness()
  return (
    <RequireRole minimum="Manager" title="Edit my page">
      <BusinessWizardScreen business={business} />
    </RequireRole>
  )
}

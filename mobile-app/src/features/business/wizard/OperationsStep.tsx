import { ChipSet, ToggleRow } from '@/components/ui/Controls'
import { PAYMENT_METHODS } from '@/lib/business'
import { SpecialDates, WeeklyHours } from './HoursEditor'
import { Section, type StepProps } from './parts'

export function OperationsStep(props: StepProps) {
  const { form, set } = props
  return (
    <>
      <WeeklyHours {...props} />
      <SpecialDates {...props} />
      <Section title="Delivery & pickup">
        <ToggleRow title="Home delivery available" text="Customers can ask for delivery." checked={form.deliveryAvailable} onChange={(deliveryAvailable) => set({ deliveryAvailable })} last={false} />
        <ToggleRow title="In-store pickup available" text="Customers can order ahead and collect." checked={form.pickupAvailable} onChange={(pickupAvailable) => set({ pickupAvailable })} />
      </Section>
      <Section title="Payment methods accepted">
        <ChipSet
          options={PAYMENT_METHODS}
          selected={form.paymentMethods}
          onToggle={(m) => set({ paymentMethods: PAYMENT_METHODS.map((p) => p.value).filter((v) => (v === m ? !form.paymentMethods.includes(m) : form.paymentMethods.includes(v))) })}
        />
      </Section>
    </>
  )
}

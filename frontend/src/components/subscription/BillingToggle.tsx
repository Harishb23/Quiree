import styles from './Subscription.module.scss'

export function BillingToggle({ value, onChange, saving }: { value: 'Monthly' | 'Yearly'; onChange: (v: 'Monthly' | 'Yearly') => void; saving: number }) {
  return (
    <div className={value === 'Yearly' ? `${styles.toggle} ${styles.toggleYearly}` : styles.toggle} role="radiogroup" aria-label="Billing period">
      {(['Monthly', 'Yearly'] as const).map((v) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? styles.toggleOn : undefined} onClick={() => onChange(v)}>
          {v}
          {v === 'Yearly' && saving > 0 && <span className={styles.toggleSave}>-{saving}%</span>}
        </button>
      ))}
    </div>
  )
}

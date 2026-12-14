import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { BarChart3, CreditCard, LayoutTemplate, Receipt, ScrollText, ShieldCheck, Users } from 'lucide-react'
import AdminOverview from './AdminOverview'
import AdminTemplates from './AdminTemplates'
import AdminPlans from './AdminPlans'
import { AdminPayments, AdminSubscriptions, AdminUsers } from './AdminBilling'
import AdminAudit from './AdminAudit'
import styles from './Admin.module.scss'

const TABS = [
  { to: 'overview', label: 'Analytics', icon: BarChart3 },
  { to: 'templates', label: 'Templates', icon: LayoutTemplate },
  { to: 'plans', label: 'Plans', icon: CreditCard },
  { to: 'subscriptions', label: 'Subscriptions', icon: ShieldCheck },
  { to: 'payments', label: 'Payments', icon: Receipt },
  { to: 'users', label: 'Users', icon: Users },
  { to: 'audit', label: 'Audit log', icon: ScrollText },
]

/** Admin panel. The route is guarded for the Admin role and every API call is authorised server-side. */
export default function AdminPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Admin</h1>
          <p>Templates, plans, subscriptions and platform analytics — every number comes from live database records.</p>
        </div>
      </header>
      <nav className={styles.tabs} aria-label="Admin sections">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => [styles.tab, isActive && styles.tabOn].filter(Boolean).join(' ')}>
            <Icon aria-hidden /> {label}
          </NavLink>
        ))}
      </nav>
      <Routes>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<AdminOverview />} />
        <Route path="templates" element={<AdminTemplates />} />
        <Route path="plans" element={<AdminPlans />} />
        <Route path="subscriptions" element={<AdminSubscriptions />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="audit" element={<AdminAudit />} />
      </Routes>
    </div>
  )
}

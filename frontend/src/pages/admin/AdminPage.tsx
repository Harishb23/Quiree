import { Navigate, Route, Routes } from 'react-router-dom'
import AdminOverview from './AdminOverview'
import AdminTemplates from './AdminTemplates'
import AdminPlans from './AdminPlans'
import { AdminPayments, AdminSubscriptions, AdminUsers } from './AdminBilling'
import AdminAudit from './AdminAudit'
import styles from './Admin.module.scss'

/** Admin panel (sections are in the sidebar). The route is guarded for the Admin role and every API call is authorised server-side. */
export default function AdminPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Admin panel</h1>
          <p>Templates, plans, subscriptions and platform analytics — every number comes from live database records.</p>
        </div>
      </header>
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

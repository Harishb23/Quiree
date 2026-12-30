import { adminApi } from '../../api/endpoints'
import { useAsync } from '../../hooks/useAsync'
import { EmptyState, ErrorState } from '../../components/ui/Feedback'
import { PageSkeleton } from '../../components/ui/PageSkeleton'
import styles from './Admin.module.scss'

export default function AdminAudit() {
  const { data, error, reload } = useAsync(() => adminApi.audit())
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return <PageSkeleton shape="list" header={false} />
  return (
    <section className={styles.panel}>
      <h2>Audit log</h2>
      {data.length === 0 ? (
        <EmptyState title="No admin actions yet" />
      ) : (
        <ul className={styles.audit}>
          {data.map((a) => (
            <li key={a.id}>
              <time>{new Date(a.createdAt).toLocaleString('en-IN')}</time>
              <strong>{a.action}</strong>
              <span>
                {a.entityType} {a.entityId}
              </span>
              {a.details && <code>{a.details}</code>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

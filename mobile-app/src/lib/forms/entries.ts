/**
 * Messages about a list of entries are named like "projects.0.title" or "socialLinks.2". True when the message `key`
 * belongs to an entry (or to a field of one) that is no longer the same, so the message is out of date.
 */
export function entryChanged(key: string, list: string, before: readonly object[], after: readonly object[]) {
  const [name, index, field] = key.split('.')
  if (name !== list || index === undefined) return false
  const value = (entries: readonly object[]) => {
    const entry = entries[Number(index)] as Record<string, unknown> | undefined
    return JSON.stringify(field ? entry?.[field] : entry)
  }
  return value(before) !== value(after)
}

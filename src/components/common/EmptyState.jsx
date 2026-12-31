export function EmptyState({ title, description, action }) {
  return (
    <div className="ui-empty rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-8 text-center">
      {title && <p className="font-medium text-[var(--text-primary)]">{title}</p>}
      {description && <p className="mt-1">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}

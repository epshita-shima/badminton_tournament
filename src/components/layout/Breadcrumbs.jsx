import { Link } from 'react-router-dom'

export function Breadcrumbs({ items }) {
  if (!items?.length) return null

  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-[var(--text-secondary)]">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1

          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
              {index > 0 && (
                <span className="text-[var(--text-muted)]" aria-hidden="true">
                  /
                </span>
              )}
              {item.to && !isCurrent ? (
                <Link
                  to={item.to}
                  title={item.label}
                  className="max-w-[10rem] truncate font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] sm:max-w-[14rem]"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  title={item.label}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`max-w-[12rem] truncate sm:max-w-[18rem] ${
                    isCurrent ? 'font-semibold text-[var(--text-primary)]' : ''
                  }`}
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

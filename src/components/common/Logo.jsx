export function Logo({ compact = false, tone = 'default' }) {
  const titleClass = tone === 'sidebar' ? 'text-[var(--sidebar-text)]' : 'text-[var(--text-primary)]'
  const subtitleClass = tone === 'sidebar' ? 'text-[var(--sidebar-muted)]' : 'text-[var(--text-muted)]'

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
        style={{ background: 'var(--btn-gradient)' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="h-8 w-8" fill="none">
          <path
            d="M32 10c6.8 8.4 10.4 15.2 10.4 20.4 0 6.2-4.6 10.8-10.4 10.8S21.6 36.6 21.6 30.4C21.6 25.2 25.2 18.4 32 10Z"
            fill="currentColor"
          />
          <path
            d="M24.2 42.8 32 54l7.8-11.2c-2.2 1.4-4.9 2.2-7.8 2.2s-5.6-.8-7.8-2.2Z"
            fill="var(--highlight)"
          />
          <circle cx="32" cy="29.5" r="3.2" fill="var(--accent-hover)" />
        </svg>
      </span>
      {!compact && (
        <div className="min-w-0">
          <p className={`truncate text-sm font-semibold tracking-wide ${titleClass}`}>
            Badminton Tournament
          </p>
          <p className={`hidden truncate text-xs sm:block ${subtitleClass}`}>
            Operations console
          </p>
        </div>
      )}
    </div>
  )
}

import { cn } from '../../utils/cn.js'

export function Card({ children, className = '', padded = true }) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] shadow-[var(--card-shadow)]',
        padded && 'p-5 md:p-6',
        className,
      )}
    >
      {children}
    </section>
  )
}

import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '../../utils/cn.js'

const VARIANTS = {
  primary: 'ui-btn-primary',
  secondary: 'ui-btn-secondary',
  outline: 'ui-btn-outline',
  light: 'ui-btn-light',
  ghost: 'ui-btn-ghost',
  gold: 'ui-btn-gold',
  danger: 'ui-btn-danger',
  success: 'ui-btn-success',
}

function hasVisibleLabel(children) {
  if (children == null || children === false) {
    return false
  }

  if (typeof children === 'string' || typeof children === 'number') {
    return String(children).trim().length > 0
  }

  if (Array.isArray(children)) {
    return children.some((child) => hasVisibleLabel(child))
  }

  return true
}

function ButtonInner({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  trailingIcon: TrailingIcon,
  split,
  iconOnly = false,
  className = '',
  children,
}) {
  const labeled = hasVisibleLabel(children)
  const compactIcon = iconOnly || (!labeled && Boolean(Icon))
  const useSplit = split ?? false
  const AsideIcon = TrailingIcon || ChevronRight
  const iconSize = size === 'sm' ? 14 : 16

  return {
    className: cn(
      'ui-btn',
      VARIANTS[variant] || VARIANTS.primary,
      size === 'sm' && 'ui-btn-sm',
      size === 'lg' && 'ui-btn-lg',
      compactIcon && 'ui-btn-icon',
      useSplit && 'ui-btn-split',
      className,
    ),
    content: (
      <>
        <span className="ui-btn-main">
          {Icon ? <Icon size={iconSize} /> : null}
          {children}
          {!useSplit && TrailingIcon ? <TrailingIcon size={iconSize} /> : null}
        </span>
        {useSplit ? (
          <span className="ui-btn-aside" aria-hidden="true">
            <AsideIcon size={size === 'lg' ? 16 : 15} />
          </span>
        ) : null}
      </>
    ),
  }
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  trailingIcon,
  split,
  iconOnly = false,
  className = '',
  type = 'button',
  children,
  ...props
}) {
  const rendered = ButtonInner({
    variant,
    size,
    icon,
    trailingIcon,
    split,
    iconOnly,
    className,
    children,
  })

  return (
    <button type={type} className={rendered.className} {...props}>
      {rendered.content}
    </button>
  )
}

export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  icon,
  trailingIcon,
  split,
  iconOnly = false,
  className = '',
  children,
  ...props
}) {
  const rendered = ButtonInner({
    variant,
    size,
    icon,
    trailingIcon,
    split,
    iconOnly,
    className,
    children,
  })

  return (
    <Link to={to} className={rendered.className} {...props}>
      {rendered.content}
    </Link>
  )
}

export function FormField({
  id,
  label,
  required = false,
  optional = false,
  hint = '',
  error = '',
  className = '',
  children,
}) {
  const errorId = id ? `${id}-error` : undefined
  const hintId = id ? `${id}-hint` : undefined

  return (
    <div className={className}>
      {label ? (
        <label htmlFor={id} className="ui-label">
          {label}
          {required ? (
            <span className="ui-required" aria-hidden="true">
              {' '}
              *
            </span>
          ) : null}
          {optional ? <span className="ui-optional"> (optional)</span> : null}
        </label>
      ) : null}
      {children}
      {hint && !error ? (
        <p id={hintId} className="ui-field-hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="ui-field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function FormSummary({ message }) {
  if (!message) return null

  return (
    <p className="ui-form-summary" role="alert">
      {message}
    </p>
  )
}

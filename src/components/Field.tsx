import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import ErrorMessage from './ErrorMessage'

// Figma "Input": real label above the box, hint under the label, error under the box.
type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> & {
  label: string
  hint?: string
  error?: string
  prefix?: ReactNode
}

export default function Field({ label, hint, error, prefix, className = '', id, ...rest }: Props) {
  const auto = useId()
  const inputId = id || auto
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  return (
    <div className={`field ${className}`.trim()}>
      <label className="field__label" htmlFor={inputId}>
        {label}
      </label>
      {hint && (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      )}
      <div className={`field__box${error ? ' is-error' : ''}`}>
        {prefix && (
          <span className="field__prefix" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
          {...rest}
        />
      </div>
      {error && <ErrorMessage id={errorId} message={error} />}
    </div>
  )
}

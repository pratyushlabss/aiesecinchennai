import { useId, type SelectHTMLAttributes } from 'react'
import ErrorMessage from './ErrorMessage'
import chevron from '../assets/icons/chevron.svg'

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  placeholder: string
  options: { value: string; label: string }[]
  error?: string
}

export default function Select({ label, placeholder, options, error, id, ...rest }: Props) {
  const auto = useId()
  const selectId = id || auto
  const errorId = error ? `${selectId}-error` : undefined
  return (
    <div className="field">
      <label className="field__label" htmlFor={selectId}>
        {label}
      </label>
      <div className={`field__box field__box--select${error ? ' is-error' : ''}`}>
        <select id={selectId} aria-invalid={error ? true : undefined} aria-describedby={errorId} {...rest}>
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <img src={chevron} alt="" width={24} height={24} className="field__chevron" />
      </div>
      {error && <ErrorMessage id={errorId} message={error} />}
    </div>
  )
}

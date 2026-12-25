import { useId, type ReactNode } from 'react'
import ErrorMessage from './ErrorMessage'
import tick from '../assets/icons/tick.svg'

// Figma "Tick box": whole row is the tap target. Never ticked in advance.
type Props = { checked: boolean; onChange: (v: boolean) => void; error?: string; children: ReactNode; name?: string; id?: string }

export default function TickBox({ checked, onChange, error, children, name, id: givenId }: Props) {
  const auto = useId()
  const id = givenId || auto
  const errorId = error ? `${id}-error` : undefined
  return (
    <div className="tickbox">
      <label className={`tickbox__row${error ? ' is-error' : ''}`} htmlFor={id}>
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
        />
        <span className="tickbox__tick" aria-hidden="true">
          <img src={tick} alt="" width={20} height={20} />
        </span>
        <span className="tickbox__text">{children}</span>
      </label>
      {error && <ErrorMessage id={errorId} message={error} />}
    </div>
  )
}

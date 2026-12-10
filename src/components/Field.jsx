import { useId } from 'react'

/** Labelled text input + range slider, kept in sync by the parent. */
export default function Field({
  label, prefix, suffix, value, onChange, onBlur, error,
  slider, inputMode = 'decimal', hint,
}) {
  const id = useId()
  const errId = `${id}-err`
  return (
    <div className="field">
      <div className="field-head">
        <label htmlFor={id}>{label}</label>
        <div className={`input-wrap${error ? ' invalid' : ''}`}>
          {prefix && <span className="affix">{prefix}</span>}
          <input
            id={id}
            type="text"
            inputMode={inputMode}
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errId : undefined}
          />
          {suffix}
        </div>
      </div>
      {slider && (
        <input
          className="slider"
          type="range"
          aria-label={`${label} slider`}
          {...slider}
          style={{ '--pct': `${((slider.value - slider.min) / (slider.max - slider.min)) * 100}%` }}
        />
      )}
      <p id={errId} className={error ? 'msg error' : 'msg'} role={error ? 'alert' : undefined}>
        {error || hint}
      </p>
    </div>
  )
}

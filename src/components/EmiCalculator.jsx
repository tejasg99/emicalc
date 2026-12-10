import { useMemo, useState } from 'react'
import Field from './Field.jsx'
import {
  calculateEmi, validate, parseNumber, formatINR, formatNumber, LIMITS,
} from '../utils/emi.js'

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

export default function EmiCalculator({
  defaultAmount = 500000, defaultRate = 10.5, defaultTenure = 5,
}) {
  const [amount, setAmount] = useState(formatNumber(defaultAmount))
  const [rate, setRate] = useState(String(defaultRate))
  const [tenure, setTenure] = useState(String(defaultTenure))
  const [tenureUnit, setTenureUnit] = useState('years')
  const [touched, setTouched] = useState({})

  const errors = useMemo(
    () => validate({ amount, rate, tenure, tenureUnit }),
    [amount, rate, tenure, tenureUnit],
  )
  const valid = Object.keys(errors).length === 0

  const result = useMemo(() => {
    if (!valid) return null
    const months = parseNumber(tenure) * (tenureUnit === 'years' ? 12 : 1)
    return calculateEmi({
      principal: parseNumber(amount), annualRate: parseNumber(rate), months,
    })
  }, [valid, amount, rate, tenure, tenureUnit])

  const touch = (k) => () => setTouched((t) => ({ ...t, [k]: true }))
  const show = (k) => (touched[k] ? errors[k] : undefined)

  // Format amount with Indian grouping as the user types.
  const onAmount = (raw) => {
    const n = parseNumber(raw)
    setAmount(Number.isNaN(n) || raw.includes('.') ? raw : formatNumber(n))
  }

  const switchUnit = (unit) => {
    if (unit === tenureUnit) return
    const t = parseNumber(tenure)
    if (Number.isInteger(t)) {
      const converted = unit === 'months' ? t * 12 : t / 12
      // Only convert when the result stays a whole number (e.g. 18 months -> keep as is).
      if (Number.isInteger(converted)) setTenure(String(converted))
    }
    setTenureUnit(unit)
  }

  const amountNum = parseNumber(amount)
  const rateNum = parseNumber(rate)
  const tenureNum = parseNumber(tenure)
  const maxTenure = tenureUnit === 'years' ? 30 : 360
  const interestPct = result ? (result.totalInterest / result.totalPayment) * 100 : 0

  return (
    <section className="calc" aria-labelledby="calc-title">
      <div className="panel inputs">
        <h2 id="calc-title">Loan details</h2>

        <Field
          label="Loan amount"
          prefix="₹"
          value={amount}
          onChange={onAmount}
          onBlur={touch('amount')}
          error={show('amount')}
          hint={`${formatINR(LIMITS.amount.min)} – ${formatINR(LIMITS.amount.max)}`}
          inputMode="numeric"
          slider={{
            min: LIMITS.amount.min, max: 10000000, step: 10000,
            value: clamp(amountNum || LIMITS.amount.min, LIMITS.amount.min, 10000000),
            onChange: (e) => setAmount(formatNumber(Number(e.target.value))),
          }}
        />

        <Field
          label="Interest rate (p.a.)"
          suffix={<span className="affix">%</span>}
          value={rate}
          onChange={setRate}
          onBlur={touch('rate')}
          error={show('rate')}
          hint={`${LIMITS.rate.min}% – ${LIMITS.rate.max}%`}
          slider={{
            min: LIMITS.rate.min, max: 30, step: 0.1,
            value: clamp(rateNum || LIMITS.rate.min, LIMITS.rate.min, 30),
            onChange: (e) => setRate(String(Number(e.target.value).toFixed(1)).replace(/\.0$/, '')),
          }}
        />

        <Field
          label="Tenure"
          suffix={
            <div className="seg" role="group" aria-label="Tenure unit">
              {['years', 'months'].map((u) => (
                <button
                  key={u} type="button"
                  className={u === tenureUnit ? 'on' : ''}
                  aria-pressed={u === tenureUnit}
                  onClick={() => switchUnit(u)}
                >
                  {u === 'years' ? 'Yr' : 'Mo'}
                </button>
              ))}
            </div>
          }
          value={tenure}
          onChange={setTenure}
          onBlur={touch('tenure')}
          error={show('tenure')}
          hint={`1 – ${maxTenure} ${tenureUnit}`}
          inputMode="numeric"
          slider={{
            min: 1, max: maxTenure, step: 1,
            value: clamp(Number.isInteger(tenureNum) ? tenureNum : 1, 1, maxTenure),
            onChange: (e) => setTenure(e.target.value),
          }}
        />
      </div>

      <div className="panel results" aria-live="polite">
        <h2>Your repayment</h2>
        {result ? (
          <>
            <p className="label">Monthly EMI</p>
            <p className="emi">{formatINR(result.emi)}</p>

            <div
              className="split" role="img"
              aria-label={`Principal ${(100 - interestPct).toFixed(0)}%, interest ${interestPct.toFixed(0)}%`}
            >
              <span style={{ width: `${100 - interestPct}%` }} />
              <span className="int" style={{ width: `${interestPct}%` }} />
            </div>

            <dl>
              <div><dt><i className="dot p" />Principal</dt><dd>{formatINR(result.principal)}</dd></div>
              <div><dt><i className="dot i" />Total interest</dt><dd>{formatINR(result.totalInterest)}</dd></div>
              <div className="total"><dt>Total payable</dt><dd>{formatINR(result.totalPayment)}</dd></div>
            </dl>
          </>
        ) : (
          <p className="empty">Enter valid loan details to see your EMI and total interest.</p>
        )}
      </div>
    </section>
  )
}

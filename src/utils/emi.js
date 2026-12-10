/**
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *   P = principal, r = monthly rate (annual% / 12 / 100), n = months
 * With a 0% rate the formula degenerates to P / n.
 */
export function calculateEmi({ principal, annualRate, months }) {
  const r = annualRate / 12 / 100
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
  const totalPayment = emi * months
  return {
    emi,
    totalPayment,
    totalInterest: totalPayment - principal,
    principal,
  }
}

export const LIMITS = {
  amount: { min: 10000, max: 100000000 },
  rate: { min: 1, max: 40 },
  tenureMonths: { min: 1, max: 360 },
}

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export const formatINR = (n) => '₹' + inr.format(Math.round(n))
export const formatNumber = (n) => inr.format(n)

/** Strips commas/spaces; returns NaN for empty or malformed input. */
export function parseNumber(raw) {
  const cleaned = String(raw).replace(/[,\s]/g, '')
  if (cleaned === '' || !/^\d*\.?\d*$/.test(cleaned) || cleaned === '.') return NaN
  return Number(cleaned)
}

export function validate({ amount, rate, tenure, tenureUnit }) {
  const errors = {}

  const a = parseNumber(amount)
  if (String(amount).trim() === '') errors.amount = 'Enter a loan amount'
  else if (Number.isNaN(a)) errors.amount = 'Use numbers only'
  else if (a < LIMITS.amount.min) errors.amount = `Minimum is ${formatINR(LIMITS.amount.min)}`
  else if (a > LIMITS.amount.max) errors.amount = `Maximum is ${formatINR(LIMITS.amount.max)}`

  const r = parseNumber(rate)
  if (String(rate).trim() === '') errors.rate = 'Enter an interest rate'
  else if (Number.isNaN(r)) errors.rate = 'Use numbers only'
  else if (r < LIMITS.rate.min || r > LIMITS.rate.max)
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%`

  const t = parseNumber(tenure)
  const unitMax = tenureUnit === 'years' ? LIMITS.tenureMonths.max / 12 : LIMITS.tenureMonths.max
  if (String(tenure).trim() === '') errors.tenure = 'Enter a tenure'
  else if (Number.isNaN(t)) errors.tenure = 'Use numbers only'
  else if (!Number.isInteger(t)) errors.tenure = 'Use a whole number'
  else if (t < 1 || t > unitMax) errors.tenure = `Tenure must be between 1 and ${unitMax} ${tenureUnit}`

  return errors
}

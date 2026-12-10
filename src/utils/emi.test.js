import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calculateEmi, validate, parseNumber } from './emi.js'

test('standard EMI: 10L @ 10% for 20y', () => {
  const { emi } = calculateEmi({ principal: 1000000, annualRate: 10, months: 240 })
  assert.equal(Math.round(emi), 9650)
})

test('zero rate splits principal evenly', () => {
  const { emi, totalInterest } = calculateEmi({ principal: 120000, annualRate: 0, months: 12 })
  assert.equal(emi, 10000)
  assert.equal(totalInterest, 0)
})

test('parseNumber handles commas and junk', () => {
  assert.equal(parseNumber('5,00,000'), 500000)
  assert.ok(Number.isNaN(parseNumber('abc')))
  assert.ok(Number.isNaN(parseNumber('')))
})

test('validate flags bad input', () => {
  const e = validate({ amount: '100', rate: '99', tenure: '2.5', tenureUnit: 'years' })
  assert.ok(e.amount && e.rate && e.tenure)
  assert.deepEqual(validate({ amount: '500000', rate: '9.5', tenure: '5', tenureUnit: 'years' }), {})
})

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  formatDisplayDate,
  formatDisplayTime,
  fromDateOnlyValue,
  isValidTimeValue,
  toDateOnlyValue,
  toTimeValue,
} from '../src/utils/dates.js'

describe('date and time helpers', () => {
  test('keeps date-only values on the same calendar day', () => {
    const date = fromDateOnlyValue('2026-12-30T00:00:00.000Z')
    assert.equal(toDateOnlyValue(date), '2026-12-30')
    assert.equal(formatDisplayDate('2026-12-30T00:00:00.000Z'), '30 Dec 2026')
  })

  test('accepts any valid hour and minute', () => {
    assert.equal(isValidTimeValue('09:07'), true)
    assert.equal(isValidTimeValue('14:37'), true)
    assert.equal(isValidTimeValue('23:59'), true)
    assert.equal(isValidTimeValue('24:00'), false)
    assert.equal(toTimeValue(fromDateOnlyValue('2026-12-30')), '00:00')
    assert.equal(formatDisplayTime('14:37'), '2:37 PM')
    assert.equal(formatDisplayTime('09:07'), '9:07 AM')
  })
})

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { qualificationStatusLabel } from '../src/utils/qualification.js'

describe('qualification helpers', () => {
  test('labels every manual qualification status', () => {
    assert.equal(qualificationStatusLabel('pending'), 'Pending')
    assert.equal(qualificationStatusLabel('qualified'), 'Qualified')
    assert.equal(qualificationStatusLabel('eliminated'), 'Eliminated')
    assert.equal(qualificationStatusLabel('withdrawn'), 'Withdrawn')
  })
})

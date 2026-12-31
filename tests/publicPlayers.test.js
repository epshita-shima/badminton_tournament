import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { formatWinPercentage, matchResultLabel, participationLabel } from '../src/utils/publicPlayers.js'

describe('public player helpers', () => {
  test('shows win percentage only when reliable data exists', () => {
    assert.equal(formatWinPercentage(null), '—')
    assert.equal(formatWinPercentage(100), '100%')
  })

  test('does not treat unfinished matches as wins or losses', () => {
    assert.equal(matchResultLabel(null, 'live'), 'Live')
    assert.equal(matchResultLabel(null, 'scheduled'), 'Pending')
    assert.equal(matchResultLabel('Win', 'completed'), 'Win')
    assert.equal(matchResultLabel('Loss', 'completed'), 'Loss')
  })

  test('labels tournament participation status', () => {
    assert.equal(participationLabel('registered'), 'Registered')
  })
})

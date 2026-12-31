import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { setDisplayStatus, setResultLine } from '../src/utils/scoring.js'

describe('set result labels', () => {
  test('identifies an auto-awarded third set without inventing a rally score line', () => {
    const game = {
      gameNumber: 3,
      status: 'completed',
      teamAScore: 15,
      teamBScore: 0,
      autoAwarded: true,
    }

    assert.equal(setDisplayStatus(game), 'Auto-awarded (15–0)')
    assert.equal(setResultLine(game, 'Award A', 'Award B'), 'Set 03: Auto-awarded (15–0)')
  })
})

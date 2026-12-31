import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  manOfTheTournamentEmptyCopy,
  manOfTheTournamentPlayerPath,
  manOfTheTournamentTitle,
} from '../src/utils/manOfTheTournament.js'

describe('man of the tournament labels', () => {
  test('uses a provisional title before tournament completion', () => {
    assert.equal(
      manOfTheTournamentTitle({ awardState: 'provisional', isTie: false }),
      'CURRENT TOP SCORER',
    )
    assert.equal(
      manOfTheTournamentTitle({ awardState: 'provisional', isTie: true }),
      'CURRENT TOP SCORERS',
    )
  })

  test('uses the final award title only after completion', () => {
    assert.equal(
      manOfTheTournamentTitle({ awardState: 'final', isTie: false }),
      'MAN OF THE TOURNAMENT',
    )
    assert.equal(
      manOfTheTournamentTitle({ awardState: 'final', isTie: true }),
      'JOINT MAN OF THE TOURNAMENT',
    )
  })

  test('links award names to the public player profile', () => {
    assert.equal(manOfTheTournamentPlayerPath('abc123'), '/players/abc123')
  })

  test('returns empty-state copy when no valid points exist', () => {
    assert.equal(manOfTheTournamentTitle({ awardState: 'empty' }), '')
    assert.equal(
      manOfTheTournamentEmptyCopy({ tournamentStatus: 'ongoing' }).title,
      'No current top scorer yet',
    )
    assert.equal(
      manOfTheTournamentEmptyCopy({ tournamentStatus: 'completed' }).title,
      'No Man of the Tournament',
    )
  })
})

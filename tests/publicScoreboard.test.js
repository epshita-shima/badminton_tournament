import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { formatWeekday } from '../src/utils/dates.js'
import {
  playerPointEvents,
  playerRallyIndicators,
  playingPerformance,
  pointGridSize,
  scoringRuleSummary,
  currentSetWinnerTeamId,
  teamResultLabel,
  teamWonCurrentSet,
  teamWonMatch,
  winnerTeamName,
} from '../src/utils/publicScoreboard.js'

describe('public scoreboard helpers', () => {
  test('derives the weekday from a date-only match value', () => {
    assert.equal(formatWeekday('2027-01-01'), 'Friday')
  })

  test('calculates playing performance from player and team points', () => {
    assert.equal(playingPerformance(12, 15), 80)
    assert.equal(playingPerformance(3, 15), 20)
    assert.equal(playingPerformance(4, 0), null)
  })

  test('keeps only the selected player scoring events in history order', () => {
    const history = [
      { id: '1', playerId: 'p1' },
      { id: '2', playerId: 'p2' },
      { id: '3', playerId: 'p1' },
    ]
    assert.deepEqual(
      playerPointEvents(history, 'p1').map((event) => event.id),
      ['1', '3'],
    )
  })

  test('builds chronological 1/0 rally indicators for each player', () => {
    const history = [
      { id: '1', playerId: 'p1' },
      { id: '2', playerId: 'p2' },
      { id: '3', playerId: 'p1' },
      { id: '4', playerId: 'p3' },
    ]
    assert.deepEqual(playerRallyIndicators(history, 'p1'), [1, 0, 1, 0])
    assert.deepEqual(playerRallyIndicators(history, 'p2'), [0, 1, 0, 0])
    assert.equal(playerRallyIndicators(history, 'p1').filter((value) => value === 1).length, 2)
  })

  test('sizes the point grid from tournament scoring configuration', () => {
    assert.equal(pointGridSize({ maximumPoints: 15, pointsPerGame: 15 }, 4), 15)
    assert.equal(pointGridSize({ pointsPerGame: 15 }, 2), 15)
  })

  test('uses the backend winner for completed team results', () => {
    const scoreboard = {
      match: { status: 'completed', winnerTeamId: 'team-a' },
      teamA: { id: 'team-a', name: 'Tigers' },
      teamB: { id: 'team-b', name: 'Warriors' },
    }
    assert.equal(teamResultLabel(scoreboard, scoreboard.teamA), 'RESULT: WIN')
    assert.equal(teamResultLabel(scoreboard, scoreboard.teamB), 'RESULT: LOSS')
    assert.equal(winnerTeamName(scoreboard), 'Tigers')
    assert.equal(teamWonMatch(scoreboard, scoreboard.teamA), true)
    assert.equal(teamWonMatch(scoreboard, scoreboard.teamB), false)
    assert.equal(teamResultLabel({ match: { status: 'live' } }, scoreboard.teamA), 'LIVE')
  })

  test('identifies a completed set winner without treating a live set as won', () => {
    const completedSet = {
      teamA: { id: 'team-a', name: 'Tigers' },
      teamB: { id: 'team-b', name: 'Warriors' },
      currentGame: { status: 'completed', winnerTeamId: 'team-b' },
    }
    const liveSet = {
      ...completedSet,
      currentGame: { status: 'live', winnerTeamId: null },
    }

    assert.equal(currentSetWinnerTeamId(completedSet), 'team-b')
    assert.equal(teamWonCurrentSet(completedSet, completedSet.teamB), true)
    assert.equal(teamWonCurrentSet(completedSet, completedSet.teamA), false)
    assert.equal(currentSetWinnerTeamId(liveSet), '')
    assert.equal(teamWonCurrentSet(liveSet, liveSet.teamB), false)
  })

  test('builds the scoring rule summary from tournament configuration', () => {
    assert.equal(
      scoringRuleSummary({ bestOf: 3, pointsPerGame: 15, winByTwo: false, winBy: 1, maximumPoints: 15 }),
      'Best of 3 · First to 15 · Set ends at 15',
    )
  })
})

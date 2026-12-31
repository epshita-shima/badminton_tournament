import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  canOpenLiveScoring,
  completedSetCount,
  createClientEventId,
  formatSetNumber,
  gameScoreLine,
  leadingLabel,
  matchPointsForTeam,
  matchWinnerName,
  setResultLine,
  currentSetStatusLabel,
  setStatusLabel,
} from '../src/utils/scoring.js'
import {
  isPublicScoreboard,
  isSameMatchScoreboard,
  shouldApplyRefetch,
  shouldApplyScoreboard,
} from '../src/utils/scoreboardSync.js'

describe('frontend scoring helpers', () => {
  test('creates unique client event ids for retry protection', () => {
    const first = createClientEventId()
    const second = createClientEventId()
    assert.equal(typeof first, 'string')
    assert.notEqual(first, second)
  })

  test('describes the leading team from backend scoreboard data', () => {
    assert.equal(
      leadingLabel({
        teamA: { name: 'Falcons', currentScore: 8, leading: true },
        teamB: { name: 'Hawks', currentScore: 6, leading: false },
      }),
      'Falcons is leading',
    )
    assert.equal(
      leadingLabel({
        teamA: { name: 'Falcons', currentScore: 7 },
        teamB: { name: 'Hawks', currentScore: 7 },
      }),
      'Scores are level',
    )
  })

  test('allows live scoring only for authorized roles', () => {
    const match = { assignedScorekeeperId: 'sk-1' }
    assert.equal(canOpenLiveScoring({ id: 'admin', role: 'super_admin' }, match), true)
    assert.equal(canOpenLiveScoring({ id: 'sk-1', role: 'scorekeeper' }, match), true)
    assert.equal(canOpenLiveScoring({ id: 'sk-2', role: 'scorekeeper' }, { id: 'match-2' }), true)
    assert.equal(canOpenLiveScoring({ id: 'viewer', role: 'viewer' }, match), false)
  })

  test('keeps match winner separate from completed-set totals', () => {
    const scoreboard = {
      match: {
        status: 'completed',
        winnerTeamId: 'team-b',
        teamATotalPoints: 41,
        teamBTotalPoints: 42,
        teamAMatchPoints: 0,
        teamBMatchPoints: 3,
      },
      teamA: { id: 'team-a', name: 'Falcons', gamesWon: 1 },
      teamB: { id: 'team-b', name: 'Hawks', gamesWon: 2 },
      games: [
        { gameNumber: 1, status: 'completed', teamAScore: 13, teamBScore: 15 },
        { gameNumber: 2, status: 'completed', teamAScore: 15, teamBScore: 12 },
        { gameNumber: 3, status: 'completed', teamAScore: 13, teamBScore: 15 },
      ],
    }
    assert.equal(matchWinnerName(scoreboard), 'Hawks')
    assert.equal(completedSetCount(scoreboard), 3)
    assert.equal(scoreboard.teamA.gamesWon, 1)
    assert.equal(scoreboard.teamB.gamesWon, 2)
    assert.equal(scoreboard.match.teamATotalPoints, 41)
    assert.equal(scoreboard.match.teamBTotalPoints, 42)
    assert.equal(matchPointsForTeam(scoreboard, 'team-a'), 0)
    assert.equal(matchPointsForTeam(scoreboard, 'team-b'), 3)
  })

  test('formats set scores from the backend payload', () => {
    assert.equal(gameScoreLine([]), 'No sets scheduled')
    assert.equal(formatSetNumber(1), 'Set 01')
    assert.equal(setStatusLabel('not_required'), 'Not required')
    assert.equal(currentSetStatusLabel('completed'), 'Set Completed')
    assert.equal(currentSetStatusLabel('live'), 'Live')
    assert.equal(
      gameScoreLine([
        { gameNumber: 1, teamAScore: 15, teamBScore: 11 },
        { gameNumber: 2, teamAScore: 8, teamBScore: 7 },
      ]),
      'Set 01 15–11 · Set 02 8–7',
    )
    assert.equal(
      setResultLine({ gameNumber: 3, teamAScore: 0, teamBScore: 0, status: 'ready' }, 'Falcons', 'Hawks'),
      'Set 03: Falcons 0–0 Hawks — Ready',
    )
  })

  test('ignores socket events for a different match', () => {
    assert.equal(isSameMatchScoreboard({ match: { id: 'match-a' } }, 'match-a'), true)
    assert.equal(isSameMatchScoreboard({ match: { id: 'match-a' } }, 'match-b'), false)
  })

  test('does not overwrite a newer socket scoreboard with a stale refetch', () => {
    const current = {
      match: { id: 'match-a' },
      publishedAt: '2026-12-28T04:10:00.000Z',
    }
    const stale = {
      match: { id: 'match-a' },
      publishedAt: '2026-12-28T04:09:00.000Z',
    }

    assert.equal(shouldApplyScoreboard(current, stale), false)
    assert.equal(
      shouldApplyRefetch(current, { match: { id: 'match-a' } }, { socketRevision: 2, revisionAtStart: 1 }),
      false,
    )
  })

  test('treats only public scoreboard payloads as viewer updates', () => {
    assert.equal(isPublicScoreboard({ publicView: true, permissions: { canScore: false } }), true)
    assert.equal(isPublicScoreboard({ permissions: { canScore: false, canUndo: true } }), false)
  })
})

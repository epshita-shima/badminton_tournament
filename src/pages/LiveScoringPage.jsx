import { useCallback, useMemo, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { LiveScoreboard } from '../components/scoring/LiveScoreboard.jsx'
import { FormField } from '../components/common/FormField.jsx'
import { completedSetCount, matchPointsForTeam, matchWinnerName } from '../utils/scoring.js'
import { useAuth } from '../hooks/useAuth.js'
import { useMatchScoreSocket } from '../hooks/useMatchScoreSocket.js'
import {
  useCorrectPointMutation,
  useGetMatchScoreboardQuery,
  useRecordPointMutation,
  useStartMatchScoringMutation,
  useStartNextGameMutation,
  useUndoLastPointMutation,
  scoringApi,
} from '../features/scoring/scoringApi.js'
import { createClientEventId } from '../utils/scoring.js'
import { isPublicScoreboard, shouldApplyRefetch, shouldApplyScoreboard } from '../utils/scoreboardSync.js'
import { getRequestErrorMessage, showConfirmAlert, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

function playerButtons(team, side) {
  return (team?.players || []).map((player, index) => ({
    teamId: team.id,
    playerId: player.id,
    label: `${side} Player ${index + 1} – +1 Point`,
    name: player.name,
  }))
}

export function LiveScoringPage() {
  const { matchId } = useParams()
  const dispatch = useDispatch()
  const { accessToken } = useAuth()
  const { data, isLoading, isError, refetch } = useGetMatchScoreboardQuery(matchId)
  const [liveState, setLiveState] = useState({ matchId, scoreboard: null })
  const scoreboardRef = useRef(null)
  const socketRevisionRef = useRef(0)
  const liveScoreboard = liveState.matchId === matchId ? liveState.scoreboard : null
  const scoreboard = liveScoreboard || data?.scoreboard || null
  const [actionError, setActionError] = useState('')
  const [correctionEventId, setCorrectionEventId] = useState('')
  const [correctionPlayerId, setCorrectionPlayerId] = useState('')
  const [correctionReason, setCorrectionReason] = useState('')
  const [correctionErrors, setCorrectionErrors] = useState({ player: '', reason: '' })
  const [startMatchScoring, startState] = useStartMatchScoringMutation()
  const [startNextGame, nextGameState] = useStartNextGameMutation()
  const [recordPoint, pointState] = useRecordPointMutation()
  const [undoLastPoint, undoState] = useUndoLastPointMutation()
  const [correctPoint, correctState] = useCorrectPointMutation()

  const pending =
    startState.isLoading ||
    nextGameState.isLoading ||
    pointState.isLoading ||
    undoState.isLoading ||
    correctState.isLoading

  const commitScoreboard = useCallback(
    (nextScoreboard) => {
      const currentScoreboard =
        scoreboardRef.current?.match?.id === matchId ? scoreboardRef.current : null
      if (!shouldApplyScoreboard(currentScoreboard, nextScoreboard)) {
        return
      }
      if (String(nextScoreboard.match.id) !== String(matchId)) {
        return
      }
      if (isPublicScoreboard(nextScoreboard)) {
        return
      }

      scoreboardRef.current = nextScoreboard
      setLiveState({ matchId, scoreboard: nextScoreboard })
      try {
        dispatch(
          scoringApi.util.updateQueryData('getMatchScoreboard', matchId, (draft) => {
            draft.scoreboard = nextScoreboard
          }),
        )
      } catch {
        // The scoreboard query cache may not exist yet.
      }
    },
    [dispatch, matchId],
  )

  const handleSocketScoreboard = useCallback(async () => {
    socketRevisionRef.current += 1
    const revisionAtStart = socketRevisionRef.current
    const result = await refetch()
    const nextScoreboard = result.data?.scoreboard
    if (
      nextScoreboard &&
      shouldApplyRefetch(scoreboardRef.current, nextScoreboard, {
        socketRevision: socketRevisionRef.current,
        revisionAtStart,
      })
    ) {
      commitScoreboard(nextScoreboard)
    }
  }, [commitScoreboard, refetch])

  const handleReconnect = useCallback(async () => {
    const revisionAtStart = socketRevisionRef.current
    const result = await refetch()
    const nextScoreboard = result.data?.scoreboard
    const currentScoreboard =
      scoreboardRef.current?.match?.id === matchId ? scoreboardRef.current : null
    if (
      nextScoreboard &&
      shouldApplyRefetch(currentScoreboard, nextScoreboard, {
        socketRevision: socketRevisionRef.current,
        revisionAtStart,
      })
    ) {
      commitScoreboard(nextScoreboard)
    }
  }, [commitScoreboard, matchId, refetch])

  useMatchScoreSocket(matchId, {
    token: accessToken,
    onScoreboard: handleSocketScoreboard,
    onReconnect: handleReconnect,
  })

  const scoringButtons = useMemo(
    () => [...playerButtons(scoreboard?.teamA, 'Team A'), ...playerButtons(scoreboard?.teamB, 'Team B')],
    [scoreboard],
  )

  const correctionPlayers = useMemo(
    () => [
      ...(scoreboard?.teamA?.players || []).map((player) => ({
        ...player,
        teamId: scoreboard.teamA.id,
        teamName: scoreboard.teamA.name,
      })),
      ...(scoreboard?.teamB?.players || []).map((player) => ({
        ...player,
        teamId: scoreboard.teamB.id,
        teamName: scoreboard.teamB.name,
      })),
    ],
    [scoreboard],
  )

  async function applyScoreboard(resultPromise, successTitle) {
    setActionError('')
    try {
      const result = await resultPromise.unwrap()
      commitScoreboard(result.scoreboard)
      if (successTitle) {
        await showSuccessAlert({ title: successTitle, message: 'The official scoreboard has been updated.' })
      }
    } catch (error) {
      const message = getRequestErrorMessage(error, 'Unable to update the scoreboard.')
      setActionError(message)
      await showErrorAlert({ title: 'Scoring request failed', message })
    }
  }

  async function handleStart() {
    const confirmation = await showConfirmAlert({
      title: 'Start live scoring?',
      message: 'Set 01 will open and this match will move to Live.',
      confirmButtonText: 'Start Scoring',
    })
    if (!confirmation.isConfirmed) return
    await applyScoreboard(startMatchScoring(matchId), 'Match started')
  }

  async function handleNextGame() {
    const confirmation = await showConfirmAlert({
      title: 'Start the next set?',
      message: 'The completed set will stay in history, and the next set will open at 0–0.',
      confirmButtonText: 'Next Set',
    })
    if (!confirmation.isConfirmed) return
    await applyScoreboard(startNextGame(matchId), 'Next game started')
  }

  async function handlePoint(button) {
    if (pending || !scoreboard?.permissions?.canScore) return
    await applyScoreboard(
      recordPoint({
        matchId,
        teamId: button.teamId,
        playerId: button.playerId,
        clientEventId: createClientEventId(),
      }),
    )
  }

  async function handleUndo() {
    const confirmation = await showConfirmAlert({
      title: 'Undo the last point?',
      message: 'The original scoring event will stay in the audit history, and a reversal record will be added.',
      confirmButtonText: 'Undo Last Point',
    })
    if (!confirmation.isConfirmed) return
    await applyScoreboard(
      undoLastPoint({ matchId, clientEventId: createClientEventId() }),
      'Last point undone',
    )
  }

  async function handleCorrect() {
    const selectedPlayer = correctionPlayers.find((player) => player.id === correctionPlayerId)
    const nextErrors = {
      player: selectedPlayer ? '' : 'Select the correct player.',
      reason: correctionReason.trim() ? '' : 'Enter a correction reason.',
    }
    if (nextErrors.player || nextErrors.reason) {
      setCorrectionErrors(nextErrors)
      setActionError('Select the correct player and enter a correction reason.')
      return
    }
    setCorrectionErrors({ player: '', reason: '' })

    const confirmation = await showConfirmAlert({
      title: 'Correct this point?',
      message: `The original event will be preserved and replaced with a point for ${selectedPlayer.name}.`,
      confirmButtonText: 'Save Correction',
    })
    if (!confirmation.isConfirmed) return

    await applyScoreboard(
      correctPoint({
        matchId,
        eventId: correctionEventId || scoreboard.lastActiveEvent?.id,
        teamId: selectedPlayer.teamId,
        playerId: selectedPlayer.id,
        correctionReason: correctionReason.trim(),
        clientEventId: createClientEventId(),
      }),
      'Point corrected',
    )
    setCorrectionReason('')
  }

  if (isLoading && !scoreboard) return <p className="ui-loading">Loading live scoring...</p>
  if ((isError && !scoreboard) || !scoreboard) {
    return <p className="text-sm text-[var(--error)]">Unable to load live scoring for this match.</p>
  }

  const setCompleted =
    scoreboard.currentGame?.status === 'completed' &&
    scoreboard.match.status === 'live' &&
    scoreboard.permissions.canStartNextGame
  const lastCompletedGame = [...scoreboard.games].reverse().find((game) => game.status === 'completed')

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live Scoring"
        title="Live Scoring"
        description={`${scoreboard.match.matchCode}. Official scoring is recorded by the backend. This page only submits scoring events.`}
        actions={
          <>
            <ButtonLink to={`/matches/${matchId}`} variant="light" icon={ArrowLeft}>
              Back to Match Details
            </ButtonLink>
            <ButtonLink to={`/live-scoreboard/${matchId}`} variant="secondary">
              Viewer scoreboard
            </ButtonLink>
          </>
        }
      />

      {actionError && <p className="text-sm text-[var(--error)]">{actionError}</p>}
      {pending && <p className="ui-loading">Saving scoring event...</p>}

      {setCompleted && lastCompletedGame && (
        <Card>
          <p className="text-sm font-semibold text-[var(--highlight-text)]">Set Completed</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Set {String(lastCompletedGame.gameNumber).padStart(2, '0')} finished {lastCompletedGame.teamAScore}–{lastCompletedGame.teamBScore}.
            The final score stays on the board until Next Set is started.
          </p>
        </Card>
      )}

      {completedSetCount(scoreboard) > 0 && scoreboard.match.status !== 'completed' && (
        <Card>
          <p className="text-sm font-semibold">Total Rally Points</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {scoreboard.teamA.name} {scoreboard.match.teamATotalPoints ?? 0} · {scoreboard.teamB.name}{' '}
            {scoreboard.match.teamBTotalPoints ?? 0}. Totals include completed sets only.
          </p>
        </Card>
      )}

      {scoreboard.match.status === 'completed' && (
        <Card>
          <p className="text-sm font-semibold text-[var(--success)]">Match Completed</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Match winner: {matchWinnerName(scoreboard)}. Sets {scoreboard.teamA.gamesWon}–
            {scoreboard.teamB.gamesWon}. Match points: {scoreboard.teamA.name}{' '}
            {matchPointsForTeam(scoreboard, scoreboard.teamA.id)} · {scoreboard.teamB.name}{' '}
            {matchPointsForTeam(scoreboard, scoreboard.teamB.id)}. Total rally points:{' '}
            {scoreboard.teamA.name} {scoreboard.match.teamATotalPoints ?? 0} · {scoreboard.teamB.name}{' '}
            {scoreboard.match.teamBTotalPoints ?? 0}. Further normal scoring is closed.
          </p>
        </Card>
      )}

      <LiveScoreboard scoreboard={scoreboard} />

      <Card>
        <p className="text-sm font-semibold">Scoring controls</p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Select the player who won the rally. Individual points cannot be edited manually.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {scoringButtons.map((button) => (
            <Button
              key={button.playerId}
              type="button"
              className="score-action"
              disabled={pending || !scoreboard.permissions.canScore}
              onClick={() => handlePoint(button)}
            >
              {button.label}
              <span className="sr-only">{button.name}</span>
            </Button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {scoreboard.permissions.canStart && (
            <Button type="button" variant="gold" disabled={pending} onClick={handleStart}>
              Start Scoring
            </Button>
          )}
          {scoreboard.permissions.canStartNextGame && (
            <Button type="button" variant="gold" disabled={pending} onClick={handleNextGame}>
              Next Set
            </Button>
          )}
          {scoreboard.permissions.canUndo && (
            <Button type="button" variant="secondary" disabled={pending} onClick={handleUndo}>
              Undo Last Point
            </Button>
          )}
        </div>
      </Card>

      {scoreboard.permissions.canCorrect && (
        <Card>
          <p className="text-sm font-semibold">Admin correction</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Preserve the original event, reverse it, and record the correct player with a reason.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <FormField id="correction-event" label="Event" required>
              <select
                id="correction-event"
                className="ui-select"
                value={correctionEventId || scoreboard.lastActiveEvent?.id || ''}
                onChange={(event) => setCorrectionEventId(event.target.value)}
              >
                {(scoreboard.activeEvents || []).map((event) => {
                  const player = correctionPlayers.find((item) => item.id === event.playerId)
                  return (
                    <option key={event.id} value={event.id}>
                      {event.eventType} · {player?.name || event.playerId}
                    </option>
                  )
                })}
              </select>
            </FormField>
            <FormField id="correction-player" label="Correct player" required error={correctionErrors.player}>
              <select
                id="correction-player"
                className="ui-select"
                value={correctionPlayerId}
                aria-invalid={Boolean(correctionErrors.player) || undefined}
                onChange={(event) => {
                  setCorrectionPlayerId(event.target.value)
                  setCorrectionErrors((current) => ({ ...current, player: '' }))
                  setActionError('')
                }}
              >
                <option value="">Select player</option>
                {correctionPlayers.map((player) => (
                  <option key={player.id} value={player.id}>
                    {player.teamName} · {player.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <FormField
            id="correction-reason"
            label="Correction reason"
            required
            error={correctionErrors.reason}
            className="mt-4"
          >
            <input
              id="correction-reason"
              className="ui-input"
              value={correctionReason}
              maxLength={500}
              aria-invalid={Boolean(correctionErrors.reason) || undefined}
              onChange={(event) => {
                setCorrectionReason(event.target.value)
                setCorrectionErrors((current) => ({ ...current, reason: '' }))
                setActionError('')
              }}
              placeholder="Explain the scoring mistake"
            />
          </FormField>
          <div className="mt-4">
            <Button type="button" variant="gold" disabled={pending} onClick={handleCorrect}>
              {correctState.isLoading ? 'Saving correction...' : 'Correct Point'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}

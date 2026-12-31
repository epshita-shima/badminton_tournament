import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { MatchStatusBadge } from '../components/matches/MatchStatusBadge.jsx'
import { TeamLeaderBadge } from '../components/teams/TeamLeaderBadge.jsx'
import { PlayerAvatar } from '../components/players/PlayerAvatar.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { AssignMatchModal } from '../components/matches/AssignMatchModal.jsx'
import { useCancelMatchMutation, useGetMatchQuery, useUpdateMatchStatusMutation } from '../features/matches/matchApi.js'
import { useGetMatchScoreboardQuery } from '../features/scoring/scoringApi.js'
import { canManageTournaments } from '../utils/authz.js'
import { formatDisplayDate, formatDisplayTime } from '../utils/dates.js'
import { canAssignMatch, canEditMatch, matchCourtLabel, matchScorekeeperLabel } from '../utils/matches.js'
import { canOpenLiveScoring, completedSetCount, formatSetNumber, matchPointsForTeam, matchWinnerName, setResultLine } from '../utils/scoring.js'
import { isTeamLeader } from '../utils/teamLeader.js'
import { getRequestErrorMessage, showConfirmAlert, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'
import { canOpenConsolePath } from '../utils/navigationMeta.js'

function TeamPanel({ label, team }) {
  return (
    <Card>
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">{label}</p>
      <h2 className="mt-2 text-lg font-semibold">{team?.name || '—'}</h2>
      <div className="mt-4 space-y-3">
        {(team?.players || []).map((player) => (
          <div key={player.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] px-3 py-2">
            <PlayerAvatar player={player} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{player.name}</p>
                {isTeamLeader(team, player) && <TeamLeaderBadge />}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

export function MatchDetailsPage() {
  const { matchId } = useParams()
  const { user } = useAuth()
  const canManage = canManageTournaments(user?.role)
  const { data, isLoading, isError } = useGetMatchQuery(matchId)
  const { data: scoreboardData } = useGetMatchScoreboardQuery(matchId, { skip: !matchId })
  const [updateMatchStatus] = useUpdateMatchStatusMutation()
  const [cancelMatch] = useCancelMatchMutation()
  const match = data?.match
  const scoreboard = scoreboardData?.scoreboard
  const [assignOpen, setAssignOpen] = useState(false)

  if (isLoading) return <p className="ui-loading">Loading match...</p>
  if (isError || !match) return <p className="text-sm text-[var(--error)]">Unable to load this match.</p>

  async function handleReady() {
    const confirmation = await showConfirmAlert({
      title: 'Mark match as ready?',
      message: `${match.matchCode} will move from Scheduled to Ready.`,
      confirmButtonText: 'Mark Ready',
    })
    if (!confirmation.isConfirmed) return

    try {
      await updateMatchStatus({ matchId: match.id, status: 'ready' }).unwrap()
      await showSuccessAlert({ title: 'Match updated', message: `${match.matchCode} is now Ready.` })
    } catch (error) {
      await showErrorAlert({ title: 'Unable to update match', message: getRequestErrorMessage(error, 'Unable to update match.') })
    }
  }

  async function handleCancel() {
    const confirmation = await showConfirmAlert({
      title: 'Cancel this match?',
      message: `${match.matchCode} will be cancelled and kept in match history.`,
      confirmButtonText: 'Cancel Match',
    })
    if (!confirmation.isConfirmed) return

    try {
      await cancelMatch(match.id).unwrap()
      await showSuccessAlert({ title: 'Match cancelled', message: `${match.matchCode} remains in match history.` })
    } catch (error) {
      await showErrorAlert({ title: 'Unable to cancel match', message: getRequestErrorMessage(error, 'Unable to cancel match.') })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Matches"
        title={match.matchCode}
        description={`${match.tournamentName} · ${match.teamA?.name || 'Team A'} vs ${match.teamB?.name || 'Team B'}`}
        actions={
          <>
            <ButtonLink
              to={canOpenConsolePath(user?.role, '/matches') ? '/matches' : '/live'}
              variant="light"
              icon={ArrowLeft}
            >
              {canOpenConsolePath(user?.role, '/matches') ? 'Back to Matches' : 'Back to Live Scoreboard'}
            </ButtonLink>
            {canManage && canEditMatch(match) && (
              <ButtonLink to={`/matches/${match.id}/edit`} icon={Pencil}>Edit Match</ButtonLink>
            )}
            {canManage && match.status === 'scheduled' && (
              <Button type="button" variant="gold" onClick={handleReady}>Mark Ready</Button>
            )}
            {canManage && canAssignMatch(match) && (
              <Button type="button" variant="gold" onClick={() => setAssignOpen(true)}>
                {match.courtId ? 'Change Assignment' : 'Assign Court'}
              </Button>
            )}
            {canManage && ['scheduled', 'ready'].includes(match.status) && (
              <Button type="button" variant="danger" onClick={handleCancel}>Cancel Match</Button>
            )}
            {canOpenLiveScoring(user, match) && (
              <ButtonLink to={`/matches/${match.id}/live`} variant="gold">Live Scoring</ButtonLink>
            )}
            <ButtonLink to={`/live-scoreboard/${match.id}`} variant="secondary">Viewer Scoreboard</ButtonLink>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">Tournament</p>
          <p className="mt-2 font-semibold">{match.tournamentName}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">Status</p>
          <div className="mt-2"><MatchStatusBadge status={match.status} /></div>
        </Card>
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">Match Date</p>
          <p className="mt-2 font-semibold">{formatDisplayDate(match.matchDate)}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">Start Time</p>
          <p className="mt-2 font-semibold">{formatDisplayTime(match.startTime)}</p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TeamPanel label="Team A" team={match.teamA} />
        <TeamPanel label="Team B" team={match.teamB} />
      </div>

      <Card>
        <p className="text-sm font-semibold">Match Notes</p>
        <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{match.notes || 'No notes added.'}</p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">Court</p>
          <p className="mt-2 font-semibold">{match.court ? matchCourtLabel(match) : 'Not assigned'}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">Scorekeeper</p>
          <p className="mt-2 font-semibold">{match.assignedScorekeeper ? matchScorekeeperLabel(match) : 'Not assigned'}</p>
          {match.assignedScorekeeper?.email && (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{match.assignedScorekeeper.email}</p>
          )}
        </Card>
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">Live Score</p>
          <p className="mt-2 font-semibold">
            {scoreboard
              ? `${scoreboard.teamA.currentScore} – ${scoreboard.teamB.currentScore}`
              : 'Scoring has not started'}
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {scoreboard?.currentGame ? formatSetNumber(scoreboard.currentGame.gameNumber) : 'No current set'}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">Set Results</p>
          <div className="mt-2 space-y-1 text-sm font-semibold">
            {scoreboard?.games?.length
              ? scoreboard.games.map((game) => (
                  <p key={game.id || game.gameNumber}>{setResultLine(game, scoreboard.teamA?.name, scoreboard.teamB?.name)}</p>
                ))
              : 'Available after the match is created'}
          </div>
          {scoreboard && (
            <div className="mt-3 space-y-1 text-sm text-[var(--text-secondary)]">
              <p>
                Sets won: {scoreboard.teamA?.name || 'Team A'} {scoreboard.teamA?.gamesWon ?? 0} ·{' '}
                {scoreboard.teamB?.name || 'Team B'} {scoreboard.teamB?.gamesWon ?? 0}
              </p>
              {completedSetCount(scoreboard) > 0 && (
                <>
                  <p>
                    {scoreboard.teamA?.name || 'Team A'} total rally points: {scoreboard.match.teamATotalPoints ?? 0}
                  </p>
                  <p>
                    {scoreboard.teamB?.name || 'Team B'} total rally points: {scoreboard.match.teamBTotalPoints ?? 0}
                  </p>
                </>
              )}
              {scoreboard.match?.status === 'completed' && matchWinnerName(scoreboard) && (
                <>
                  <p className="font-semibold text-[var(--success)]">Match winner: {matchWinnerName(scoreboard)}</p>
                  <p>
                    Match points: {scoreboard.teamA?.name || 'Team A'} {matchPointsForTeam(scoreboard, scoreboard.teamA?.id)} ·{' '}
                    {scoreboard.teamB?.name || 'Team B'} {matchPointsForTeam(scoreboard, scoreboard.teamB?.id)}
                  </p>
                </>
              )}
            </div>
          )}
        </Card>
      </div>

      {match.assignmentHistory?.length > 0 && (
        <Card>
          <p className="text-sm font-semibold">Assignment History</p>
          <div className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
            {match.assignmentHistory.map((entry, index) => (
              <p key={`${entry.assignedAt || index}-${index}`}>
                {entry.action === 'changed' ? 'Changed' : 'Assigned'}
                {' · '}
                {entry.court?.name ? `${entry.court.name}${entry.court.code ? ` · ${entry.court.code}` : ''}` : 'No court'}
                {' · '}
                {entry.assignedScorekeeper?.name || 'No scorekeeper'}
              </p>
            ))}
          </div>
        </Card>
      )}

      <AssignMatchModal open={assignOpen} match={match} onClose={() => setAssignOpen(false)} />
    </div>
  )
}

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { StatusBadge } from '../components/tournaments/StatusBadge.jsx'
import { ManOfTheTournamentCard } from '../components/tournaments/ManOfTheTournamentCard.jsx'
import { useAuth } from '../hooks/useAuth.js'
import {
  useGetTournamentQuery,
  useUpdateTournamentStatusMutation,
} from '../features/tournaments/tournamentApi.js'
import { useGetManOfTheTournamentQuery, useGetTournamentPlayerStatsQuery } from '../features/scoring/scoringApi.js'
import { useGetTournamentStandingsQuery } from '../features/tournaments/tournamentApi.js'
import { canManageTournaments } from '../utils/authz.js'
import { formatDisplayDate, formatDisplayDateTime } from '../utils/dates.js'
import { STATUS_TRANSITIONS, TOURNAMENT_STATUS_LABELS, isReadOnlyTournament } from '../utils/tournaments.js'
import { resolveMediaUrl } from '../utils/media.js'
import { manOfTheTournamentPlayerPath } from '../utils/manOfTheTournament.js'
import { canOpenConsolePath } from '../utils/navigationMeta.js'

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">{label}</dt>
      <dd className="mt-1 text-[var(--text-primary)]">{children}</dd>
    </div>
  )
}

export function TournamentDetailsPage() {
  const { tournamentId } = useParams()
  const { user } = useAuth()
  const canManage = canManageTournaments(user?.role)
  const { data, isLoading, isError } = useGetTournamentQuery(tournamentId)
  const statsQueryOptions = { refetchOnFocus: true, refetchOnMountOrArgChange: true }
  const { data: statsData } = useGetTournamentPlayerStatsQuery(tournamentId, statsQueryOptions)
  const { data: awardData, isLoading: isAwardLoading } = useGetManOfTheTournamentQuery(tournamentId, statsQueryOptions)
  const { data: standingsData } = useGetTournamentStandingsQuery(tournamentId)
  const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateTournamentStatusMutation()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const tournament = data?.tournament
  const nextStatuses = STATUS_TRANSITIONS[tournament?.status] || []

  async function handleStatusChange(status) {
    if (!window.confirm(`Change tournament status to ${TOURNAMENT_STATUS_LABELS[status]}?`)) {
      return
    }

    setError('')
    setMessage('')
    try {
      await updateStatus({ tournamentId, status }).unwrap()
      setMessage('Tournament status updated.')
    } catch (statusError) {
      setError(statusError?.data?.message || 'Unable to update status.')
    }
  }

  if (isLoading) {
    return <p className="ui-loading">Loading tournament...</p>
  }

  if (isError || !tournament) {
    return <p className="text-sm text-[var(--error)]">Unable to load this tournament.</p>
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tournaments"
        title={tournament.name}
        description={tournament.description || 'Tournament details'}
        actions={
          <>
            <ButtonLink
              to={canOpenConsolePath(user?.role, '/tournaments') ? '/tournaments' : '/'}
              variant="light"
              icon={ArrowLeft}
            >
              {canOpenConsolePath(user?.role, '/tournaments') ? 'Back to Tournaments' : 'Back to Dashboard'}
            </ButtonLink>
            {canOpenConsolePath(user?.role, '/qualification') && (
              <ButtonLink to="/qualification" variant="secondary">
                Qualification
              </ButtonLink>
            )}
            {canManage && !isReadOnlyTournament(tournament.status) && (
              <ButtonLink to={`/tournaments/${tournament.id}/edit`} icon={Pencil}>
                Edit
              </ButtonLink>
            )}
          </>
        }
      />

      {message && <p className="text-sm text-[var(--success)]">{message}</p>}
      {error && <p className="text-sm text-[var(--error)]">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold tracking-tight">Tournament information</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <DetailItem label="Venue">{tournament.venue}</DetailItem>
            <DetailItem label="Tournament date">{formatDisplayDate(tournament.tournamentDate)}</DetailItem>
            <DetailItem label="Registration period">
              {formatDisplayDate(tournament.registrationStartDate)} – {formatDisplayDate(tournament.registrationEndDate)}
            </DetailItem>
            <DetailItem label="Organizer">{tournament.organizer || '—'}</DetailItem>
            <DetailItem label="Status">
              <StatusBadge status={tournament.status} />
            </DetailItem>
            {tournament.bannerUrl && (
              <DetailItem label="Banner">
                <a href={resolveMediaUrl(tournament.bannerUrl)} className="mt-2 block overflow-hidden rounded-xl border border-[var(--border)]" target="_blank" rel="noreferrer">
                  <img
                    src={resolveMediaUrl(tournament.bannerUrl)}
                    alt={`${tournament.name} cover`}
                    className="h-44 w-full object-cover"
                  />
                </a>
              </DetailItem>
            )}
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold tracking-tight">Scoring configuration</h2>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <DetailItem label="Best of"><span className="text-lg font-semibold text-[var(--highlight-text)]">{tournament.scoringConfig.bestOf}</span></DetailItem>
            <DetailItem label="Points per game"><span className="text-lg font-semibold text-[var(--text-primary)]">{tournament.scoringConfig.pointsPerGame}</span></DetailItem>
            <DetailItem label="Set rule"><span className="text-lg font-semibold text-[var(--text-primary)]">First to 15</span></DetailItem>
            <DetailItem label="Maximum points"><span className="text-lg font-semibold text-[var(--highlight-text)]">15</span></DetailItem>
            <DetailItem label="Scoring system">Rally point</DetailItem>
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold tracking-tight">Assigned administrators</h2>
          <ul className="mt-5 space-y-2 text-sm">
            {tournament.assignedAdmins?.length ? (
              tournament.assignedAdmins.map((admin) => (
                <li key={admin.id} className="rounded-xl border border-[var(--border)] px-3 py-2.5">
                  {admin.name} · {admin.email}
                </li>
              ))
            ) : (
              <li className="text-[var(--text-secondary)]">No tournament administrators assigned.</li>
            )}
          </ul>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold tracking-tight">Record information</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <DetailItem label="Created by">{tournament.createdBy?.name || '—'}</DetailItem>
            <DetailItem label="Created">{formatDisplayDateTime(tournament.createdAt)}</DetailItem>
            <DetailItem label="Last updated">{formatDisplayDateTime(tournament.updatedAt)}</DetailItem>
          </dl>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-semibold tracking-tight">Tournament standing</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Tournament points come from completed matches only. A match winner receives 3 points. Incomplete and cancelled matches award no points. Ties are ordered by matches won, sets won, extra (+/-), total score, then team name.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="ui-table">
            <thead>
              <tr>
                <th>Team</th>
                <th>Matches played</th>
                <th>Matches won</th>
                <th>Matches lost</th>
                <th>Tournament points</th>
                <th>Sets won</th>
                <th>Sets lost</th>
                <th>Total points scored</th>
                <th>Total points conceded</th>
              </tr>
            </thead>
            <tbody>
              {(standingsData?.standings || []).map((team) => (
                <tr key={team.teamId}>
                  <td>{team.teamName}</td>
                  <td className="num">{team.matchesPlayed}</td>
                  <td className="num">{team.matchesWon}</td>
                  <td className="num">{team.matchesLost}</td>
                  <td className="num">{team.tournamentPoints}</td>
                  <td className="num">{team.setsWon}</td>
                  <td className="num">{team.setsLost}</td>
                  <td className="num">{team.totalPointsScored}</td>
                  <td className="num">{team.totalPointsConceded}</td>
                </tr>
              ))}
              {(standingsData?.standings || []).length === 0 && (
                <tr>
                  <td colSpan={10}>No tournament standing yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ManOfTheTournamentCard award={awardData} isLoading={isAwardLoading} />

      <Card>
        <h2 className="text-lg font-semibold tracking-tight">Individual player points</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Tournament-wide totals are calculated from valid scoring events only.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="ui-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Team</th>
                <th>Tournament</th>
                <th>Total points</th>
              </tr>
            </thead>
            <tbody>
              {(statsData?.players || []).map((player) => (
                <tr key={player.playerId}>
                  <td>
                    <Link to={manOfTheTournamentPlayerPath(player.playerId)} className="motm-player-link">
                      {player.playerName}
                    </Link>
                  </td>
                  <td>{player.teamName}</td>
                  <td>{player.tournamentName}</td>
                  <td>{player.totalPoints}</td>
                </tr>
              ))}
              {(statsData?.players || []).length === 0 && (
                <tr>
                  <td colSpan={4}>No player scoring totals yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {canManage && nextStatuses.length > 0 && (
        <Card>
          <h2 className="text-lg font-semibold tracking-tight">Status management</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {nextStatuses.map((status) => (
              <Button
                key={status}
                variant={status === 'completed' ? 'gold' : status === 'cancelled' ? 'danger' : status === 'ongoing' ? 'primary' : 'secondary'}
                disabled={isUpdatingStatus}
                onClick={() => handleStatusChange(status)}
              >
                Mark as {TOURNAMENT_STATUS_LABELS[status]}
              </Button>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

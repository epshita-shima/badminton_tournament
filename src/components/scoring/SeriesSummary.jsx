import { Card } from '../common/Card.jsx'
import { ButtonLink } from '../common/Button.jsx'
import { formatDisplayDate, formatDisplayTime } from '../../utils/dates.js'
import { formatMatchSlot, seriesStatusLabel, setResultLine } from '../../utils/scoring.js'

function teamName(series, teamId, fallback) {
  if (!teamId) return fallback
  if (String(series?.teamA?.id) === String(teamId)) return series.teamA?.name || fallback
  if (String(series?.teamB?.id) === String(teamId)) return series.teamB?.name || fallback
  return fallback
}

export function SeriesSummary({ series, currentMatchId, showActions = false }) {
  if (!series) {
    return null
  }

  const winnerName = teamName(series, series.winnerTeamId, '')

  return (
    <Card className="series-summary">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Series</p>
          <h2 className="mt-2 text-xl font-semibold">{series.seriesCode}</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {series.teamA?.name || 'Team A'} vs {series.teamB?.name || 'Team B'}
            {series.court?.name ? ` · ${series.court.name}` : ''}
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {formatDisplayDate(series.matchDate)} · {formatDisplayTime(series.startTime)}
          </p>
        </div>
        <p className={`series-status is-${series.status}`}>{seriesStatusLabel(series.status)}</p>
      </div>

      <div className="series-score-grid">
        <div>
          <span>Match wins</span>
          <strong>
            {series.teamAMatchWins ?? 0} – {series.teamBMatchWins ?? 0}
          </strong>
        </div>
        <div>
          <span>Current match</span>
          <strong>{series.currentMatchNumber ? formatMatchSlot(series.currentMatchNumber) : '—'}</strong>
        </div>
        <div>
          <span>Next match</span>
          <strong>
            {series.nextMatchNumber
              ? `${formatMatchSlot(series.nextMatchNumber)} · ${series.nextMatchStatus || 'ready'}`
              : series.status === 'completed'
                ? 'Series complete'
                : '—'}
          </strong>
        </div>
        <div>
          <span>Series tournament points</span>
          <strong>
            {series.teamATournamentPoints ?? 0} – {series.teamBTournamentPoints ?? 0}
          </strong>
        </div>
      </div>

      <div className="series-match-list">
        {(series.matchResults || series.matches || []).map((match) => {
          const active = currentMatchId && String(match.id) === String(currentMatchId)
          const winner = teamName(series, match.winnerTeamId, '')
          return (
            <div key={match.id} className={`series-match-slot${active ? ' is-active' : ''}${match.status === 'completed' ? ' is-complete' : ''}`}>
              <div>
                <p className="font-semibold">{formatMatchSlot(match.seriesMatchNumber)}</p>
                <p className="text-sm text-[var(--text-secondary)]">
                  {match.status === 'completed'
                    ? `${winner || 'Winner'} won · Sets ${match.teamASetsWon ?? 0}–${match.teamBSetsWon ?? 0} · Match points ${match.teamAMatchPoints ?? 0}–${match.teamBMatchPoints ?? 0} · Rally ${match.teamATotalPoints ?? 0}–${match.teamBTotalPoints ?? 0}`
                    : match.status}
                </p>
                {match.status === 'completed' && (match.sets || []).length > 0 && (
                  <div className="mt-2 space-y-1 text-sm text-[var(--text-secondary)]">
                    {match.sets
                      .filter((game) => game.status === 'completed')
                      .map((game) => (
                        <p key={`${match.id}-${game.gameNumber}`}>
                          {setResultLine(
                            {
                              ...game,
                              winnerName: teamName(series, game.winnerTeamId, ''),
                            },
                            series.teamA?.name,
                            series.teamB?.name,
                          )}
                        </p>
                      ))}
                  </div>
                )}
              </div>
              {showActions && (
                <ButtonLink to={`/matches/${match.id}`} variant="light" size="sm">
                  Open
                </ButtonLink>
              )}
            </div>
          )
        })}
      </div>

      {series.status === 'completed' && winnerName && (
        <p className="series-winner">
          Series winner: {winnerName} · Series tournament points {series.teamATournamentPoints ?? 0}–{series.teamBTournamentPoints ?? 0}
        </p>
      )}
    </Card>
  )
}

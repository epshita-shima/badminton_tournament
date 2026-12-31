import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '../components/common/Card.jsx'
import { Button } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { PublicPlayerCard } from '../components/players/PublicPlayerCard.jsx'
import { useGetPublicPlayersQuery } from '../features/players/publicPlayerApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export function PublicPlayersPage() {
  useDocumentTitle('Players')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [tournament, setTournament] = useState(null)
  const [team, setTeam] = useState(null)
  const { data, isLoading, isError, isFetching } = useGetPublicPlayersQuery({
    page,
    limit: 12,
    search,
    tournamentId: tournament?.value || '',
    teamId: team?.value || '',
  })

  const tournamentOptions = useMemo(
    () => (data?.filters?.tournaments || []).map((item) => ({ value: item.id, label: item.name })),
    [data],
  )
  const teamOptions = useMemo(() => {
    const teams = data?.filters?.teams || []
    return teams
      .filter((item) => !tournament?.value || item.tournamentId === tournament.value)
      .map((item) => ({ value: item.id, label: item.name }))
  }, [data, tournament])

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Public directory</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Players</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Browse registered championship players, review team membership, and open a public profile.
        </p>
      </div>

      <Card>
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by player name"
            className="ui-input"
            aria-label="Search by player name"
          />
          <SearchSelect
            inputId="public-player-tournament"
            options={tournamentOptions}
            value={tournament}
            placeholder="Filter by tournament"
            onChange={(option) => {
              setTournament(option)
              setTeam(null)
              setPage(1)
            }}
          />
          <SearchSelect
            inputId="public-player-team"
            options={teamOptions}
            value={team}
            placeholder="Filter by team"
            onChange={(option) => {
              setTeam(option)
              setPage(1)
            }}
          />
        </div>
      </Card>

      {(isLoading || isFetching) && !data && <p className="ui-loading">Loading players...</p>}
      {isError && <p className="text-sm text-[var(--error)]">Unable to load the player directory.</p>}
      {!isLoading && !isError && data?.items?.length === 0 && (
        <EmptyState
          title="No players match the current filters."
          description="Try another name, tournament, or team."
        />
      )}

      {data?.items?.length > 0 && (
        <div className="public-player-grid">
          {data.items.map((player) => (
            <PublicPlayerCard key={player.id} player={player} />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button
          variant="light"
          size="sm"
          disabled={page <= 1}
          onClick={() => setPage((current) => current - 1)}
          icon={ChevronLeft}
        >
          Previous
        </Button>
        <p className="text-sm text-[var(--text-secondary)]">
          Page {data?.pagination?.page || 1} of {data?.pagination?.pages || 1}
        </p>
        <Button
          variant="light"
          size="sm"
          disabled={page >= (data?.pagination?.pages || 1)}
          onClick={() => setPage((current) => current + 1)}
          trailingIcon={ChevronRight}
        >
          Next
        </Button>
      </div>
    </div>
  )
}

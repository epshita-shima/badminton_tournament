import { useCallback, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { PublicBroadcastScoreboard } from '../components/scoring/PublicBroadcastScoreboard.jsx'
import { Logo } from '../components/common/Logo.jsx'
import { ThemeToggle } from '../components/common/ThemeToggle.jsx'
import { scoringApi, useGetPublicMatchScoreboardQuery } from '../features/scoring/scoringApi.js'
import { useMatchScoreSocket } from '../hooks/useMatchScoreSocket.js'
import { shouldApplyRefetch, shouldApplyScoreboard } from '../utils/scoreboardSync.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export function PublicLiveScoreboardPage() {
  const { matchId } = useParams()
  const dispatch = useDispatch()
  const { data, isLoading, isError, refetch } = useGetPublicMatchScoreboardQuery(matchId)
  const [liveState, setLiveState] = useState({ matchId, scoreboard: null })
  const scoreboardRef = useRef(null)
  const socketRevisionRef = useRef(0)
  const liveScoreboard = liveState.matchId === matchId ? liveState.scoreboard : null
  const scoreboard = liveScoreboard || data?.scoreboard || null
  useDocumentTitle(scoreboard?.match?.matchCode ? `${scoreboard.match.matchCode} Live Scoreboard` : 'Live Scoreboard')

  const applyScoreboard = useCallback(
    (nextScoreboard) => {
      const currentScoreboard =
        scoreboardRef.current?.match?.id === matchId ? scoreboardRef.current : null
      if (!shouldApplyScoreboard(currentScoreboard, nextScoreboard)) {
        return
      }
      if (String(nextScoreboard.match.id) !== String(matchId)) {
        return
      }

      scoreboardRef.current = nextScoreboard
      setLiveState({ matchId, scoreboard: nextScoreboard })
      try {
        dispatch(
          scoringApi.util.updateQueryData('getPublicMatchScoreboard', matchId, (draft) => {
            draft.scoreboard = nextScoreboard
          }),
        )
      } catch {
        // The public scoreboard query cache may not exist yet.
      }
    },
    [dispatch, matchId],
  )

  const handleSocketScoreboard = useCallback(
    (nextScoreboard) => {
      socketRevisionRef.current += 1
      applyScoreboard(nextScoreboard)
    },
    [applyScoreboard],
  )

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
      applyScoreboard(nextScoreboard)
    }
  }, [applyScoreboard, matchId, refetch])

  useMatchScoreSocket(matchId, {
    onScoreboard: handleSocketScoreboard,
    onReconnect: handleReconnect,
  })

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border)] bg-[var(--header-bg)]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4">
          <Logo />
          <div className="flex items-center gap-3">
            <Link to="/players" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Players
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6">
        {isLoading && !scoreboard && <p className="ui-loading">Loading live scoreboard...</p>}
        {isError && !scoreboard && <p className="text-sm text-[var(--error)]">Unable to load this live scoreboard.</p>}
        {scoreboard && <PublicBroadcastScoreboard scoreboard={scoreboard} />}
      </main>
    </div>
  )
}

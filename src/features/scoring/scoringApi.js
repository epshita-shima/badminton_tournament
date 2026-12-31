import { apiSlice } from '../api/apiSlice.js'

function scoringMutationTags(result) {
  const tournamentId = result?.scoreboard?.match?.tournamentId
  return [
    'Matches',
    'Series',
    'Courts',
    { type: 'Scoring', id: 'LIVE' },
    'PublicMotm',
    'Dashboard',
    'Reports',
    ...(tournamentId
      ? [
          { type: 'Scoring', id: `stats-${tournamentId}` },
          { type: 'Scoring', id: `motm-${tournamentId}` },
          { type: 'Tournaments', id: `standings-${tournamentId}` },
        ]
      : []),
  ]
}

export const scoringApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMatchScoreboard: builder.query({
      query: (matchId) => `/v1/matches/${matchId}/scoreboard`,
      providesTags: (_result, _error, matchId) => [{ type: 'Scoring', id: matchId }],
    }),
    getPublicMatchScoreboard: builder.query({
      query: (matchId) => `/v1/public/matches/${matchId}/scoreboard`,
      providesTags: (_result, _error, matchId) => [{ type: 'Scoring', id: matchId }],
    }),
    getLiveMatches: builder.query({
      query: () => '/v1/matches/live',
      providesTags: ['Matches', { type: 'Scoring', id: 'LIVE' }],
    }),
    getTournamentPlayerStats: builder.query({
      query: (tournamentId) => `/v1/tournaments/${tournamentId}/player-stats`,
      providesTags: (_result, _error, tournamentId) => [{ type: 'Scoring', id: `stats-${tournamentId}` }],
    }),
    getManOfTheTournament: builder.query({
      query: (tournamentId) => `/v1/tournaments/${tournamentId}/man-of-the-tournament`,
      providesTags: (_result, _error, tournamentId) => [{ type: 'Scoring', id: `motm-${tournamentId}` }],
    }),
    getPublicDashboardManOfTheTournament: builder.query({
      query: ({ page = 1, limit = 6 } = {}) =>
        `/v1/public/dashboard/man-of-the-tournament?page=${page}&limit=${limit}`,
      providesTags: ['PublicMotm'],
    }),
    startMatchScoring: builder.mutation({
      query: (matchId) => ({
        url: `/v1/matches/${matchId}/scoring/start`,
        method: 'POST',
      }),
      invalidatesTags: scoringMutationTags,
    }),
    startNextGame: builder.mutation({
      query: (matchId) => ({
        url: `/v1/matches/${matchId}/scoring/next-game`,
        method: 'POST',
      }),
      invalidatesTags: scoringMutationTags,
    }),
    recordPoint: builder.mutation({
      query: ({ matchId, ...body }) => ({
        url: `/v1/matches/${matchId}/scoring/points`,
        method: 'POST',
        body,
      }),
      invalidatesTags: scoringMutationTags,
    }),
    undoLastPoint: builder.mutation({
      query: ({ matchId, ...body }) => ({
        url: `/v1/matches/${matchId}/scoring/undo`,
        method: 'POST',
        body,
      }),
      invalidatesTags: scoringMutationTags,
    }),
    correctPoint: builder.mutation({
      query: ({ matchId, ...body }) => ({
        url: `/v1/matches/${matchId}/scoring/correct`,
        method: 'POST',
        body,
      }),
      invalidatesTags: scoringMutationTags,
    }),
  }),
})

export const {
  useGetMatchScoreboardQuery,
  useGetPublicMatchScoreboardQuery,
  useGetLiveMatchesQuery,
  useGetTournamentPlayerStatsQuery,
  useGetManOfTheTournamentQuery,
  useGetPublicDashboardManOfTheTournamentQuery,
  useStartMatchScoringMutation,
  useStartNextGameMutation,
  useRecordPointMutation,
  useUndoLastPointMutation,
  useCorrectPointMutation,
} = scoringApi

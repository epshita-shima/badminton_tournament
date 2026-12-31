import { apiSlice } from '../api/apiSlice.js'

export const tournamentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTournaments: builder.query({
      query: ({ page = 1, limit = 10, search = '', status = '' } = {}) => {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (search) params.set('search', search)
        if (status) params.set('status', status)
        return `/v1/tournaments?${params.toString()}`
      },
      providesTags: ['Tournaments'],
    }),
    getTournament: builder.query({
      query: (tournamentId) => `/v1/tournaments/${tournamentId}`,
      providesTags: (_result, _error, tournamentId) => [{ type: 'Tournaments', id: tournamentId }],
    }),
    createTournament: builder.mutation({
      query: (body) => ({
        url: '/v1/tournaments',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Tournaments', 'Dashboard'],
    }),
    updateTournament: builder.mutation({
      query: ({ tournamentId, body }) => ({
        url: `/v1/tournaments/${tournamentId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Tournaments', 'Dashboard'],
    }),
    updateTournamentStatus: builder.mutation({
      query: ({ tournamentId, status }) => ({
        url: `/v1/tournaments/${tournamentId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { tournamentId }) => [
        'Tournaments',
        { type: 'Scoring', id: `stats-${tournamentId}` },
        { type: 'Scoring', id: `motm-${tournamentId}` },
        'PublicMotm',
        'Dashboard',
      ],
    }),
    updateTournamentScoringConfig: builder.mutation({
      query: ({ tournamentId, ...scoringConfig }) => ({
        url: `/v1/tournaments/${tournamentId}/scoring-config`,
        method: 'PATCH',
        body: scoringConfig,
      }),
      invalidatesTags: ['Tournaments', 'Dashboard'],
    }),
    getTournamentStandings: builder.query({
      query: (tournamentId) => `/v1/tournaments/${tournamentId}/standings`,
      providesTags: (_result, _error, tournamentId) => [
        { type: 'Tournaments', id: `standings-${tournamentId}` },
        'Dashboard',
      ],
    }),
    updateTournamentAdmins: builder.mutation({
      query: ({ tournamentId, assignedAdminIds }) => ({
        url: `/v1/tournaments/${tournamentId}/admins`,
        method: 'PATCH',
        body: { assignedAdminIds },
      }),
      invalidatesTags: ['Tournaments', 'Dashboard'],
    }),
  }),
})

export const {
  useGetTournamentsQuery,
  useGetTournamentQuery,
  useCreateTournamentMutation,
  useUpdateTournamentMutation,
  useUpdateTournamentStatusMutation,
  useUpdateTournamentScoringConfigMutation,
  useUpdateTournamentAdminsMutation,
  useGetTournamentStandingsQuery,
} = tournamentApi

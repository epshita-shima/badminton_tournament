import { apiSlice } from '../api/apiSlice.js'

export const matchApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMatches: builder.query({
      query: ({ page = 1, limit = 10, search = '', tournamentId = '', status = '', assignable = false } = {}) => {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (search) params.set('search', search)
        if (tournamentId) params.set('tournamentId', tournamentId)
        if (status) params.set('status', status)
        if (assignable) params.set('assignable', 'true')
        return `/v1/matches?${params.toString()}`
      },
      providesTags: ['Matches'],
    }),
    getMatch: builder.query({
      query: (matchId) => `/v1/matches/${matchId}`,
      providesTags: (_result, _error, matchId) => [{ type: 'Matches', id: matchId }],
    }),
    getEligibleTeams: builder.query({
      query: (tournamentId) => `/v1/matches/eligible-teams?tournamentId=${tournamentId}`,
      providesTags: ['Matches', 'Teams'],
    }),
    getNextMatchNumber: builder.query({
      query: (tournamentId) => `/v1/matches/next-number?tournamentId=${tournamentId}`,
      providesTags: ['Matches'],
    }),
    createMatch: builder.mutation({
      query: (body) => ({
        url: '/v1/matches',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Matches', 'Dashboard'],
    }),
    updateMatch: builder.mutation({
      query: ({ matchId, ...body }) => ({
        url: `/v1/matches/${matchId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Matches', 'Dashboard'],
    }),
    updateMatchStatus: builder.mutation({
      query: ({ matchId, status }) => ({
        url: `/v1/matches/${matchId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Matches', 'Dashboard'],
    }),
    cancelMatch: builder.mutation({
      query: (matchId) => ({
        url: `/v1/matches/${matchId}/cancel`,
        method: 'POST',
      }),
      invalidatesTags: ['Matches', 'Courts', 'Dashboard'],
    }),
    getScorekeepers: builder.query({
      query: () => '/v1/matches/scorekeepers',
      providesTags: ['Users'],
    }),
    assignMatch: builder.mutation({
      query: ({ matchId, ...body }) => ({
        url: `/v1/matches/${matchId}/assignment`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Matches', 'Courts', 'Dashboard'],
    }),
    updateMatchAssignment: builder.mutation({
      query: ({ matchId, ...body }) => ({
        url: `/v1/matches/${matchId}/assignment`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Matches', 'Courts', 'Dashboard'],
    }),
  }),
})

export const {
  useGetMatchesQuery,
  useGetMatchQuery,
  useGetEligibleTeamsQuery,
  useGetNextMatchNumberQuery,
  useCreateMatchMutation,
  useUpdateMatchMutation,
  useUpdateMatchStatusMutation,
  useCancelMatchMutation,
  useGetScorekeepersQuery,
  useAssignMatchMutation,
  useUpdateMatchAssignmentMutation,
} = matchApi

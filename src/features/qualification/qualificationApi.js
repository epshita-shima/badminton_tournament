import { apiSlice } from '../api/apiSlice.js'

export const qualificationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTournamentQualification: builder.query({
      query: (tournamentId) => `/v1/tournaments/${tournamentId}/qualification`,
      providesTags: (_result, _error, tournamentId) => [{ type: 'Qualification', id: tournamentId }],
    }),
    getQualificationHistory: builder.query({
      query: ({ tournamentId, teamId = '' }) => {
        const params = new URLSearchParams()
        if (teamId) params.set('teamId', teamId)
        const suffix = params.toString() ? `?${params.toString()}` : ''
        return `/v1/tournaments/${tournamentId}/qualification/history${suffix}`
      },
      providesTags: (_result, _error, { tournamentId }) => [{ type: 'Qualification', id: `${tournamentId}-history` }],
    }),
    getTeamMatchHistory: builder.query({
      query: ({ tournamentId, teamId }) => `/v1/tournaments/${tournamentId}/teams/${teamId}/matches`,
      providesTags: (_result, _error, { tournamentId, teamId }) => [
        { type: 'Qualification', id: `${tournamentId}-${teamId}-matches` },
      ],
    }),
    changeTeamQualification: builder.mutation({
      query: ({ tournamentId, teamId, ...body }) => ({
        url: `/v1/tournaments/${tournamentId}/teams/${teamId}/qualification`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { tournamentId }) => [
        { type: 'Qualification', id: tournamentId },
        { type: 'Qualification', id: `${tournamentId}-history` },
        'Teams',
      ],
    }),
    restoreTeamQualification: builder.mutation({
      query: ({ tournamentId, teamId, ...body }) => ({
        url: `/v1/tournaments/${tournamentId}/teams/${teamId}/qualification/restore`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { tournamentId }) => [
        { type: 'Qualification', id: tournamentId },
        { type: 'Qualification', id: `${tournamentId}-history` },
        'Teams',
      ],
    }),
  }),
})

export const {
  useGetTournamentQualificationQuery,
  useGetQualificationHistoryQuery,
  useGetTeamMatchHistoryQuery,
  useChangeTeamQualificationMutation,
  useRestoreTeamQualificationMutation,
} = qualificationApi

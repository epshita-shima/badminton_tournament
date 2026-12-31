import { apiSlice } from '../api/apiSlice.js'

export const teamApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTeams: builder.query({
      query: ({ page = 1, limit = 10, search = '', tournamentId = '', status = '' } = {}) => {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (search) params.set('search', search)
        if (tournamentId) params.set('tournamentId', tournamentId)
        if (status) params.set('status', status)
        return `/v1/teams?${params.toString()}`
      },
      providesTags: ['Teams'],
    }),
    getTeam: builder.query({
      query: (teamId) => `/v1/teams/${teamId}`,
      providesTags: (_result, _error, teamId) => [{ type: 'Teams', id: teamId }],
    }),
    registerTeams: builder.mutation({
      query: (body) => ({
        url: '/v1/teams/register',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Teams', 'Players', 'Dashboard'],
    }),
    updateTeam: builder.mutation({
      query: ({ teamId, ...body }) => ({
        url: `/v1/teams/${teamId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Teams', 'Players', 'Dashboard'],
    }),
    deleteTeam: builder.mutation({
      query: (teamId) => ({
        url: `/v1/teams/${teamId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Teams', 'Players', 'Dashboard'],
    }),
  }),
})

export const {
  useGetTeamsQuery,
  useGetTeamQuery,
  useRegisterTeamsMutation,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
} = teamApi

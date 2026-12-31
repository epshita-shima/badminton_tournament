import { apiSlice } from '../api/apiSlice.js'

export const seriesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSeriesList: builder.query({
      query: ({ page = 1, limit = 10, tournamentId = '', status = '' } = {}) => {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (tournamentId) params.set('tournamentId', tournamentId)
        if (status) params.set('status', status)
        return `/v1/series?${params.toString()}`
      },
      providesTags: ['Series'],
    }),
    getSeries: builder.query({
      query: (seriesId) => `/v1/series/${seriesId}`,
      providesTags: (_result, _error, seriesId) => [{ type: 'Series', id: seriesId }],
    }),
    createSeries: builder.mutation({
      query: (body) => ({
        url: '/v1/series',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Series', 'Matches', 'Courts'],
    }),
    assignSeries: builder.mutation({
      query: ({ seriesId, ...body }) => ({
        url: `/v1/series/${seriesId}/assignment`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Series', 'Matches', 'Courts'],
    }),
    getTournamentStandings: builder.query({
      query: (tournamentId) => `/v1/tournaments/${tournamentId}/standings`,
      providesTags: (_result, _error, tournamentId) => [{ type: 'Series', id: `standings-${tournamentId}` }],
    }),
  }),
})

export const {
  useGetSeriesListQuery,
  useGetSeriesQuery,
  useCreateSeriesMutation,
  useAssignSeriesMutation,
  useGetTournamentStandingsQuery,
} = seriesApi

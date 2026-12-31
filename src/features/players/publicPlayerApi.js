import { apiSlice } from '../api/apiSlice.js'

export const publicPlayerApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPublicPlayers: builder.query({
      query: ({ page = 1, limit = 12, search = '', tournamentId = '', teamId = '' } = {}) => {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (search) params.set('search', search)
        if (tournamentId) params.set('tournamentId', tournamentId)
        if (teamId) params.set('teamId', teamId)
        return `/v1/public/players?${params.toString()}`
      },
      providesTags: ['Players'],
    }),
    getPublicPlayer: builder.query({
      query: (playerId) => `/v1/public/players/${playerId}`,
      providesTags: (_result, _error, playerId) => [{ type: 'Players', id: playerId }],
    }),
  }),
})

export const { useGetPublicPlayersQuery, useGetPublicPlayerQuery } = publicPlayerApi

import { apiSlice } from '../api/apiSlice.js'

export const playerApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPlayers: builder.query({
      query: ({
        page = 1,
        limit = 10,
        search = '',
        employeeId = '',
        phone = '',
        department = '',
        tournamentId = '',
        isActive = '',
      } = {}) => {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (search) params.set('search', search)
        if (employeeId) params.set('employeeId', employeeId)
        if (phone) params.set('phone', phone)
        if (department) params.set('department', department)
        if (tournamentId) params.set('tournamentId', tournamentId)
        if (isActive !== '') params.set('isActive', String(isActive))
        return `/v1/players?${params.toString()}`
      },
      providesTags: ['Players'],
    }),
    getPlayer: builder.query({
      query: (playerId) => `/v1/players/${playerId}`,
      providesTags: (_result, _error, playerId) => [{ type: 'Players', id: playerId }],
    }),
    createPlayer: builder.mutation({
      query: (body) => ({
        url: '/v1/players',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Players'],
    }),
    updatePlayer: builder.mutation({
      query: ({ playerId, ...body }) => ({
        url: `/v1/players/${playerId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Players'],
    }),
    deletePlayer: builder.mutation({
      query: (playerId) => ({
        url: `/v1/players/${playerId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Players'],
    }),
    uploadPlayerPhoto: builder.mutation({
      query: (file) => {
        const body = new FormData()
        body.append('photo', file)
        return {
          url: '/v1/players/photo',
          method: 'POST',
          body,
        }
      },
    }),
  }),
})

export const {
  useGetPlayersQuery,
  useGetPlayerQuery,
  useCreatePlayerMutation,
  useUpdatePlayerMutation,
  useDeletePlayerMutation,
  useUploadPlayerPhotoMutation,
} = playerApi

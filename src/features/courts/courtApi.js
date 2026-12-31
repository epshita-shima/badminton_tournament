import { apiSlice } from '../api/apiSlice.js'

export const courtApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCourts: builder.query({
      query: ({ page = 1, limit = 10, search = '', status = '' } = {}) => {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (search) params.set('search', search)
        if (status) params.set('status', status)
        return `/v1/courts?${params.toString()}`
      },
      providesTags: ['Courts'],
    }),
    getCourtOverview: builder.query({
      query: () => '/v1/courts/overview',
      providesTags: ['Courts', 'Matches'],
    }),
    getCourt: builder.query({
      query: (courtId) => `/v1/courts/${courtId}`,
      providesTags: (_result, _error, courtId) => [{ type: 'Courts', id: courtId }],
    }),
    createCourt: builder.mutation({
      query: (body) => ({
        url: '/v1/courts',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Courts'],
    }),
    updateCourt: builder.mutation({
      query: ({ courtId, ...body }) => ({
        url: `/v1/courts/${courtId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Courts'],
    }),
    updateCourtStatus: builder.mutation({
      query: ({ courtId, status }) => ({
        url: `/v1/courts/${courtId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Courts'],
    }),
  }),
})

export const {
  useGetCourtsQuery,
  useGetCourtOverviewQuery,
  useGetCourtQuery,
  useCreateCourtMutation,
  useUpdateCourtMutation,
  useUpdateCourtStatusMutation,
} = courtApi

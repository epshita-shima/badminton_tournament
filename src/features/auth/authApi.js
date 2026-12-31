import { apiSlice } from '../api/apiSlice.js'
import { clearCredentials, setCredentials } from './authSlice.js'

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/v1/auth/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(_credentials, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(apiSlice.util.resetApiState())
          dispatch(setCredentials({ user: data.user, accessToken: data.accessToken }))
        } catch {
          // Login errors are handled by the form.
        }
      },
    }),
    refreshSession: builder.mutation({
      query: () => ({
        url: '/v1/auth/refresh',
        method: 'POST',
      }),
    }),
    logout: builder.mutation({
      query: () => ({
        url: '/v1/auth/logout',
        method: 'POST',
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled
        } finally {
          dispatch(clearCredentials())
          dispatch(apiSlice.util.resetApiState())
        }
      },
    }),
    getCurrentUser: builder.query({
      query: () => '/v1/auth/me',
      providesTags: ['Auth'],
    }),
    getUsers: builder.query({
      query: ({ page = 1, limit = 10, search = '', role = '' } = {}) => {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (search) params.set('search', search)
        if (role) params.set('role', role)
        return `/v1/users?${params.toString()}`
      },
      providesTags: ['Users'],
    }),
    createUser: builder.mutation({
      query: (body) => ({
        url: '/v1/users',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Users'],
    }),
    updateUser: builder.mutation({
      query: ({ userId, ...body }) => ({
        url: `/v1/users/${userId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Users'],
    }),
    changeUserRole: builder.mutation({
      query: ({ userId, role }) => ({
        url: `/v1/users/${userId}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['Users'],
    }),
    changeUserStatus: builder.mutation({
      query: ({ userId, isActive }) => ({
        url: `/v1/users/${userId}/status`,
        method: 'PATCH',
        body: { isActive },
      }),
      invalidatesTags: ['Users'],
    }),
  }),
})

export const {
  useLoginMutation,
  useRefreshSessionMutation,
  useLogoutMutation,
  useGetCurrentUserQuery,
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useChangeUserRoleMutation,
  useChangeUserStatusMutation,
} = authApi

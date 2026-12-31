import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { clearCredentials, setCredentials } from '../auth/authSlice.js'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api'

const rawBaseQuery = fetchBaseQuery({
  baseUrl: apiBaseUrl,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth?.accessToken
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    return headers
  },
})

let refreshPromise = null

async function refreshSession(api, extraOptions) {
  if (!refreshPromise) {
    refreshPromise = rawBaseQuery(
      { url: '/v1/auth/refresh', method: 'POST' },
      api,
      extraOptions,
    ).finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

async function baseQueryWithReauth(args, api, extraOptions) {
  let result = await rawBaseQuery(args, api, extraOptions)
  const requestUrl = typeof args === 'string' ? args : args.url
  const isAuthEndpoint = String(requestUrl).includes('/v1/auth/login') || String(requestUrl).includes('/v1/auth/refresh')

  if (result.error?.status === 401 && !isAuthEndpoint) {
    const refreshResult = await refreshSession(api, extraOptions)

    if (refreshResult.data?.accessToken) {
      api.dispatch(
        setCredentials({
          user: refreshResult.data.user,
          accessToken: refreshResult.data.accessToken,
        }),
      )
      result = await rawBaseQuery(args, api, extraOptions)
    } else {
      api.dispatch(clearCredentials())
    }
  }

  return result
}

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Auth', 'Users', 'Tournaments', 'Players', 'Teams', 'Matches', 'Series', 'Courts', 'Scoring', 'Qualification', 'PublicMotm', 'Dashboard', 'Reports'],
  endpoints: () => ({}),
})

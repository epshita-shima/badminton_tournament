import { apiSlice } from '../api/apiSlice.js'

function reportParams(filters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  return params.toString()
}

export const reportApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getReportTournaments: builder.query({
      query: () => '/v1/reports/tournaments',
      providesTags: ['Reports'],
    }),
    getReportTeams: builder.query({
      query: (tournamentId) => `/v1/reports/team-options?tournamentId=${tournamentId}`,
      providesTags: ['Reports'],
    }),
    getMatchScheduleReport: builder.query({
      query: (filters) => `/v1/reports/matches?${reportParams(filters)}`,
      providesTags: ['Reports'],
    }),
    getTeamReport: builder.query({
      query: (filters) => `/v1/reports/teams?${reportParams(filters)}`,
      providesTags: ['Reports'],
    }),
  }),
})

export const {
  useGetReportTournamentsQuery,
  useGetReportTeamsQuery,
  useGetMatchScheduleReportQuery,
  useGetTeamReportQuery,
} = reportApi

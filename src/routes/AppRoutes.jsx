import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../layouts/AppLayout.jsx'
import { GuestRoute } from '../components/auth/GuestRoute.jsx'
import { ProtectedRoute } from '../components/auth/ProtectedRoute.jsx'
import { RoleRoute } from '../components/auth/RoleRoute.jsx'
import { DashboardRoute } from '../components/auth/DashboardRoute.jsx'
import { LoginPage } from '../pages/LoginPage.jsx'
import { NotFoundPage } from '../pages/NotFoundPage.jsx'
import { PlaceholderPage } from '../pages/PlaceholderPage.jsx'
import { UsersPage } from '../pages/UsersPage.jsx'
import { TournamentsPage } from '../pages/TournamentsPage.jsx'
import { CreateTournamentPage } from '../pages/CreateTournamentPage.jsx'
import { TournamentDetailsPage } from '../pages/TournamentDetailsPage.jsx'
import { EditTournamentPage } from '../pages/EditTournamentPage.jsx'
import { PlayersPage } from '../pages/PlayersPage.jsx'
import { PlayerDetailsPage } from '../pages/PlayerDetailsPage.jsx'
import { EditPlayerPage } from '../pages/EditPlayerPage.jsx'
import { TeamsPage } from '../pages/TeamsPage.jsx'
import { TeamDetailsPage } from '../pages/TeamDetailsPage.jsx'
import { EditTeamPage } from '../pages/EditTeamPage.jsx'
import { TeamRegistrationPage } from '../pages/TeamRegistrationPage.jsx'
import { MatchesPage } from '../pages/MatchesPage.jsx'
import { ReportsPage } from '../pages/ReportsPage.jsx'
import { CreateMatchPage } from '../pages/CreateMatchPage.jsx'
import { MatchDetailsPage } from '../pages/MatchDetailsPage.jsx'
import { EditMatchPage } from '../pages/EditMatchPage.jsx'
import { CourtsPage } from '../pages/CourtsPage.jsx'
import { LiveScoringPage } from '../pages/LiveScoringPage.jsx'
import { LiveMatchesPage } from '../pages/LiveMatchesPage.jsx'
import { QualificationPage } from '../pages/QualificationPage.jsx'
import { PublicLiveScoreboardPage } from '../pages/PublicLiveScoreboardPage.jsx'
import { PublicPlayersPage } from '../pages/PublicPlayersPage.jsx'
import { PublicPlayerProfilePage } from '../pages/PublicPlayerProfilePage.jsx'
import { PublicLayout } from '../layouts/PublicLayout.jsx'
import { ADMIN_ROLES } from '../utils/authz.js'

const placeholderRoutes = [
  {
    path: 'settings',
    title: 'Settings',
    description: 'Application preferences and administrative settings will live here.',
  },
]

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route path="/live-scoreboard/:matchId" element={<PublicLiveScoreboardPage />} />
      <Route path="/" element={<DashboardRoute />} />

      <Route element={<PublicLayout />}>
        <Route path="/players" element={<PublicPlayersPage />} />
        <Route path="/players/:playerId" element={<PublicPlayerProfilePage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="tournaments" element={<TournamentsPage />} />
          <Route element={<RoleRoute roles={ADMIN_ROLES} />}>
            <Route path="users" element={<UsersPage />} />
            <Route path="tournaments/new" element={<CreateTournamentPage />} />
            <Route path="tournaments/:tournamentId/edit" element={<EditTournamentPage />} />
          </Route>
          <Route path="tournaments/:tournamentId" element={<TournamentDetailsPage />} />
          <Route path="manage/players" element={<PlayersPage />} />
          <Route path="teams" element={<TeamsPage />} />
          <Route element={<RoleRoute roles={ADMIN_ROLES} />}>
            <Route path="manage/players/:playerId/edit" element={<EditPlayerPage />} />
            <Route path="teams/register" element={<TeamRegistrationPage />} />
            <Route path="teams/:teamId/edit" element={<EditTeamPage />} />
          </Route>
          <Route path="manage/players/:playerId" element={<PlayerDetailsPage />} />
          <Route path="teams/:teamId" element={<TeamDetailsPage />} />
          <Route path="qualification" element={<QualificationPage />} />
          <Route path="series" element={<Navigate to="/matches" replace />} />
          <Route path="series/new" element={<Navigate to="/matches/new" replace />} />
          <Route path="series/:seriesId" element={<Navigate to="/matches" replace />} />
          <Route path="matches" element={<MatchesPage />} />
          <Route element={<RoleRoute roles={ADMIN_ROLES} />}>
            <Route path="matches/new" element={<CreateMatchPage />} />
            <Route path="matches/:matchId/edit" element={<EditMatchPage />} />
          </Route>
          <Route path="matches/:matchId" element={<MatchDetailsPage />} />
          <Route path="matches/:matchId/live" element={<LiveScoringPage />} />
          <Route path="courts" element={<CourtsPage />} />
          <Route path="live" element={<LiveMatchesPage />} />
          <Route path="reports" element={<ReportsPage />} />
          {placeholderRoutes.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              element={<PlaceholderPage title={route.title} description={route.description} />}
            />
          ))}
          <Route path="404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}

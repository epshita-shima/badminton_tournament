import {
  LayoutDashboard,
  Radio,
  Shield,
  Swords,
  Trophy,
  LandPlot,
  UserCog,
  UserPlus,
  Users,
  BadgeCheck,
  FileText,
} from 'lucide-react'

const ADMIN_ROLES = ['super_admin', 'tournament_admin']
const CONSOLE_ROLES = ['super_admin', 'tournament_admin', 'scorekeeper', 'viewer']
const SCORING_ROLES = ['super_admin', 'tournament_admin', 'scorekeeper']

export const navigationItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, roles: CONSOLE_ROLES },
  { label: 'Tournaments', path: '/tournaments', icon: Trophy, roles: ADMIN_ROLES },
  { label: 'Qualification', path: '/qualification', icon: BadgeCheck, roles: ADMIN_ROLES },
  { label: 'Matches', path: '/matches', icon: Swords, roles: SCORING_ROLES },
  { label: 'Live Scoreboard', path: '/live', icon: Radio, live: true, roles: CONSOLE_ROLES },
  { label: 'Reports', path: '/reports', icon: FileText, roles: CONSOLE_ROLES },
  { label: 'Players', path: '/manage/players', icon: Users, roles: ADMIN_ROLES },
  { label: 'Players', path: '/players', icon: Users, roles: ['viewer'] },
  { label: 'Teams', path: '/teams', icon: Shield, roles: ADMIN_ROLES },
  {
    label: 'Team Registration',
    path: '/teams/register',
    icon: UserPlus,
    roles: ADMIN_ROLES,
  },
  { label: 'Courts', path: '/courts', icon: LandPlot, roles: ADMIN_ROLES },
  { label: 'Users', path: '/users', icon: UserCog, roles: ADMIN_ROLES },
]

export const navigationGroups = [
  {
    label: 'Overview',
    items: navigationItems.filter((item) => item.path === '/'),
  },
  {
    label: 'Competition',
    items: navigationItems.filter((item) =>
      ['/tournaments', '/qualification', '/matches', '/live', '/reports'].includes(item.path),
    ),
  },
  {
    label: 'Participants',
    items: navigationItems.filter((item) =>
      ['/manage/players', '/players', '/teams', '/teams/register'].includes(item.path),
    ),
  },
  {
    label: 'Venue',
    items: navigationItems.filter((item) => item.path === '/courts'),
  },
  {
    label: 'Administration',
    items: navigationItems.filter((item) => item.path === '/users'),
  },
]

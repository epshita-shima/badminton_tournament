import {
  LandPlot,
  Plus,
  Radio,
  Shield,
  Swords,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react'
import { ButtonLink } from '../common/Button.jsx'
import { canManageTournaments } from '../../utils/authz.js'

export function DashboardQuickActions({ role }) {
  const canManage = canManageTournaments(role)
  const actions = []

  if (canManage) {
    actions.push(
      { to: '/tournaments/new', label: 'Create Tournament', icon: Plus, variant: 'primary' },
      { to: '/teams/register', label: 'Register Team', icon: UserPlus, variant: 'secondary' },
      { to: '/matches/new', label: 'Create Match', icon: Swords, variant: 'secondary' },
      { to: '/teams', label: 'Manage Teams', icon: Shield, variant: 'light' },
      { to: '/courts', label: 'Manage Courts', icon: LandPlot, variant: 'light' },
      { to: '/live', label: 'Open Live Scoring', icon: Radio, variant: 'gold' },
    )
  } else if (role === 'scorekeeper') {
    actions.push(
      { to: '/live', label: 'Open Live Scoring', icon: Radio, variant: 'gold' },
      { to: '/matches', label: 'View Matches', icon: Swords, variant: 'light' },
    )
  } else {
    actions.push(
      { to: '/live', label: 'Live Scoreboard', icon: Radio, variant: 'gold' },
      { to: '/players', label: 'View Players', icon: Users, variant: 'light' },
    )
  }

  if (!actions.length) {
    return null
  }

  return (
    <section className="dashboard-quick-actions">
      <div className="mb-3 flex items-center gap-2">
        <Trophy size={16} className="text-[var(--accent)]" aria-hidden="true" />
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Quick actions</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <ButtonLink key={action.to} to={action.to} variant={action.variant} size="sm" icon={action.icon} title={action.label}>
            {action.label}
          </ButtonLink>
        ))}
      </div>
    </section>
  )
}

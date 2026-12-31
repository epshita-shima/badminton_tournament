import {
  Activity,
  CalendarDays,
  CheckCircle2,
  FilePenLine,
  Radio,
  Swords,
  Trophy,
  UserRound,
  Users,
  Clock3,
} from 'lucide-react'
import { StatCard } from '../common/StatCard.jsx'

const KPI_CARDS = [
  { key: 'totalTournaments', label: 'Total Tournaments', hint: 'Authorized tournaments', icon: Trophy, tone: 'gold' },
  { key: 'draftTournaments', label: 'Draft Tournaments', hint: 'Not yet published', icon: FilePenLine },
  { key: 'upcomingTournaments', label: 'Upcoming Tournaments', hint: 'Scheduled events', icon: CalendarDays, tone: 'gold' },
  { key: 'ongoingTournaments', label: 'Ongoing Tournaments', hint: 'Currently in progress', icon: Activity, tone: 'red' },
  { key: 'totalTeams', label: 'Total Teams', hint: 'Registered teams', icon: Users },
  { key: 'totalPlayers', label: 'Total Players', hint: 'Players on registered teams', icon: UserRound },
  { key: 'totalMatches', label: 'Total Matches', hint: 'Excludes cancelled matches', icon: Swords },
  { key: 'liveMatches', label: 'Live Matches', hint: 'Currently being scored', icon: Radio, tone: 'red' },
  { key: 'upcomingMatches', label: 'Upcoming Matches', hint: 'Scheduled or ready', icon: Clock3, tone: 'gold' },
  { key: 'completedMatches', label: 'Completed Matches', hint: 'Finished with a result', icon: CheckCircle2 },
]

export function DashboardKpiGrid({ kpis }) {
  return (
    <section className="dashboard-kpi-grid">
      {KPI_CARDS.map((card) => (
        <StatCard
          key={card.key}
          label={card.label}
          value={String(kpis?.[card.key] ?? 0)}
          hint={card.hint}
          icon={card.icon}
          tone={card.tone}
        />
      ))}
    </section>
  )
}

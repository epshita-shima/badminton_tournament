import { navigationItems } from '../routes/navigation.js'

const APP_TITLE = 'Badminton Tournament Management'

const ROUTE_META = [
  { match: /^\/$/, title: 'Dashboard' },
  { match: /^\/tournaments\/new$/, title: 'Create Tournament', nested: true },
  { match: /^\/tournaments\/[^/]+\/edit$/, title: 'Edit Tournament', nested: true, entity: 'tournament' },
  { match: /^\/tournaments\/[^/]+$/, title: 'Tournament Details', nested: true, entity: 'tournament' },
  { match: /^\/tournaments$/, title: 'Tournaments' },
  { match: /^\/manage\/players\/[^/]+\/edit$/, title: 'Edit Player', nested: true, entity: 'player' },
  { match: /^\/manage\/players\/[^/]+$/, title: 'Player Profile', nested: true, entity: 'player' },
  { match: /^\/manage\/players$/, title: 'Players' },
  { match: /^\/teams\/register$/, title: 'Team Registration', nested: true },
  { match: /^\/teams\/[^/]+\/edit$/, title: 'Edit Team', nested: true, entity: 'team' },
  { match: /^\/teams\/[^/]+$/, title: 'Team Details', nested: true, entity: 'team' },
  { match: /^\/teams$/, title: 'Teams' },
  { match: /^\/qualification$/, title: 'Qualification' },
  { match: /^\/matches\/new$/, title: 'Create Match', nested: true },
  { match: /^\/matches\/[^/]+\/edit$/, title: 'Edit Match', nested: true, entity: 'match' },
  { match: /^\/matches\/[^/]+\/live$/, title: 'Live Scoring', nested: true, entity: 'match' },
  { match: /^\/matches\/[^/]+$/, title: 'Match Details', nested: true, entity: 'match' },
  { match: /^\/matches$/, title: 'Matches' },
  { match: /^\/courts$/, title: 'Courts' },
  { match: /^\/live$/, title: 'Live Scoreboard' },
  { match: /^\/users$/, title: 'Users' },
  { match: /^\/reports$/, title: 'Reports' },
  { match: /^\/settings$/, title: 'Settings' },
  { match: /^\/404$/, title: 'Page Not Found' },
]

export function getRouteMeta(pathname) {
  return ROUTE_META.find((item) => item.match.test(pathname)) || { title: 'Page Not Found' }
}

export function getDocumentTitle(title) {
  return title ? `${title} · ${APP_TITLE}` : APP_TITLE
}

export function canOpenConsolePath(role, path) {
  if (!role || !path) return false
  if (path === '/') return true

  return navigationItems.some((item) => item.path === path && (!item.roles || item.roles.includes(role)))
}

export function isNavItemActive(itemPath, pathname) {
  if (!itemPath || !pathname) return false
  if (itemPath === '/') return pathname === '/'
  if (itemPath === '/live') return pathname === '/live'
  if (itemPath === '/players') return pathname === '/players' || pathname.startsWith('/players/')
  if (itemPath === '/teams') {
    return pathname === '/teams' || (pathname.startsWith('/teams/') && pathname !== '/teams/register')
  }

  return pathname === itemPath || pathname.startsWith(`${itemPath}/`)
}

export function getRouteEntityIds(pathname) {
  const tournamentMatch = pathname.match(/^\/tournaments\/([^/]+)(?:\/edit)?$/)
  const playerMatch = pathname.match(/^\/manage\/players\/([^/]+)(?:\/edit)?$/)
  const teamMatch = pathname.match(/^\/teams\/([^/]+)(?:\/edit)?$/)
  const matchMatch = pathname.match(/^\/matches\/([^/]+)(?:\/(?:edit|live))?$/)

  return {
    tournamentId: tournamentMatch && tournamentMatch[1] !== 'new' ? tournamentMatch[1] : '',
    playerId: playerMatch ? playerMatch[1] : '',
    teamId: teamMatch && teamMatch[1] !== 'register' ? teamMatch[1] : '',
    matchId: matchMatch && matchMatch[1] !== 'new' ? matchMatch[1] : '',
  }
}

function entityLabel(entity, fallback, loadingLabel) {
  if (entity?.loading) return loadingLabel
  return entity?.label || fallback
}

function parentCrumb(role, label, path) {
  return canOpenConsolePath(role, path) ? { label, to: path } : { label }
}

export function buildConsoleBreadcrumbs(pathname, role, entities = {}) {
  const meta = getRouteMeta(pathname)
  if (!meta.nested) return []

  const crumbs = [parentCrumb(role, 'Dashboard', '/')]

  if (pathname.startsWith('/tournaments/')) {
    crumbs.push(parentCrumb(role, 'Tournaments', '/tournaments'))
    if (pathname.endsWith('/edit')) {
      const tournamentId = getRouteEntityIds(pathname).tournamentId
      crumbs.push({
        label: entityLabel(entities.tournament, 'Tournament', 'Loading tournament...'),
        to: tournamentId ? `/tournaments/${tournamentId}` : undefined,
      })
      crumbs.push({ label: 'Edit Tournament' })
    } else if (pathname === '/tournaments/new') {
      crumbs.push({ label: 'Create Tournament' })
    } else {
      crumbs.push({ label: entityLabel(entities.tournament, 'Tournament Details', 'Loading tournament...') })
    }
    return crumbs
  }

  if (pathname.startsWith('/manage/players/')) {
    crumbs.push(parentCrumb(role, 'Players', '/manage/players'))
    if (pathname.endsWith('/edit')) {
      const playerId = getRouteEntityIds(pathname).playerId
      crumbs.push({
        label: entityLabel(entities.player, 'Player', 'Loading player...'),
        to: playerId ? `/manage/players/${playerId}` : undefined,
      })
      crumbs.push({ label: 'Edit Player' })
    } else {
      crumbs.push({ label: entityLabel(entities.player, 'Player Profile', 'Loading player...') })
    }
    return crumbs
  }

  if (pathname === '/teams/register') {
    crumbs.push(parentCrumb(role, 'Teams', '/teams'))
    crumbs.push({ label: 'Team Registration' })
    return crumbs
  }

  if (pathname.startsWith('/teams/')) {
    crumbs.push(parentCrumb(role, 'Teams', '/teams'))
    if (pathname.endsWith('/edit')) {
      const teamId = getRouteEntityIds(pathname).teamId
      crumbs.push({
        label: entityLabel(entities.team, 'Team', 'Loading team...'),
        to: teamId ? `/teams/${teamId}` : undefined,
      })
      crumbs.push({ label: 'Edit Team' })
    } else {
      crumbs.push({ label: entityLabel(entities.team, 'Team Details', 'Loading team...') })
    }
    return crumbs
  }

  if (pathname.startsWith('/matches/')) {
    crumbs.push(parentCrumb(role, 'Matches', '/matches'))
    if (pathname === '/matches/new') {
      crumbs.push({ label: 'Create Match' })
      return crumbs
    }

    const matchId = getRouteEntityIds(pathname).matchId
    const matchLabel = entityLabel(entities.match, 'Match', 'Loading match...')
    if (pathname.endsWith('/edit') || pathname.endsWith('/live')) {
      crumbs.push({
        label: matchLabel,
        to: matchId ? `/matches/${matchId}` : undefined,
      })
      crumbs.push({ label: pathname.endsWith('/live') ? 'Live Scoring' : 'Edit Match' })
      return crumbs
    }

    crumbs.push({ label: entityLabel(entities.match, 'Match Details', 'Loading match...') })
    return crumbs
  }

  return crumbs
}

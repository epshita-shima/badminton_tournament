import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  buildConsoleBreadcrumbs,
  canOpenConsolePath,
  getRouteEntityIds,
  getRouteMeta,
  isNavItemActive,
} from '../src/utils/navigationMeta.js'

describe('navigation metadata', () => {
  test('standardizes list and nested page titles', () => {
    assert.equal(getRouteMeta('/').title, 'Dashboard')
    assert.equal(getRouteMeta('/tournaments').title, 'Tournaments')
    assert.equal(getRouteMeta('/tournaments/abc').title, 'Tournament Details')
    assert.equal(getRouteMeta('/reports').title, 'Reports')
    assert.equal(getRouteMeta('/matches/abc/live').title, 'Live Scoring')
    assert.equal(getRouteMeta('/teams/register').title, 'Team Registration')
  })

  test('keeps nested routes highlighting the parent sidebar item', () => {
    assert.equal(isNavItemActive('/tournaments', '/tournaments/abc/edit'), true)
    assert.equal(isNavItemActive('/teams', '/teams/abc'), true)
    assert.equal(isNavItemActive('/teams', '/teams/register'), false)
    assert.equal(isNavItemActive('/teams/register', '/teams/register'), true)
    assert.equal(isNavItemActive('/matches', '/matches/abc/live'), true)
    assert.equal(isNavItemActive('/live', '/matches/abc/live'), false)
    assert.equal(isNavItemActive('/manage/players', '/manage/players/abc'), true)
  })

  test('does not treat create or registration paths as entity ids', () => {
    assert.equal(getRouteEntityIds('/tournaments/new').tournamentId, '')
    assert.equal(getRouteEntityIds('/teams/register').teamId, '')
    assert.equal(getRouteEntityIds('/matches/new').matchId, '')
    assert.equal(getRouteEntityIds('/matches/abc/live').matchId, 'abc')
  })

  test('builds role-aware breadcrumbs without unauthorized parent links', () => {
    const adminCrumbs = buildConsoleBreadcrumbs('/tournaments/abc/edit', 'tournament_admin', {
      tournament: { label: 'Open 2026' },
    })
    assert.deepEqual(
      adminCrumbs.map((item) => item.label),
      ['Dashboard', 'Tournaments', 'Open 2026', 'Edit Tournament'],
    )
    assert.equal(adminCrumbs[1].to, '/tournaments')
    assert.equal(adminCrumbs[2].to, '/tournaments/abc')

    const scorekeeperCrumbs = buildConsoleBreadcrumbs('/matches/abc/live', 'scorekeeper', {
      match: { label: 'MNR-003' },
    })
    assert.deepEqual(
      scorekeeperCrumbs.map((item) => item.label),
      ['Dashboard', 'Matches', 'MNR-003', 'Live Scoring'],
    )
    assert.equal(scorekeeperCrumbs[1].to, '/matches')

    const viewerCrumbs = buildConsoleBreadcrumbs('/matches/abc', 'viewer', {
      match: { label: 'MNR-003' },
    })
    assert.equal(viewerCrumbs[1].label, 'Matches')
    assert.equal(viewerCrumbs[1].to, undefined)
    assert.equal(canOpenConsolePath('viewer', '/matches'), false)
    assert.equal(canOpenConsolePath('scorekeeper', '/reports'), true)
    assert.equal(canOpenConsolePath('viewer', '/reports'), true)
  })
})

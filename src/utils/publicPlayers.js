export function formatWinPercentage(value) {
  if (value == null) {
    return '—'
  }

  return `${value}%`
}

export function matchResultLabel(result, status) {
  if (result === 'Win' || result === 'Loss') {
    return result
  }

  if (status === 'live') {
    return 'Live'
  }

  if (status === 'cancelled') {
    return 'Cancelled'
  }

  return 'Pending'
}

export function participationLabel(status) {
  if (status === 'registered') {
    return 'Registered'
  }

  if (status === 'withdrawn') {
    return 'Withdrawn'
  }

  if (status === 'disqualified') {
    return 'Disqualified'
  }

  return status || '—'
}

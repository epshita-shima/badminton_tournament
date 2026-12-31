export const QUALIFICATION_STATUS_LABELS = {
  pending: 'Pending',
  qualified: 'Qualified',
  eliminated: 'Eliminated',
  withdrawn: 'Withdrawn',
}

export function qualificationStatusLabel(status) {
  return QUALIFICATION_STATUS_LABELS[status] || 'Pending'
}

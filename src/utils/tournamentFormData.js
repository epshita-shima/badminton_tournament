export function buildTournamentFormData(form) {
  const data = new FormData()

  data.append('name', form.name || '')
  data.append('description', form.description || '')
  data.append('organizer', form.organizer || '')
  data.append('venue', form.venue || '')
  data.append('tournamentDate', form.tournamentDate || '')
  data.append('registrationStartDate', form.registrationStartDate || '')
  data.append('registrationEndDate', form.registrationEndDate || '')
  data.append('bannerUrl', form.bannerUrl || '')
  data.append('scoringConfig', JSON.stringify(form.scoringConfig || {}))
  data.append('assignedAdminIds', JSON.stringify(form.assignedAdminIds || []))

  if (form.bannerFile) {
    data.append('banner', form.bannerFile)
  }

  return data
}

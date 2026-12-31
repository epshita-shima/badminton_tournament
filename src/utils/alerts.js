import Swal from 'sweetalert2'

function themedAlert(options) {
  return Swal.fire({
    buttonsStyling: false,
    reverseButtons: true,
    customClass: {
      container: 'btm-swal-container',
      popup: 'btm-swal',
      title: 'btm-swal-title',
      htmlContainer: 'btm-swal-text',
      confirmButton: 'btm-swal-confirm',
      cancelButton: 'btm-swal-cancel',
      icon: 'btm-swal-icon',
    },
    ...options,
  })
}

export function showSuccessAlert({ title, message }) {
  return themedAlert({
    icon: 'success',
    title,
    text: message,
    confirmButtonText: 'OK',
  })
}

export function showErrorAlert({ title = 'Unable to register teams', message }) {
  return themedAlert({
    icon: 'error',
    title,
    text: message,
    confirmButtonText: 'OK',
  })
}

export function showConfirmAlert({
  title,
  message,
  confirmButtonText = 'Register Teams',
  inputPlaceholder,
} = {}) {
  return themedAlert({
    icon: 'question',
    title,
    text: message,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'Cancel',
    ...(inputPlaceholder
      ? {
          input: 'textarea',
          inputPlaceholder,
          inputAttributes: { maxlength: 500 },
        }
      : {}),
  })
}

function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function showDeletePlayerAlert({ player, imageUrl, onConfirm }) {
  const safeName = escapeHtml(player?.name || 'this player')
  const initials = escapeHtml(
    (player?.name || '?')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?',
  )
  const photo = imageUrl
    ? `<img src="${escapeHtml(imageUrl)}" alt="" class="btm-swal-player-photo" />`
    : `<span class="btm-swal-player-fallback">${initials}</span>`

  return themedAlert({
    icon: 'error',
    title: 'Delete player?',
    html: `
      <div class="btm-swal-player">
        ${photo}
        <strong>${safeName}</strong>
      </div>
      <p>This permanently removes the player only when no team, match, tournament, or scoring history exists. If historical records are found, deletion will be blocked and existing results will stay unchanged.</p>
    `,
    showCancelButton: true,
    confirmButtonText: 'Delete',
    cancelButtonText: 'Cancel',
    focusCancel: true,
    showLoaderOnConfirm: true,
    allowOutsideClick: () => !Swal.isLoading(),
    customClass: {
      container: 'btm-swal-container',
      popup: 'btm-swal btm-swal-delete',
      title: 'btm-swal-title',
      htmlContainer: 'btm-swal-text',
      confirmButton: 'btm-swal-confirm btm-swal-confirm-danger',
      cancelButton: 'btm-swal-cancel',
      icon: 'btm-swal-icon btm-swal-icon-danger',
    },
    preConfirm: async () => {
      try {
        await onConfirm()
        return true
      } catch (error) {
        Swal.showValidationMessage(error?.message || 'Unable to delete player.')
        return false
      }
    },
  })
}

export function showDeleteTeamAlert({ team, onConfirm }) {
  const safeName = escapeHtml(team?.name || 'this team')

  return themedAlert({
    icon: 'error',
    title: 'Delete team?',
    html: `
      <div class="btm-swal-player">
        <strong>${safeName}</strong>
      </div>
      <p>Deleting a team may affect tournament and match records. Permanent deletion is allowed only when the team has no match, scoring, or qualification history. Players are never deleted with the team.</p>
    `,
    showCancelButton: true,
    confirmButtonText: 'Delete',
    cancelButtonText: 'Cancel',
    focusCancel: true,
    showLoaderOnConfirm: true,
    allowOutsideClick: () => !Swal.isLoading(),
    customClass: {
      container: 'btm-swal-container',
      popup: 'btm-swal btm-swal-delete',
      title: 'btm-swal-title',
      htmlContainer: 'btm-swal-text',
      confirmButton: 'btm-swal-confirm btm-swal-confirm-danger',
      cancelButton: 'btm-swal-cancel',
      icon: 'btm-swal-icon btm-swal-icon-danger',
    },
    preConfirm: async () => {
      try {
        await onConfirm()
        return true
      } catch (error) {
        Swal.showValidationMessage(error?.message || 'Unable to delete team.')
        return false
      }
    },
  })
}

export function getRequestErrorMessage(error, fallback = 'Unable to register teams.') {
  if (!error) {
    return fallback
  }

  if (error.status === 'FETCH_ERROR') {
    return 'Unable to reach the server. Check your connection and try again.'
  }

  if (error.status === 'TIMEOUT_ERROR') {
    return 'The registration request timed out. Please try again.'
  }

  if (error.status === 401) {
    return error.data?.message || 'Your session has expired. Please sign in again.'
  }

  if (error.status === 403) {
    return error.data?.message || 'You are not allowed to register teams.'
  }

  if (error.data?.message) {
    return error.data.message
  }

  if (Array.isArray(error.data?.details) && error.data.details.length > 0) {
    return error.data.details.filter(Boolean).join(' ')
  }

  if (typeof error.error === 'string' && error.error.trim()) {
    return error.error
  }

  return fallback
}

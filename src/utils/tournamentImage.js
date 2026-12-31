const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const ACCEPTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
const MAX_FILE_SIZE = 5 * 1024 * 1024

function getExtension(fileName = '') {
  const index = fileName.lastIndexOf('.')
  return index >= 0 ? fileName.slice(index).toLowerCase() : ''
}

export function validateTournamentImage(file) {
  if (!file) {
    return ''
  }

  const extension = getExtension(file.name)
  const typeAllowed = ACCEPTED_TYPES.includes(file.type) || (!file.type && ACCEPTED_EXTENSIONS.includes(extension))
  const extensionAllowed = !extension || ACCEPTED_EXTENSIONS.includes(extension)

  if (!typeAllowed || !extensionAllowed) {
    return 'Please choose a JPG, JPEG, PNG, or WEBP image.'
  }

  if (file.size > MAX_FILE_SIZE) {
    return 'Tournament image must be 5 MB or smaller.'
  }

  return ''
}

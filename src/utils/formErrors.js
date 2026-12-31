export function countFieldErrors(errors = {}) {
  return Object.values(errors).filter(Boolean).length
}

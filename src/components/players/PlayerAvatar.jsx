import { resolveMediaUrl } from '../../utils/media.js'

export function PlayerAvatar({ player, size = 'md' }) {
  const dimension =
    size === 'xl' ? 'h-20 w-20 text-lg' : size === 'lg' ? 'h-14 w-14 text-base' : 'h-10 w-10 text-sm'
  const image = resolveMediaUrl(player?.profileImage)
  const initials = (player?.name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  if (image) {
    return <img src={image} alt={player?.name || 'Player'} className={`${dimension} rounded-full object-cover`} />
  }

  return (
    <span
      className={`inline-flex ${dimension} items-center justify-center rounded-full bg-[var(--accent-muted)] font-semibold text-[var(--accent)]`}
    >
      {initials || '?'}
    </span>
  )
}

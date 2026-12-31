import { useSelector } from 'react-redux'

export function useAuth() {
  const { user, accessToken, status } = useSelector((state) => state.auth)

  return {
    user,
    accessToken,
    status,
    isAuthenticated: status === 'authenticated' && Boolean(user),
    isBootstrapping: status === 'idle' || status === 'loading',
  }
}

import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useRefreshSessionMutation } from '../../features/auth/authApi.js'
import { clearCredentials, setAuthStatus, setCredentials } from '../../features/auth/authSlice.js'

let restorePromise = null

export function AuthBootstrap({ children }) {
  const dispatch = useDispatch()
  const [refreshSession] = useRefreshSessionMutation()

  useEffect(() => {
    let cancelled = false

    async function restoreSession() {
      if (window.location.pathname.startsWith('/live-scoreboard/')) {
        dispatch(setAuthStatus('unauthenticated'))
        return
      }

      dispatch(setAuthStatus('loading'))

      try {
        if (!restorePromise) {
          restorePromise = refreshSession().unwrap()
        }

        const result = await restorePromise
        if (!cancelled) {
          dispatch(setCredentials({ user: result.user, accessToken: result.accessToken }))
        }
      } catch {
        if (!cancelled) {
          dispatch(clearCredentials())
        }
      }
    }

    restoreSession()

    return () => {
      cancelled = true
    }
  }, [dispatch, refreshSession])

  return children
}

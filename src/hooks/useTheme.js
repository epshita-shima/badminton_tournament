import { useDispatch, useSelector } from 'react-redux'
import { setTheme, toggleTheme } from '../features/theme/themeSlice.js'

export function useTheme() {
  const dispatch = useDispatch()
  const mode = useSelector((state) => state.theme.mode)

  return {
    mode,
    isDark: mode === 'dark',
    setTheme: (nextMode) => dispatch(setTheme(nextMode)),
    toggleTheme: () => dispatch(toggleTheme()),
  }
}

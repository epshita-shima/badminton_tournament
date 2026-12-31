import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { writeStoredTheme } from '../../utils/storage.js'

export function ThemeProvider({ children }) {
  const mode = useSelector((state) => state.theme.mode)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode)
    writeStoredTheme(mode)
  }, [mode])

  return children
}

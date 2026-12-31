import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme.js'
import { Button } from './Button.jsx'

export function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <Button
      variant="light"
      iconOnly
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </Button>
  )
}

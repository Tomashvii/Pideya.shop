import { useTheme } from '../lib/theme'
import { MoonIcon, SunIcon } from './Icons'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const light = theme === 'light'
  return (
    <button
      type="button"
      onClick={toggle}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-space-600 text-ink-soft transition-colors hover:border-ink-mute hover:text-ink ${className}`}
      aria-label={light ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
      title={light ? 'Modo oscuro' : 'Modo claro'}
    >
      {light ? <MoonIcon /> : <SunIcon />}
    </button>
  )
}

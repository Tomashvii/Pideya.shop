import { useTheme } from '../lib/theme'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const light = theme === 'light'
  return (
    <button
      type="button"
      onClick={toggle}
      className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-space-600 text-ink-soft transition-colors hover:border-ink-mute hover:text-ink ${className}`}
      aria-label={light ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
      title={light ? 'Modo oscuro' : 'Modo claro'}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {light
          ? <path d="M20.5 14.1A8.5 8.5 0 1 1 9.9 3.5a6.8 6.8 0 0 0 10.6 10.6Z" />
          : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></>}
      </svg>
    </button>
  )
}

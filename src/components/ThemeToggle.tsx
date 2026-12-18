import { useTheme } from '../theme/theme-context'

// Il pulsante mostra il tema in cui porta: icona ed etichetta per gli screen reader
const TARGETS = {
  dark: { icon: 'bi-sun', label: 'Tema chiaro' },
  light: { icon: 'bi-moon-stars', label: 'Tema scuro' },
}

// ThemeToggle: passa dal tema scuro al chiaro e indietro
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { icon, label } = TARGETS[theme]

  return (
    <button type="button" className="icon-button" onClick={toggleTheme}>
      <i className={`bi ${icon}`} aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </button>
  )
}

import { useEffect, useState, type ReactNode } from 'react'
import { THEME_STORAGE_KEY, ThemeContext, type Theme } from './theme-context'

// getInitialTheme: quello che lo script di index.html ha già messo su <html>, prima di React
function getInitialTheme(): Theme {
  return document.documentElement.dataset.bsTheme === 'light' ? 'light' : 'dark'
}

interface ThemeProviderProps {
  children: ReactNode
}

// ThemeProvider: tiene il tema, lo mette su <html> per Bootstrap e per i token, e lo salva
export default function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  // Tema applicato e salvato a ogni cambio; il try/catch copre la navigazione privata e lo spazio pieno
  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Senza salvataggio il tema vale fino alla chiusura della pagina
    }
  }, [theme])

  function toggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

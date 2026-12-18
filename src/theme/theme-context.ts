import { createContext, useContext } from 'react'

export type Theme = 'dark' | 'light'

// La voce del localStorage col tema; la legge anche lo script in index.html, scritto a mano
export const THEME_STORAGE_KEY = 'theme'

// Valore del Context: il tema di adesso e il modo di cambiarlo
interface ThemeContextValue {
  theme: Theme
  toggleTheme: () => void
}

// ThemeContext: null fuori da ThemeProvider, così un uso sbagliato si vede subito
export const ThemeContext = createContext<ThemeContextValue | null>(null)

// useTheme: il tema per i componenti; fuori da ThemeProvider è un errore di chi scrive il codice
export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme va usato dentro ThemeProvider')
  return value
}

import { afterEach, vi } from 'vitest'
// Matcher di jest-dom (toBeInTheDocument…) coi loro tipi per Vitest
import '@testing-library/jest-dom/vitest'

// Pulizia dopo ogni test: Testing Library smonta da sola (globals: true); il localStorage si svuota, così preferiti e recenti non passano da un test all'altro, e fetch, Math.random e l'orologio finti tornano veri
afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

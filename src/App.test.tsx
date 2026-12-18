import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { describe, expect, test } from 'vitest'
import App from './App'
import { setupStore } from './store/store'
import { respondWith } from './test/fetch'
import { RAW_BOHEMIAN_RHAPSODY } from './test/tracks'
import ThemeProvider from './theme/ThemeProvider'

// renderAt: l'app intera a partire da un indirizzo, con uno store nuovo
function renderAt(path: string) {
  render(
    <Provider store={setupStore()}>
      <ThemeProvider>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>,
  )
}

// Test 11: l'app intera, con le rotte, la sidebar e lo store insieme
describe('App', () => {
  // Il cuore di una card aggiorna il badge della sidebar, e il brano compare nella pagina Preferiti
  test('il cuore di una card aggiorna il badge e la pagina Preferiti', async () => {
    respondWith({ data: [RAW_BOHEMIAN_RHAPSODY] })
    renderAt('/search?q=queen')
    const user = userEvent.setup()
    const [sidebar] = screen.getAllByRole('navigation', { name: 'Principale' })

    const heart = await screen.findByRole('button', { name: 'Salva nei preferiti: Bohemian Rhapsody' })
    await user.click(heart)
    expect(heart).toHaveAttribute('aria-pressed', 'true')
    const likedLink = within(sidebar).getByRole('link', { name: /Preferiti/ })
    expect(likedLink).toHaveTextContent('1 brano')

    await user.click(likedLink)
    expect(screen.getByRole('heading', { level: 1, name: 'Preferiti' })).toBeInTheDocument()
    expect(within(screen.getByRole('table')).getByText('Bohemian Rhapsody')).toBeInTheDocument()
  })

  // Un indirizzo che non esiste mostra la 404 dentro il layout, col ritorno alla Home
  test('mostra la 404 per un indirizzo sconosciuto', () => {
    renderAt('/qualcosa')
    expect(screen.getByRole('heading', { level: 1, name: 'Questa pagina non esiste' })).toBeInTheDocument()
    expect(document.title).toBe('Pagina non trovata · EpiTunesV.2')
    expect(screen.getByRole('link', { name: 'Torna alla Home' })).toHaveAttribute('href', '/')
    // Sidebar e barra mobile: il CSS ne mostra una sola, ma jsdom non lo applica
    expect(screen.getAllByRole('navigation', { name: 'Principale' })).toHaveLength(2)
  })
})

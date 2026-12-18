import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { describe, expect, test } from 'vitest'
import { setupStore } from '../store/store'
import { respondWith } from '../test/fetch'
import { RAW_BEGGIN, RAW_BOHEMIAN_RHAPSODY, RAW_LEVITATING } from '../test/tracks'
import SearchResults from './SearchResults'

// renderSearch: la pagina dei risultati su /search?q=…, con uno store nuovo
function renderSearch(query: string) {
  render(
    <Provider store={setupStore()}>
      <MemoryRouter initialEntries={[`/search?q=${query}`]}>
        <SearchResults />
      </MemoryRouter>
    </Provider>,
  )
}

// getCardTitles: i titoli delle card, nell'ordine della pagina
function getCardTitles() {
  return screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
}

// Test 10: la pagina dei risultati, l'ordinamento e la ricerca senza brani
describe('SearchResults', () => {
  test('mostra i risultati e li ordina per titolo e per durata', async () => {
    respondWith({ data: [RAW_BOHEMIAN_RHAPSODY, RAW_BEGGIN, RAW_LEVITATING] })
    renderSearch('queen')

    expect(screen.getByRole('heading', { level: 1, name: 'Risultati per «queen»' })).toBeInTheDocument()
    await screen.findByRole('heading', { level: 3, name: 'Bohemian Rhapsody' })
    expect(getCardTitles()).toEqual(['Bohemian Rhapsody', "Beggin'", 'Levitating'])

    const user = userEvent.setup()
    await user.selectOptions(screen.getByLabelText('Ordina per'), 'title')
    expect(getCardTitles()).toEqual(["Beggin'", 'Bohemian Rhapsody', 'Levitating'])

    await user.selectOptions(screen.getByLabelText('Ordina per'), 'duration')
    expect(getCardTitles()).toEqual(['Levitating', "Beggin'", 'Bohemian Rhapsody'])
  })

  test('senza brani dice che non ha trovato niente', async () => {
    respondWith({ data: [] })
    renderSearch('xqzwv')

    expect(await screen.findByRole('heading', { level: 1, name: 'Nessun brano trovato per «xqzwv»' })).toBeInTheDocument()
    expect(screen.getByText("Controlla l'ortografia o prova con altre parole.")).toBeInTheDocument()
  })
})

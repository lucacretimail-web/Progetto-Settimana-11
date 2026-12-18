import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { API_URL } from '../api/deezer'
import { getInitialPlayerState } from '../store/player-slice'
import { setupStore } from '../store/store'
import { getLastUrl, respondWith } from '../test/fetch'
import { BEGGIN, BOHEMIAN_RHAPSODY } from '../test/tracks'
import type { Track } from '../types/music'
import Player from './Player'

// Il link nuovo che track/<id> dà al posto di quello scaduto
const FRESH_PREVIEW = 'https://cdnt-preview.dzcdn.net/bohemian-nuovo.mp3'

// renderPlayer: il player con una coda già in riproduzione, e il suo <audio> (che non ha un ruolo da cercare)
function renderPlayer(queue: Track[]) {
  const store = setupStore({ player: { ...getInitialPlayerState(), queue, isPlaying: true } })
  const { container } = render(
    <Provider store={store}>
      <MemoryRouter>
        <Player />
      </MemoryRouter>
    </Provider>,
  )
  return container.querySelector('audio')!
}

// Test extra: il rinnovo dell'anteprima scaduta e il brano senza anteprima, provati finora solo nel browser
describe('Player', () => {
  // jsdom non suona: play e pause finti, per vedere cosa chiede il player all'<audio>
  const play = vi.fn(() => Promise.resolve())
  const pause = vi.fn()
  beforeEach(() => {
    play.mockClear()
    pause.mockClear()
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play)
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(pause)
  })

  test('un link scaduto si rinnova una volta sola, poi il player si arrende', async () => {
    respondWith({ preview: FRESH_PREVIEW })
    const audio = renderPlayer([BOHEMIAN_RHAPSODY])
    expect(audio).toHaveAttribute('src', BOHEMIAN_RHAPSODY.preview)
    play.mockClear()

    // Primo errore: chiede il link nuovo a track/<id> e suona quello
    fireEvent.error(audio)
    await waitFor(() => expect(audio).toHaveAttribute('src', FRESH_PREVIEW))
    expect(getLastUrl()).toBe(`${API_URL}track/${BOHEMIAN_RHAPSODY.id}`)
    expect(play).toHaveBeenCalledOnce()

    // Secondo errore sullo stesso brano: niente altra chiamata, solo l'avviso
    fireEvent.error(audio)
    expect(await screen.findByText('Anteprima non disponibile')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledOnce()
  })

  test("se Deezer non ha più l'anteprima lo dice", async () => {
    // Un brano tolto da Deezer: anche track/<id> risponde con preview vuoto
    respondWith({ preview: '' })
    const audio = renderPlayer([BOHEMIAN_RHAPSODY])

    fireEvent.error(audio)
    expect(await screen.findByText('Anteprima non disponibile')).toBeInTheDocument()
  })

  test('un brano senza anteprima resta fermo e dopo 3 secondi passa al successivo', () => {
    vi.useFakeTimers()
    const audio = renderPlayer([{ ...BOHEMIAN_RHAPSODY, preview: '' }, BEGGIN])

    expect(screen.getByText('Anteprima non disponibile')).toBeInTheDocument()
    expect(audio).not.toHaveAttribute('src')
    expect(pause).toHaveBeenCalled()
    expect(play).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(3000))
    expect(screen.getByRole('link', { name: "Beggin'" })).toBeInTheDocument()
    expect(screen.queryByText('Anteprima non disponibile')).not.toBeInTheDocument()
    expect(play).toHaveBeenCalledOnce()
  })
})

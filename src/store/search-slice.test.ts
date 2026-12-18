import { describe, expect, test } from 'vitest'
import { getLastUrl, respondWith } from '../test/fetch'
import { BOHEMIAN_RHAPSODY, RAW_BOHEMIAN_RHAPSODY } from '../test/tracks'
import { searchSongs } from './search-slice'
import { setupStore } from './store'

// Test 9: searchSongs porta nello store i brani trovati, o l'errore
describe('searchSongs', () => {
  test('con una risposta ok mette i brani nello stato', async () => {
    respondWith({ data: [RAW_BOHEMIAN_RHAPSODY] })
    const store = setupStore()
    await store.dispatch(searchSongs('queen'))
    expect(store.getState().search).toEqual({ query: 'queen', results: [BOHEMIAN_RHAPSODY], status: 'ok', error: null })
    expect(getLastUrl()).toBe('https://striveschool-api.herokuapp.com/api/deezer/search?q=queen')
  })

  test('con HTTP 500 passa allo stato di errore, e cerca senza accenti', async () => {
    respondWith({}, 500)
    const store = setupStore()
    await store.dispatch(searchSongs('måneskin'))
    expect(store.getState().search).toMatchObject({ status: 'error', results: [] })
    expect(getLastUrl()).toContain('search?q=maneskin')
  })
})

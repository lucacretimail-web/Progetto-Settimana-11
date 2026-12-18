import { describe, expect, test } from 'vitest'
import { BEGGIN, BOHEMIAN_RHAPSODY } from '../test/tracks'
import { toggleLiked } from './liked-slice'
import { getInitialPlayerState, playQueue, setVolume, toggleShuffle } from './player-slice'
import { loadState, saveState } from './persistence'
import { setupStore } from './store'

describe('persistence', () => {
  // Test 7: saveState scrive solo le fette da conservare, e loadState le rilegge uguali; del player tornano le impostazioni, non la coda
  test('saveState scrive solo le voci da conservare e loadState le rilegge', () => {
    const store = setupStore()
    store.dispatch(toggleLiked(BEGGIN))
    store.dispatch(toggleLiked(BOHEMIAN_RHAPSODY))
    store.dispatch(playQueue({ queue: [BEGGIN], index: 0 }))
    store.dispatch(setVolume(0.3))
    store.dispatch(toggleShuffle())
    saveState(store.getState())

    expect(Object.keys(localStorage).toSorted()).toEqual(['liked', 'player', 'recent'])
    expect(loadState()).toEqual({
      liked: { list: [BOHEMIAN_RHAPSODY, BEGGIN] },
      recent: { list: [BEGGIN] },
      player: { ...getInitialPlayerState(), volume: 0.3, isShuffle: true },
    })
  })

  // Test 8: con dati rovinati loadState rinuncia, e l'app parte vuota
  test('con JSON rovinato loadState restituisce undefined', () => {
    localStorage.setItem('liked', '{rotto')
    expect(loadState()).toBeUndefined()
  })
})

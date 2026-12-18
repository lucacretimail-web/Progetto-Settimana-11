import { describe, expect, test, vi } from 'vitest'
import { BEGGIN, BOHEMIAN_RHAPSODY, LEVITATING } from '../test/tracks'
import { next, playQueue, previous, selectCurrentTrack, toggleShuffle } from './player-slice'
import { setupStore } from './store'

const QUEUE = [BOHEMIAN_RHAPSODY, BEGGIN, LEVITATING]

describe('playerSlice', () => {
  // Test 4: playQueue mette la lista come coda e parte dal brano scelto
  test('playQueue imposta coda, indice e isPlaying', () => {
    const store = setupStore()
    store.dispatch(playQueue({ queue: QUEUE, index: 1 }))
    expect(store.getState().player).toMatchObject({ queue: QUEUE, index: 1, isPlaying: true })
    expect(selectCurrentTrack(store.getState())).toEqual(BEGGIN)
  })

  // Test 5: Precedente si ferma al primo brano; Successivo dopo l'ultimo ferma la riproduzione
  test('next e previous si fermano ai capi della coda', () => {
    const store = setupStore()
    store.dispatch(playQueue({ queue: QUEUE, index: 0 }))
    store.dispatch(previous())
    expect(store.getState().player.index).toBe(0)

    store.dispatch(next())
    store.dispatch(next())
    expect(store.getState().player).toMatchObject({ index: 2, isPlaying: true })

    store.dispatch(next())
    expect(store.getState().player).toMatchObject({ index: 2, isPlaying: false })
  })

  // Test 6: in casuale next non ripete il brano corrente, anche quando il caso dà il numero più basso o il più alto
  test('con la riproduzione casuale next non ripete il brano corrente', () => {
    const store = setupStore()
    store.dispatch(playQueue({ queue: QUEUE, index: 1 }))
    store.dispatch(toggleShuffle())
    const random = vi.spyOn(Math, 'random')

    random.mockReturnValue(0)
    store.dispatch(next())
    expect(store.getState().player.index).toBe(2)

    random.mockReturnValue(0.99)
    store.dispatch(next())
    expect(store.getState().player.index).toBe(1)
  })
})

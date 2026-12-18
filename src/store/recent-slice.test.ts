import { describe, expect, test } from 'vitest'
import { BEGGIN, BOHEMIAN_RHAPSODY } from '../test/tracks'
import { playQueue } from './player-slice'
import { setupStore } from './store'

// Test 3: playQueue aggiorna anche i recenti, in testa, senza doppioni, al massimo 8
describe('recentSlice', () => {
  test('playQueue mette il brano in testa ai recenti, senza doppioni, al massimo 8', () => {
    const store = setupStore()
    store.dispatch(playQueue({ queue: [BOHEMIAN_RHAPSODY, BEGGIN], index: 1 }))
    store.dispatch(playQueue({ queue: [BOHEMIAN_RHAPSODY, BEGGIN], index: 0 }))
    store.dispatch(playQueue({ queue: [BOHEMIAN_RHAPSODY, BEGGIN], index: 1 }))
    expect(store.getState().recent.list).toEqual([BEGGIN, BOHEMIAN_RHAPSODY])

    const tenTracks = Array.from({ length: 10 }, (_, index) => ({ ...BOHEMIAN_RHAPSODY, id: index + 1 }))
    tenTracks.forEach((_, index) => store.dispatch(playQueue({ queue: tenTracks, index })))
    expect(store.getState().recent.list.map(({ id }) => id)).toEqual([10, 9, 8, 7, 6, 5, 4, 3])
  })
})

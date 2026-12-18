import { describe, expect, test } from 'vitest'
import { BEGGIN, BOHEMIAN_RHAPSODY, LEVITATING } from '../test/tracks'
import { selectLikedCount, selectLikedDuration, toggleLiked } from './liked-slice'
import { setupStore } from './store'

describe('likedSlice', () => {
  // Test 1: il cuore mette il brano intero in testa, e il secondo colpo lo toglie
  test('toggleLiked aggiunge il brano in testa e al secondo colpo lo toglie', () => {
    const store = setupStore()
    store.dispatch(toggleLiked(BEGGIN))
    store.dispatch(toggleLiked(BOHEMIAN_RHAPSODY))
    expect(store.getState().liked.list).toEqual([BOHEMIAN_RHAPSODY, BEGGIN])

    store.dispatch(toggleLiked(BOHEMIAN_RHAPSODY))
    expect(store.getState().liked.list).toEqual([BEGGIN])
  })

  // Test 2: i selettori del badge e della testata contano i brani e sommano le durate
  test('selectLikedCount e selectLikedDuration su tre brani', () => {
    const store = setupStore()
    for (const track of [BOHEMIAN_RHAPSODY, BEGGIN, LEVITATING]) store.dispatch(toggleLiked(track))
    expect(selectLikedCount(store.getState())).toBe(3)
    expect(selectLikedDuration(store.getState())).toBe(355 + 211 + 203)
  })
})

import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Track } from '../types/music'
import type { RootState } from './store'

// Stato dei preferiti: i brani interi, il più recente in testa
export interface LikedState {
  list: Track[]
}

const initialState: LikedState = { list: [] }

// likedSlice: il cuore aggiunge e toglie con la stessa azione; «Svuota» toglie tutto
const likedSlice = createSlice({
  name: 'liked',
  initialState,
  reducers: {
    toggleLiked(state, action: PayloadAction<Track>) {
      const track = action.payload
      const isLiked = state.list.some(({ id }) => id === track.id)
      state.list = isLiked ? state.list.filter(({ id }) => id !== track.id) : [track, ...state.list]
    },
    clearLiked(state) {
      state.list = []
    },
  },
})

export const { toggleLiked, clearLiked } = likedSlice.actions
export default likedSlice.reducer

// Selettori: la lista, il numero per il badge, il cuore di un brano, la durata per la testata
export const selectLiked = (state: RootState): Track[] => state.liked.list
export const selectLikedCount = (state: RootState): number => state.liked.list.length
export const selectIsLiked = (state: RootState, id: number): boolean => state.liked.list.some((track) => track.id === id)
export const selectLikedDuration = (state: RootState): number =>
  state.liked.list.reduce((total, { duration }) => total + duration, 0)

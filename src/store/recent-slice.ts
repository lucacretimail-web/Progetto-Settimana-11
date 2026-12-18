import { createSlice } from '@reduxjs/toolkit'
import type { Track } from '../types/music'
import { playQueue } from './player-slice'

// Quanti recenti tiene la Home: due righe di riquadri da 1200 px
const MAX_RECENT = 8

// Stato dei recenti: i brani avviati, il più recente in testa
export interface RecentState {
  list: Track[]
}

const initialState: RecentState = { list: [] }

// recentSlice: nessuna azione sua; ascolta playQueue, che è del player: una sola azione aggiorna due fette
const recentSlice = createSlice({
  name: 'recent',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(playQueue, (state, action) => {
      const { queue, index } = action.payload
      const track = queue[index]
      state.list = [track, ...state.list.filter(({ id }) => id !== track.id)].slice(0, MAX_RECENT)
    })
  },
})

export default recentSlice.reducer

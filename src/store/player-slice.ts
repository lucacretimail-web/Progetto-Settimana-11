import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Track } from '../types/music'
import type { RootState } from './store'

// Stato del player: la coda da cui è partito il brano, la posizione e i comandi; il secondo che avanza resta in Player
export interface PlayerState {
  queue: Track[]
  index: number
  isPlaying: boolean
  isRepeat: boolean
  isShuffle: boolean
  volume: number
}

// Volume di partenza; serve anche al muto, per riattivare l'audio quando l'app riparte già a zero
export const DEFAULT_VOLUME = 0.8

const initialState: PlayerState = { queue: [], index: 0, isPlaying: false, isRepeat: false, isShuffle: false, volume: DEFAULT_VOLUME }

// Coda e posizione del brano da suonare: le mandano card, righe e testate con la loro lista
interface PlayQueuePayload {
  queue: Track[]
  index: number
}

// playerSlice: isPlaying lo decide solo lo store, e l'<audio> lo segue
const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    playQueue(state, action: PayloadAction<PlayQueuePayload>) {
      state.queue = action.payload.queue
      state.index = action.payload.index
      state.isPlaying = true
    },
    togglePlay(state) {
      state.isPlaying = !state.isPlaying
    },
    // Successivo: in casuale un altro brano a caso; altrimenti il brano dopo, e dopo l'ultimo la riproduzione si ferma
    next(state) {
      const { length } = state.queue
      if (state.isShuffle && length > 1) {
        // Uno spostamento fra 1 e length - 1 dal brano corrente: mai lo stesso, senza ritentare
        const offset = 1 + Math.floor(Math.random() * (length - 1))
        state.index = (state.index + offset) % length
        return
      }
      if (state.index < length - 1) {
        state.index += 1
        return
      }
      state.isPlaying = false
    },
    // Precedente: al primo brano non fa niente, come nella BW2
    previous(state) {
      if (state.index > 0) state.index -= 1
    },
    toggleRepeat(state) {
      state.isRepeat = !state.isRepeat
    },
    toggleShuffle(state) {
      state.isShuffle = !state.isShuffle
    },
    // Volume tenuto fra 0 e 1, i limiti dell'<audio>
    setVolume(state, action: PayloadAction<number>) {
      state.volume = Math.min(Math.max(action.payload, 0), 1)
    },
  },
})

export const { playQueue, togglePlay, next, previous, toggleRepeat, toggleShuffle, setVolume } = playerSlice.actions
// Lo stato di partenza, per chi lo completa: i dati salvati e i test
export const { getInitialState: getInitialPlayerState } = playerSlice
export default playerSlice.reducer

// Selettori: il brano corrente (undefined con la coda vuota) e se un brano è quello corrente
export const selectCurrentTrack = (state: RootState): Track | undefined => state.player.queue[state.player.index]
export const selectIsCurrent = (state: RootState, id: number): boolean => selectCurrentTrack(state)?.id === id

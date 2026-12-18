import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { searchTracks } from '../api/deezer'
import { HOME_SECTIONS, SECTION_SIZE } from '../data/home-sections'
import type { RequestStatus, Track } from '../types/music'
import type { RootState } from './store'

// Sezione della Home: il titolo e i suoi brani
interface HomeSection {
  title: string
  tracks: Track[]
}

// Stato della Home: le sezioni e la richiesta che le carica
interface HomeState {
  sections: HomeSection[]
  status: RequestStatus
  error: string | null
}

const initialState: HomeState = { sections: [], status: 'idle', error: null }

// fetchHomeSections: le tre ricerche insieme; condition la salta se le sezioni ci sono o stanno arrivando, così il ritorno sulla Home e StrictMode non spendono il limite di 30 chiamate al minuto
export const fetchHomeSections = createAsyncThunk<HomeSection[], void, { state: RootState }>(
  'home/sections',
  (_arg, { signal }) =>
    Promise.all(
      HOME_SECTIONS.map(async ({ title, query }) => {
        const tracks = await searchTracks(query, signal)
        return { title, tracks: tracks.slice(0, SECTION_SIZE) }
      }),
    ),
  {
    condition: (_arg, { getState }) => {
      const { status } = getState().home
      return status === 'idle' || status === 'error'
    },
  },
)

// homeSlice: solo i tre stati della richiesta, le azioni le manda il thunk
const homeSlice = createSlice({
  name: 'home',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomeSections.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchHomeSections.fulfilled, (state, action) => {
        state.status = 'ok'
        state.sections = action.payload
      })
      .addCase(fetchHomeSections.rejected, (state, action) => {
        state.status = 'error'
        state.error = action.error.message ?? 'Errore sconosciuto'
      })
  },
})

export default homeSlice.reducer

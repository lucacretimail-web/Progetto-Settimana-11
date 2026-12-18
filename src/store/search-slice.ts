import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { searchTracks } from '../api/deezer'
import type { RequestStatus, Track } from '../types/music'

// Stato della ricerca: il testo cercato, i brani trovati e la richiesta
interface SearchState {
  query: string
  results: Track[]
  status: RequestStatus
  error: string | null
}

const initialState: SearchState = { query: '', results: [], status: 'idle', error: null }

// searchSongs: cerca i brani; signal arriva da RTK e annulla la fetch quando la ricerca viene sostituita
export const searchSongs = createAsyncThunk('search/songs', (query: string, { signal }) => searchTracks(query, signal))

// searchSlice: i tre stati della ricerca; il testo cercato è l'argomento del thunk (meta.arg)
const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(searchSongs.pending, (state, action) => {
        state.query = action.meta.arg
        state.status = 'loading'
        state.error = null
      })
      .addCase(searchSongs.fulfilled, (state, action) => {
        state.status = 'ok'
        state.results = action.payload
      })
      // Una ricerca annullata non è un errore: la sostituisce già quella nuova
      .addCase(searchSongs.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'error'
        state.error = action.error.message ?? 'Errore sconosciuto'
      })
  },
})

export default searchSlice.reducer

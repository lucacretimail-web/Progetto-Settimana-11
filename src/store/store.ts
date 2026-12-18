import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { deezerApi } from './deezer-api'
import homeReducer from './home-slice'
import likedReducer from './liked-slice'
import { loadState, saveState } from './persistence'
import playerReducer from './player-slice'
import recentReducer from './recent-slice'
import searchReducer from './search-slice'

// Le fette dello store, unite in un reducer solo
const rootReducer = combineReducers({
  [deezerApi.reducerPath]: deezerApi.reducer,
  home: homeReducer,
  liked: likedReducer,
  player: playerReducer,
  recent: recentReducer,
  search: searchReducer,
})

// Tipo dello stato, ricavato dal reducer: se si aggiunge una fetta si aggiorna da solo
export type RootState = ReturnType<typeof rootReducer>

// setupStore: lo store dell'app e quelli nuovi di ogni test, con lo stato di partenza che serve; il middleware di RTK Query gestisce cache e richieste
export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(deezerApi.middleware),
  })
}

// Store dell'app: parte dai dati salvati e li riscrive a ogni azione; due setItem di pochi KB costano meno di un controllo su cosa è cambiato
export const store = setupStore(loadState())
store.subscribe(() => saveState(store.getState()))

export type AppDispatch = typeof store.dispatch

// I tipi dell'app: le viste usano questi nomi, mai quelli di Deezer

// Track: il brano come lo usa l'app; duration in secondi, cover da 250 px, coverSmall da 56
export interface Track {
  id: number
  title: string
  duration: number
  preview: string
  artist: string
  album: string
  albumId: number
  cover: string
  coverSmall: string
}

// ArtistTracks: i brani di un artista, dal più popolare, e la sua foto (null se nessun brano è suo)
export interface ArtistTracks {
  picture: string | null
  tracks: Track[]
}

// AlbumDetail: l'album con i suoi brani; cover da 500 px, year dalla data di uscita, duration in secondi
export interface AlbumDetail {
  id: number
  title: string
  artist: string
  cover: string
  year: string
  trackCount: number
  duration: number
  tracks: Track[]
}

// Stato di una richiesta: un valore solo al posto di isLoading ed error, che potrebbero contraddirsi
export type RequestStatus = 'idle' | 'loading' | 'error' | 'ok'

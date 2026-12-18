// Tipi delle risposte del proxy di Deezer (https://striveschool-api.herokuapp.com/api/deezer/), provate il 18/12/2026
// Solo i campi che l'app usa: i nomi restano quelli dell'API, li traduce toTrack in api/deezer.ts

// Artista dentro un brano; la foto da 1000 px c'è nei brani di search, non in quelli degli album
interface DeezerArtist {
  name: string
  picture_xl?: string
}

// Album dentro un brano: le copertine sono da 56 (small) e 250 px (medium)
interface DeezerTrackAlbum {
  id: number
  title: string
  cover_small: string
  cover_medium: string
}

// Brano di search e delle tracklist; duration è in secondi, preview scade 15 minuti dopo la risposta
export interface DeezerTrack {
  id: number
  title: string
  duration: number
  rank: number
  preview: string
  artist: DeezerArtist
  album: DeezerTrackAlbum
}

// Album intero (album/<id>): copertina da 500 px, data «aaaa-mm-gg», durata in secondi, i brani in tracks.data
export interface DeezerAlbum {
  id: number
  title: string
  cover_big: string
  release_date: string
  nb_tracks: number
  duration: number
  artist: DeezerArtist
  tracks: DeezerList<DeezerTrack>
}

// Risposta a elenco: search restituisce { data: [] } quando non trova niente
export interface DeezerList<T> {
  data: T[]
}

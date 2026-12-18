import type { DeezerAlbum, DeezerList, DeezerTrack } from '../types/deezer'
import type { AlbumDetail, Track } from '../types/music'

// Indirizzo base del proxy: lo usano i thunk e RTK Query
export const API_URL = 'https://striveschool-api.herokuapp.com/api/deezer/'

// Segni diacritici staccati dalla lettera da normalize('NFD'): «å» diventa «a» più il cerchietto
const DIACRITICS = /[\u0300-\u036f]/g

// Da brano di Deezer a Track: l'unico punto che conosce i nomi dei campi dell'API
export function toTrack({ id, title, duration, preview, artist, album }: DeezerTrack): Track {
  return {
    id,
    title,
    duration,
    preview,
    artist: artist.name,
    album: album.title,
    albumId: album.id,
    cover: album.cover_medium,
    coverSmall: album.cover_small,
  }
}

// Da album di Deezer ad AlbumDetail: i brani passano da toTrack, perché hanno già la copertina nel loro album
export function toAlbumDetail({ id, title, artist, cover_big, release_date, nb_tracks, duration, tracks }: DeezerAlbum): AlbumDetail {
  return {
    id,
    title,
    artist: artist.name,
    cover: cover_big,
    year: release_date.slice(0, 4),
    trackCount: nb_tracks,
    duration,
    tracks: tracks.data.map(toTrack),
  }
}

// Testo senza accenti: il proxy risponde 500 a ogni lettera accentata (måneskin, città), senza accenti trova lo stesso (provato il 18/12/2026)
export function removeAccents(text: string): string {
  return text.normalize('NFD').replace(DIACRITICS, '')
}

// Ricerca dei brani; signal permette a chi chiama di annullarla
export async function searchTracks(query: string, signal?: AbortSignal): Promise<Track[]> {
  const params = new URLSearchParams({ q: removeAccents(query) })
  const response = await fetch(`${API_URL}search?${params}`, { signal })
  if (!response.ok) throw new Error(`Deezer: HTTP ${response.status}`)
  const { data }: DeezerList<DeezerTrack> = await response.json()
  return data.map(toTrack)
}

// Anteprima nuova per il player: i link scadono dopo 15 minuti, track/<id> ne dà sempre uno fresco; un brano non più disponibile lo dà vuoto
export async function getFreshPreview(trackId: number): Promise<string> {
  const response = await fetch(`${API_URL}track/${trackId}`)
  if (!response.ok) throw new Error(`Deezer: HTTP ${response.status}`)
  const { preview }: Pick<DeezerTrack, 'preview'> = await response.json()
  if (!preview) throw new Error(`Deezer: il brano ${trackId} non ha anteprima`)
  return preview
}

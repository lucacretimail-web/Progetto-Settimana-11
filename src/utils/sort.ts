import type { Track } from '../types/music'

// SORTERS: da ordine a funzione di confronto; rilevanza dà sempre 0 e lascia l'ordine di Deezer, perché l'ordinamento è stabile
export const SORTERS = {
  relevance: () => 0,
  title: (a: Track, b: Track) => a.title.localeCompare(b.title, 'it'),
  duration: (a: Track, b: Track) => a.duration - b.duration,
}

// SortOrder: il tipo nasce dalla tabella, così gli ordini si scrivono in un posto solo
export type SortOrder = keyof typeof SORTERS

// sortTracks: una copia ordinata; toSorted non tocca la lista dello store
export function sortTracks(tracks: Track[], order: SortOrder): Track[] {
  return tracks.toSorted(SORTERS[order])
}

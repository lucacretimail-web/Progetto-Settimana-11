import { toTrack } from '../api/deezer'
import type { DeezerTrack } from '../types/deezer'

// Brani finti per i test, con la forma vera delle risposte di Deezer: se cambia DeezerTrack, il controllo dei tipi segnala anche i test
export const RAW_BOHEMIAN_RHAPSODY: DeezerTrack = {
  id: 7868649,
  title: 'Bohemian Rhapsody',
  duration: 355,
  rank: 900000,
  preview: 'https://cdnt-preview.dzcdn.net/bohemian.mp3',
  artist: { name: 'Queen' },
  album: {
    id: 915785,
    title: 'A Night At The Opera',
    cover_small: 'https://cdn-images.dzcdn.net/opera-56.jpg',
    cover_medium: 'https://cdn-images.dzcdn.net/opera-250.jpg',
  },
}

// Lo stesso brano come lo usa l'app
export const BOHEMIAN_RHAPSODY = toTrack(RAW_BOHEMIAN_RHAPSODY)

// Altri due brani, per liste, ordinamenti e coda: cambiano solo i campi che i test guardano
export const RAW_BEGGIN: DeezerTrack = {
  ...RAW_BOHEMIAN_RHAPSODY,
  id: 1278370252,
  title: "Beggin'",
  duration: 211,
  artist: { name: 'Måneskin' },
}
export const RAW_LEVITATING: DeezerTrack = {
  ...RAW_BOHEMIAN_RHAPSODY,
  id: 1066489352,
  title: 'Levitating',
  duration: 203,
  artist: { name: 'Dua Lipa' },
}
export const BEGGIN = toTrack(RAW_BEGGIN)
export const LEVITATING = toTrack(RAW_LEVITATING)

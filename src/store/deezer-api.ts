import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { API_URL, removeAccents, toAlbumDetail, toTrack } from '../api/deezer'
import type { DeezerList, DeezerTrack } from '../types/deezer'
import type { AlbumDetail, ArtistTracks } from '../types/music'

// deezerApi: le chiamate con la cache di RTK Query; tornando su un artista già visto non si spende il limite di 30 chiamate al minuto
export const deezerApi = createApi({
  reducerPath: 'deezerApi',
  // Il proxy risponde 200 anche a un album che non c'è, con { error } nel corpo: quella risposta vale come errore
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    validateStatus: (response, body: { error?: unknown }) => response.ok && !body?.error,
  }),
  endpoints: (build) => ({
    // Brani di un artista: q=artist:"…" non filtra, quindi si cerca il nome e si tengono i brani suoi, dal più popolare
    getArtistTracks: build.query<ArtistTracks, string>({
      query: (name) => ({ url: 'search', params: { q: removeAccents(name) } }),
      transformResponse: ({ data }: DeezerList<DeezerTrack>, _meta, name) => {
        const ownTracks = data
          .filter(({ artist }) => artist.name.toLocaleLowerCase('it') === name.toLocaleLowerCase('it'))
          .toSorted((a, b) => b.rank - a.rank)
        return { picture: ownTracks[0]?.artist.picture_xl ?? null, tracks: ownTracks.map(toTrack) }
      },
    }),
    // Album con i suoi brani (extra)
    getAlbum: build.query<AlbumDetail, string>({
      query: (id) => `album/${id}`,
      transformResponse: toAlbumDetail,
    }),
  }),
})

export const { useGetArtistTracksQuery, useGetAlbumQuery } = deezerApi

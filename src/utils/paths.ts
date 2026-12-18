// getArtistPath: la pagina dell'artista; il nome va codificato perché può avere spazi e accenti (Dua Lipa, Måneskin)
export function getArtistPath(name: string): string {
  return `/artista/${encodeURIComponent(name)}`
}

// getAlbumPath: la pagina dell'album, dal suo id di Deezer
export function getAlbumPath(id: number): string {
  return `/album/${id}`
}

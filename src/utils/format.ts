// formatDuration: secondi come «m:ss», per righe e player (212 → «3:32»)
export function formatDuration(seconds: number): string {
  const wholeSeconds = Math.floor(seconds)
  const minutes = Math.floor(wholeSeconds / 60)
  return `${minutes}:${String(wholeSeconds % 60).padStart(2, '0')}`
}

// formatTotalDuration: la durata di una lista, come Spotify (4380 → «1 h 13 min», 2460 → «41 min»)
export function formatTotalDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  return hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`
}

// formatTrackCount: il numero di brani col singolare giusto («1 brano», «12 brani»)
export function formatTrackCount(count: number): string {
  return count === 1 ? '1 brano' : `${count} brani`
}

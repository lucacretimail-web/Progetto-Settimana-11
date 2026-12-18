import { useAppDispatch } from '../store/hooks'
import { playQueue } from '../store/player-slice'
import type { Track } from '../types/music'

interface PlayAllButtonProps {
  tracks: Track[]
}

// PlayAllButton: il play grande delle testate (Preferiti, Artista, Album); suona tutta la lista dal primo brano
export default function PlayAllButton({ tracks }: PlayAllButtonProps) {
  const dispatch = useAppDispatch()

  return (
    <button type="button" className="play-button play-button--large" onClick={() => dispatch(playQueue({ queue: tracks, index: 0 }))}>
      <i className="bi bi-play-fill" aria-hidden="true" />
      <span className="visually-hidden">Riproduci tutti</span>
    </button>
  )
}

import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectIsLiked, toggleLiked } from '../store/liked-slice'
import type { Track } from '../types/music'

interface LikeButtonProps {
  track: Track
}

// LikeButton: il cuore di un brano; aria-pressed dice agli screen reader se è salvato, la forma piena lo dice a chi guarda
export default function LikeButton({ track }: LikeButtonProps) {
  const dispatch = useAppDispatch()
  const isLiked = useAppSelector((state) => selectIsLiked(state, track.id))

  return (
    <button type="button" className="icon-button" aria-pressed={isLiked} onClick={() => dispatch(toggleLiked(track))}>
      <i className={`bi ${isLiked ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
      <span className="visually-hidden">Salva nei preferiti: {track.title}</span>
    </button>
  )
}

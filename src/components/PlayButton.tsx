import { useAppDispatch, useAppSelector } from '../store/hooks'
import { playQueue, selectIsCurrent, togglePlay } from '../store/player-slice'
import type { Track } from '../types/music'

// Props di un brano dentro una lista (card, righe, riquadri): la lista e la posizione diventano la coda del player
export interface QueuedTrackProps {
  track: Track
  queue: Track[]
  index: number
}

// Props: className decide l'aspetto (cerchio verde o triangolo)
interface PlayButtonProps extends QueuedTrackProps {
  className: string
}

// PlayButton: il play di card, righe e riquadri; sul brano corrente mette in pausa e riprende
export default function PlayButton({ track, queue, index, className }: PlayButtonProps) {
  const dispatch = useAppDispatch()
  const isCurrent = useAppSelector((state) => selectIsCurrent(state, track.id))
  const isPlaying = useAppSelector((state) => isCurrent && state.player.isPlaying)

  // Clic: il brano corrente va in pausa o riparte; un altro parte con la sua lista come coda
  function handleClick() {
    dispatch(isCurrent ? togglePlay() : playQueue({ queue, index }))
  }

  return (
    <button type="button" className={className} onClick={handleClick}>
      <i className={`bi ${isPlaying ? 'bi-pause-fill' : 'bi-play-fill'}`} aria-hidden="true" />
      <span className="visually-hidden">{isPlaying ? `Metti in pausa ${track.title}` : `Riproduci ${track.title}`}</span>
    </button>
  )
}

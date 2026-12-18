import PlayButton, { type QueuedTrackProps } from './PlayButton'
import './RecentTile.css'

// RecentTile: il riquadro orizzontale di «Ascoltati di recente»; il clic in qualunque punto suona il brano
export default function RecentTile({ track, queue, index }: QueuedTrackProps) {
  return (
    <li className="recent-tile">
      <img src={track.cover} alt="" width={64} height={64} loading="lazy" />
      <span className="recent-tile__title text-truncate" title={track.title}>
        {track.title}
      </span>
      <PlayButton className="play-button recent-tile__play" track={track} queue={queue} index={index} />
    </li>
  )
}

import { Link } from 'react-router'
import { getAlbumPath, getArtistPath } from '../utils/paths'
import LikeButton from './LikeButton'
import PlayButton, { type QueuedTrackProps } from './PlayButton'
import './TrackCard.css'

// TrackCard: copertina col play verde, titolo, artista e cuore, album; artista e album portano alle loro pagine; la card non è un link intero perché ha dentro più comandi
export default function TrackCard({ track, queue, index }: QueuedTrackProps) {
  return (
    <article className="track-card">
      <div className="track-card__cover">
        <img src={track.cover} alt="" width={250} height={250} loading="lazy" />
        <PlayButton className="play-button track-card__play" track={track} queue={queue} index={index} />
      </div>
      <h3 className="track-card__title text-truncate" title={track.title}>
        {track.title}
      </h3>
      <div className="track-card__meta">
        <Link to={getArtistPath(track.artist)} className="track-card__artist text-truncate">
          {track.artist}
        </Link>
        <LikeButton track={track} />
      </div>
      <Link to={getAlbumPath(track.albumId)} className="track-card__album text-truncate">
        {track.album}
      </Link>
    </article>
  )
}

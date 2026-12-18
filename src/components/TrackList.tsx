import { Link } from 'react-router'
import { useAppSelector } from '../store/hooks'
import { selectIsCurrent } from '../store/player-slice'
import type { Track } from '../types/music'
import { formatDuration } from '../utils/format'
import { getAlbumPath, getArtistPath } from '../utils/paths'
import LikeButton from './LikeButton'
import PlayButton, { type QueuedTrackProps } from './PlayButton'
import './TrackList.css'

interface TrackListProps {
  tracks: Track[]
}

// TrackList: le righe numerate di Preferiti, Artista e Album; è una tabella perché ha colonne con l'intestazione
export default function TrackList({ tracks }: TrackListProps) {
  return (
    <table className="track-list">
      <thead>
        <tr>
          <th scope="col" className="track-list__number">
            #
          </th>
          <th scope="col">Titolo</th>
          <th scope="col" className="track-list__album text-truncate">
            Album
          </th>
          <th scope="col" className="track-list__end">
            <i className="bi bi-clock" aria-hidden="true" />
            <span className="visually-hidden">Durata</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {tracks.map((track, index) => (
          <TrackRow key={track.id} track={track} queue={tracks} index={index} />
        ))}
      </tbody>
    </table>
  )
}

// TrackRow: una riga; il brano corrente ha il titolo verde e, mentre suona, l'altoparlante al posto del numero
function TrackRow({ track, queue, index }: QueuedTrackProps) {
  const isCurrent = useAppSelector((state) => selectIsCurrent(state, track.id))
  const isPlaying = useAppSelector((state) => isCurrent && state.player.isPlaying)

  return (
    <tr className={isCurrent ? 'is-current' : undefined}>
      <td className="track-list__number">
        <span className="track-list__index">
          {isPlaying ? <i className="bi bi-volume-up" aria-hidden="true" /> : index + 1}
        </span>
        <PlayButton className="track-list__play" track={track} queue={queue} index={index} />
      </td>
      <td>
        <div className="track-list__track">
          {/* La copertina da 56 px basta a schermi normali; su quelli densi (un telefono, 40 px × 2,6) il browser prende quella da 250 */}
          <img
            src={track.coverSmall}
            srcSet={`${track.coverSmall} 56w, ${track.cover} 250w`}
            sizes="40px"
            alt=""
            width={40}
            height={40}
            loading="lazy"
          />
          <div className="track-list__names">
            <span className="track-list__title text-truncate" title={track.title}>
              {track.title}
            </span>
            <Link to={getArtistPath(track.artist)} className="track-list__artist text-truncate">
              {track.artist}
            </Link>
          </div>
        </div>
      </td>
      <td className="track-list__album text-truncate">
        <Link to={getAlbumPath(track.albumId)}>{track.album}</Link>
      </td>
      <td className="track-list__end">
        <LikeButton track={track} />
        {formatDuration(track.duration)}
      </td>
    </tr>
  )
}

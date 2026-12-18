import { Link, useParams } from 'react-router'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageTitle from '../components/PageTitle'
import PlayAllButton from '../components/PlayAllButton'
import TrackList from '../components/TrackList'
import { useGetAlbumQuery } from '../store/deezer-api'
import { formatTotalDuration, formatTrackCount } from '../utils/format'
import { getArtistPath } from '../utils/paths'
import PageHeader from './PageHeader'

// Album (extra): copertina, dettagli e tracklist; un id che non esiste arriva come errore dell'API, non come 404 di rotta
export default function Album() {
  const { id = '' } = useParams()
  // currentData è solo dell'album di adesso: data terrebbe quello di prima finché arriva il nuovo
  const { currentData: album, isFetching, isError, refetch } = useGetAlbumQuery(id)

  if (!album) {
    return (
      <div className="page">
        <PageTitle text="Album" />
        <h1>Album</h1>
        {isFetching && <Loading text="Carico l'album…" />}
        {isError && <Message text="Questo album non si trova, o il servizio musicale non risponde." onRetry={refetch} />}
      </div>
    )
  }

  return (
    <div className="page">
      <PageTitle text={`${album.title} di ${album.artist}`} />
      <PageHeader
        variant="album"
        title={album.title}
        image={album.cover}
        details={
          <>
            <Link to={getArtistPath(album.artist)}>{album.artist}</Link> · {album.year} ·{' '}
            {formatTrackCount(album.trackCount)}, {formatTotalDuration(album.duration)}
          </>
        }
      >
        <PlayAllButton tracks={album.tracks} />
      </PageHeader>
      <TrackList tracks={album.tracks} />
    </div>
  )
}

import { useParams } from 'react-router'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageTitle from '../components/PageTitle'
import PlayAllButton from '../components/PlayAllButton'
import TrackList from '../components/TrackList'
import { useGetArtistTracksQuery } from '../store/deezer-api'
import PageHeader from './PageHeader'

// Artist: la foto, il play e i brani popolari di un artista, presi con RTK Query
export default function Artist() {
  const { nome = '' } = useParams()
  // currentData è solo dell'artista di adesso: data terrebbe quello di prima finché arriva il nuovo
  const { currentData, isFetching, isError, refetch } = useGetArtistTracksQuery(nome)
  const tracks = currentData?.tracks ?? []

  return (
    <div className="page">
      <PageTitle text={nome} />
      <PageHeader variant="artist" title={nome} image={currentData?.picture ?? undefined}>
        {tracks.length > 0 && <PlayAllButton tracks={tracks} />}
      </PageHeader>
      {isFetching && <Loading text="Carico i brani…" />}
      {isError && <Message text="Il servizio musicale non risponde. Riprova tra poco." onRetry={refetch} />}
      {currentData && !tracks.length && <Message text={`Nessun brano trovato per «${nome}».`} />}
      {tracks.length > 0 && (
        <section>
          <h2>Brani popolari</h2>
          <TrackList tracks={tracks} />
        </section>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageTitle from '../components/PageTitle'
import SortSelect from '../components/SortSelect'
import TrackCard from '../components/TrackCard'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { searchSongs } from '../store/search-slice'
import { formatTrackCount } from '../utils/format'
import { sortTracks, type SortOrder } from '../utils/sort'
import './SearchResults.css'

// SearchResults: legge q dall'indirizzo, cerca e mostra i brani trovati nell'ordine scelto
export default function SearchResults() {
  const dispatch = useAppDispatch()
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim() ?? ''
  const search = useAppSelector((state) => state.search)
  // L'ordine lo usa solo questa pagina, quindi resta nel suo stato e non nello store
  const [order, setOrder] = useState<SortOrder>('relevance')
  // Finché l'effetto non parte, nello store c'è ancora la ricerca di prima: vale come caricamento, non se ne mostrano i brani
  const status = search.query === query ? search.status : 'loading'
  const hasResults = status === 'ok' && search.results.length > 0
  const isEmpty = status === 'ok' && !hasResults
  // La coda del player segue l'ordine che si vede
  const tracks = sortTracks(search.results, order)

  // Ricerca: parte quando cambia q; il cleanup annulla quella precedente (anche il doppio effetto di StrictMode)
  useEffect(() => {
    if (!query) return
    const promise = dispatch(searchSongs(query))
    return () => promise.abort()
  }, [dispatch, query])

  if (!query) {
    return (
      <div className="page">
        <PageTitle text="Cerca" />
        <h1>Cerca</h1>
        <Message text="Cerca un brano, un artista o un album." />
      </div>
    )
  }

  return (
    <div className="page">
      <PageTitle text={`Risultati per «${query}»`} />
      <div className="search-results__header">
        <h1>{isEmpty ? `Nessun brano trovato per «${query}»` : `Risultati per «${query}»`}</h1>
        {hasResults && <SortSelect value={order} onChange={setOrder} />}
      </div>
      {/* Il numero dei brani trovati, letto dagli screen reader quando arriva */}
      <p className="visually-hidden" aria-live="polite">
        {status === 'ok' && formatTrackCount(search.results.length)}
      </p>
      {status === 'loading' && <Loading text={`Cerco «${query}»…`} />}
      {status === 'error' && <Message text="La ricerca non ha risposto." onRetry={() => dispatch(searchSongs(query))} />}
      {isEmpty && <Message text="Controlla l'ortografia o prova con altre parole." />}
      {/* Risultati: l'h2 nascosto tiene in ordine i titoli fra l'h1 della pagina e gli h3 delle card */}
      {hasResults && (
        <section>
          <h2 className="visually-hidden">Brani</h2>
          <div className="track-grid">
            {tracks.map((track, index) => (
              <TrackCard key={track.id} track={track} queue={tracks} index={index} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

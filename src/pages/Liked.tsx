import { useState } from 'react'
import { Modal } from 'react-bootstrap'
import { Link } from 'react-router'
import Message from '../components/Message'
import PageTitle from '../components/PageTitle'
import PlayAllButton from '../components/PlayAllButton'
import TrackList from '../components/TrackList'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { clearLiked, selectLiked, selectLikedDuration } from '../store/liked-slice'
import { formatTotalDuration, formatTrackCount } from '../utils/format'
import PageHeader from './PageHeader'

// Liked: la playlist dei preferiti, con la conferma prima di svuotarla
export default function Liked() {
  const dispatch = useAppDispatch()
  const liked = useAppSelector(selectLiked)
  const duration = useAppSelector(selectLikedDuration)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const hasTracks = liked.length > 0

  // Svuota: dopo la conferma toglie tutti i brani e chiude la finestra
  function handleClear() {
    dispatch(clearLiked())
    setIsConfirmOpen(false)
  }

  return (
    <div className="page">
      <PageTitle text="Preferiti" />
      <PageHeader
        variant="liked"
        title="Preferiti"
        details={hasTracks && `${formatTrackCount(liked.length)}, ${formatTotalDuration(duration)}`}
      >
        {hasTracks && (
          <>
            <PlayAllButton tracks={liked} />
            <button type="button" className="text-button" onClick={() => setIsConfirmOpen(true)}>
              <i className="bi bi-trash3" aria-hidden="true" />
              Svuota
            </button>
          </>
        )}
      </PageHeader>

      {hasTracks ? (
        <TrackList tracks={liked} />
      ) : (
        <>
          <Message text="Non hai ancora preferiti. Tocca il cuore di un brano per salvarlo qui." />
          <Link to="/" className="pill-button">
            Vai alla Home
          </Link>
        </>
      )}

      {/* Conferma: «Svuota» cancella tutto senza modo di tornare indietro */}
      <Modal show={isConfirmOpen} onHide={() => setIsConfirmOpen(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Svuotare i preferiti?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {liked.length === 1 ? "L'unico brano verrà tolto." : `Tutti i ${liked.length} brani verranno tolti.`}
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="text-button" onClick={() => setIsConfirmOpen(false)}>
            Annulla
          </button>
          <button type="button" className="pill-button" onClick={handleClear}>
            Svuota
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

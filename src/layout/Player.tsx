import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { getFreshPreview } from '../api/deezer'
import LikeButton from '../components/LikeButton'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { DEFAULT_VOLUME, next, previous, selectCurrentTrack, setVolume, togglePlay, toggleRepeat, toggleShuffle } from '../store/player-slice'
import { formatDuration } from '../utils/format'
import { getAlbumPath, getArtistPath } from '../utils/paths'
import './Player.css'

// Quanto resta il messaggio «Anteprima non disponibile» prima del brano dopo
const NOTICE_MS = 3000
// Durata delle anteprime di Deezer: la fine della barra finché l'<audio> non dice quella vera
const PREVIEW_SECONDS = 30

// Link nuovo di un brano, chiesto quando il suo è scaduto
interface FreshPreview {
  id: number
  url: string
}

// getVolumeIcon: l'icona del volume secondo il livello
function getVolumeIcon(volume: number): string {
  if (volume === 0) return 'bi-volume-mute'
  if (volume < 0.5) return 'bi-volume-down'
  return 'bi-volume-up'
}

// getFillStyle: la parte piena di un cursore, in percentuale; la legge il CSS come --fill
function getFillStyle(value: number, max: number): CSSProperties {
  // TypeScript non conosce le variabili CSS fra le proprietà di style, quindi serve il cast
  return { '--fill': `${max ? (value / max) * 100 : 0}%` } as CSSProperties
}

// Player: l'<audio> e i suoi comandi; lo store dice cosa suonare e se suonare, l'elemento lo esegue
export default function Player() {
  const dispatch = useAppDispatch()
  const track = useAppSelector(selectCurrentTrack)
  const { isPlaying, isRepeat, isShuffle, volume } = useAppSelector((state) => state.player)
  const audioRef = useRef<HTMLAudioElement>(null)
  // Il brano per cui si è già chiesto il link nuovo: si riprova una volta sola
  const retriedIdRef = useRef<number | null>(null)
  // Il volume prima del muto, per ripristinarlo; se l'app riparte col volume salvato a zero, si riattiva a quello di partenza
  const volumeBeforeMuteRef = useRef(volume || DEFAULT_VOLUME)
  // Il secondo che avanza cambia 4 volte al secondo: sta qui e non nello store, che ridisegnerebbe ogni componente collegato
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [freshPreview, setFreshPreview] = useState<FreshPreview | null>(null)
  const [unavailableId, setUnavailableId] = useState<number | null>(null)
  const src = track && freshPreview?.id === track.id ? freshPreview.url : track?.preview
  // Senza link (brano tolto da Deezer) o col link nuovo fallito, l'anteprima non c'è
  const isUnavailable = track !== undefined && (!src || unavailableId === track.id)
  // Il tempo del brano che non suona è zero: l'<audio> può avere ancora quello del brano di prima
  const elapsed = isUnavailable ? 0 : currentTime

  // Play e pausa: l'<audio> segue lo store; senza link si ferma, perché togliere src non ferma il file già caricato
  // Il rifiuto di play() arriva quando un brano nuovo interrompe il caricamento (AbortError) o la sorgente non va, e quella la gestisce onError
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!isPlaying || !src) {
      audio.pause()
      return
    }
    audio.play().catch(() => {})
  }, [isPlaying, src])

  // Volume: dallo store all'elemento
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  // Anteprima non disponibile: il messaggio resta 3 secondi, poi il brano dopo; se intanto cambia brano il timer si annulla
  useEffect(() => {
    if (!isUnavailable) return
    const timer = setTimeout(() => dispatch(next()), NOTICE_MS)
    return () => clearTimeout(timer)
  }, [isUnavailable, dispatch])

  // Errore dell'<audio>: la prima volta chiede un link nuovo (quello salvato è scaduto), la seconda si arrende
  async function handleError() {
    if (!track) return
    if (retriedIdRef.current === track.id) {
      setUnavailableId(track.id)
      return
    }
    retriedIdRef.current = track.id
    try {
      setFreshPreview({ id: track.id, url: await getFreshPreview(track.id) })
    } catch {
      setUnavailableId(track.id)
    }
  }

  // Avanzamento: il cursore sposta l'<audio>
  function handleSeek(event: ChangeEvent<HTMLInputElement>) {
    const time = Number(event.target.value)
    if (audioRef.current) audioRef.current.currentTime = time
    setCurrentTime(time)
  }

  // Muto: azzera il volume, e il secondo clic rimette quello di prima
  function handleMute() {
    if (volume > 0) {
      volumeBeforeMuteRef.current = volume
      dispatch(setVolume(0))
      return
    }
    dispatch(setVolume(volumeBeforeMuteRef.current))
  }

  return (
    <footer className="player">
      {/* loop fa il «ripeti» del brano: a fine anteprima riparte da sola, e onEnded non arriva */}
      <audio
        ref={audioRef}
        src={src || undefined}
        loop={isRepeat}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={() => dispatch(next())}
        onError={handleError}
      />

      {/* Brano: copertina, titolo, artista e cuore; prima del primo brano è vuoto */}
      <div className="player__track">
        {track && (
          <>
            {/* Come nella tracklist: la copertina da 250 px solo sugli schermi densi */}
            <img
              className="player__cover"
              src={track.coverSmall}
              srcSet={`${track.coverSmall} 56w, ${track.cover} 250w`}
              sizes="56px"
              alt=""
              width={56}
              height={56}
            />
            <div className="player__names">
              <Link to={getAlbumPath(track.albumId)} className="player__title text-truncate" title={track.title}>
                {track.title}
              </Link>
              <Link to={getArtistPath(track.artist)} className="player__artist text-truncate">
                {track.artist}
              </Link>
              <p className="player__notice" aria-live="polite">
                {isUnavailable && 'Anteprima non disponibile'}
              </p>
            </div>
            <LikeButton track={track} />
          </>
        )}
      </div>

      {/* Centro: i comandi e, sotto, il tempo con la barra di avanzamento */}
      <div className="player__center">
        <div className="player__controls">
          <button
            type="button"
            className="icon-button player__toggle"
            aria-pressed={isShuffle}
            disabled={!track}
            onClick={() => dispatch(toggleShuffle())}
          >
            <i className="bi bi-shuffle" aria-hidden="true" />
            <span className="visually-hidden">Casuale</span>
          </button>
          <button type="button" className="icon-button" disabled={!track} onClick={() => dispatch(previous())}>
            <i className="bi bi-skip-start-fill" aria-hidden="true" />
            <span className="visually-hidden">Precedente</span>
          </button>
          <button type="button" className="player__play" disabled={!track} onClick={() => dispatch(togglePlay())}>
            <i className={`bi ${isPlaying ? 'bi-pause-circle-fill' : 'bi-play-circle-fill'}`} aria-hidden="true" />
            <span className="visually-hidden">{isPlaying ? 'Pausa' : 'Riproduci'}</span>
          </button>
          <button type="button" className="icon-button" disabled={!track} onClick={() => dispatch(next())}>
            <i className="bi bi-skip-end-fill" aria-hidden="true" />
            <span className="visually-hidden">Successivo</span>
          </button>
          <button
            type="button"
            className="icon-button player__toggle"
            aria-pressed={isRepeat}
            disabled={!track}
            onClick={() => dispatch(toggleRepeat())}
          >
            <i className="bi bi-repeat" aria-hidden="true" />
            <span className="visually-hidden">Ripeti</span>
          </button>
        </div>
        <div className="player__progress">
          <span className="player__time">{formatDuration(elapsed)}</span>
          <input
            type="range"
            className="player__range"
            min={0}
            max={duration || PREVIEW_SECONDS}
            step={0.1}
            value={elapsed}
            disabled={!track}
            onChange={handleSeek}
            aria-label="Avanzamento"
            aria-valuetext={`${formatDuration(elapsed)} di ${formatDuration(duration)}`}
            style={getFillStyle(elapsed, duration)}
          />
          <span className="player__time">{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Volume: il pulsante azzera e ripristina, il cursore regola */}
      <div className="player__volume">
        <button type="button" className="icon-button" onClick={handleMute}>
          <i className={`bi ${getVolumeIcon(volume)}`} aria-hidden="true" />
          <span className="visually-hidden">{volume ? 'Muto' : 'Riattiva audio'}</span>
        </button>
        <input
          type="range"
          className="player__range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(event) => dispatch(setVolume(Number(event.target.value)))}
          aria-label="Volume"
          style={getFillStyle(volume, 1)}
        />
      </div>
    </footer>
  )
}

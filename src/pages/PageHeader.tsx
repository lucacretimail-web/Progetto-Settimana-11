import type { ReactNode } from 'react'
import './PageHeader.css'

// Tipo di testata: decide l'etichetta sopra il titolo, la tinta e l'immagine
type HeaderVariant = 'liked' | 'artist' | 'album'

const VARIANT_LABELS: Record<HeaderVariant, string> = {
  liked: 'Playlist',
  artist: 'Artista',
  album: 'Album',
}

// Props: image è la foto dell'artista o la copertina dell'album; children sono le azioni sotto la testata
interface PageHeaderProps {
  variant: HeaderVariant
  title: string
  details?: ReactNode
  image?: string
  children?: ReactNode
}

// PageHeader: la testata grande di Preferiti, Artista e Album, col titolo enorme di Spotify
export default function PageHeader({ variant, title, details, image, children }: PageHeaderProps) {
  return (
    <header className={`page-header page-header--${variant}`}>
      {variant === 'artist' && image && <img className="page-header__backdrop" src={image} alt="" width={500} height={500} />}
      <div className="page-header__top">
        {variant === 'liked' && (
          <div className="page-header__image page-header__liked-cover">
            <i className="bi bi-heart-fill" aria-hidden="true" />
          </div>
        )}
        {variant === 'album' && image && <img className="page-header__image" src={image} alt="" width={232} height={232} />}
        <div className="page-header__text">
          <p className="page-header__label">{VARIANT_LABELS[variant]}</p>
          <h1 className="page-header__title">{title}</h1>
          {details && <p className="page-header__details">{details}</p>}
        </div>
      </div>
      {children && <div className="page-header__actions">{children}</div>}
    </header>
  )
}

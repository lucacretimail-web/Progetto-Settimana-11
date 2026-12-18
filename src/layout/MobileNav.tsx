import { Navbar } from 'react-bootstrap'
import { NavLink, useSearchParams } from 'react-router'
import LikedBadge from '../components/LikedBadge'
import SearchForm from '../components/SearchForm'
import ThemeToggle from '../components/ThemeToggle'
import { NAV_ITEMS } from '../data/navigation'
import { useAppSelector } from '../store/hooks'
import Brand from './Brand'
import './MobileNav.css'

// MobileNav: la barra in alto sotto i 936 px; marchio, le tre voci della consegna con l'icona sopra il nome, e la ricerca
export default function MobileNav() {
  const [searchParams] = useSearchParams()
  const lastQuery = useAppSelector((state) => state.search.query)
  // «Risultati» riapre l'ultima ricerca; prima della prima ricerca porta alla pagina vuota di /search
  const resultsPath = lastQuery ? `/search?q=${encodeURIComponent(lastQuery)}` : '/search'
  const items = [...NAV_ITEMS, { to: resultsPath, label: 'Risultati', icon: 'bi-search', activeIcon: 'bi-search', hasLikedBadge: false }]

  return (
    <Navbar className="mobile-nav" aria-label="Principale">
      <div className="mobile-nav__top">
        <Brand />
        <ThemeToggle />
      </div>
      <ul className="mobile-nav__links">
        {items.map(({ to, label, icon, activeIcon, hasLikedBadge }) => (
          <li key={label}>
            <NavLink to={to} end>
              {({ isActive }) => (
                <>
                  <span className="mobile-nav__icon">
                    <i className={`bi ${isActive ? activeIcon : icon}`} aria-hidden="true" />
                    {hasLikedBadge && <LikedBadge />}
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
      <SearchForm key={searchParams.get('q')} id="search-mobile" />
    </Navbar>
  )
}

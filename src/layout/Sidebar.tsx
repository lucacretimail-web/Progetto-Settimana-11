import { NavLink, useSearchParams } from 'react-router'
import LikedBadge from '../components/LikedBadge'
import SearchForm from '../components/SearchForm'
import ThemeToggle from '../components/ThemeToggle'
import { NAV_ITEMS } from '../data/navigation'
import Brand from './Brand'
import './Sidebar.css'

// Sidebar: marchio, navigazione, ricerca e tema, da 936 px; NavLink mette da solo active e aria-current
export default function Sidebar() {
  const [searchParams] = useSearchParams()

  return (
    <nav className="sidebar" aria-label="Principale">
      <Brand />
      <ul className="sidebar__nav">
        {NAV_ITEMS.map(({ to, label, icon, activeIcon, hasLikedBadge }) => (
          <li key={to}>
            <NavLink to={to} end>
              {({ isActive }) => (
                <>
                  <i className={`bi ${isActive ? activeIcon : icon}`} aria-hidden="true" />
                  {label}
                  {hasLikedBadge && <LikedBadge />}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
      {/* key: quando cambia la ricerca nell'indirizzo (Indietro, Avanti) il form riparte col testo nuovo */}
      <SearchForm key={searchParams.get('q')} id="search-sidebar" />
      <div className="sidebar__theme">
        <ThemeToggle />
      </div>
    </nav>
  )
}

import { Outlet } from 'react-router'
import MobileNav from './MobileNav'
import Player from './Player'
import Sidebar from './Sidebar'
import './Layout.css'

// Layout: le zone dell'app su fondo nero; Outlet è il posto della vista della rotta, l'unica parte che scorre; il player resta montato da una pagina all'altra
export default function Layout() {
  return (
    <div className="layout">
      <Sidebar />
      <MobileNav />
      <main className="layout__main">
        <Outlet />
      </main>
      <Player />
    </div>
  )
}

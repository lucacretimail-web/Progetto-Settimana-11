import { Route, Routes } from 'react-router'
import Layout from './layout/Layout'
import Album from './pages/Album'
import Artist from './pages/Artist'
import Home from './pages/Home'
import Liked from './pages/Liked'
import NotFound from './pages/NotFound'
import SearchResults from './pages/SearchResults'

// App: tutte le viste dentro Layout, che tiene sidebar e player montati
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="preferiti" element={<Liked />} />
        <Route path="artista/:nome" element={<Artist />} />
        <Route path="album/:id" element={<Album />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

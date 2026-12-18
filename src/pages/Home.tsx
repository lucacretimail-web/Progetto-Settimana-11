import { useEffect, useState } from 'react'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageTitle from '../components/PageTitle'
import RecentTile from '../components/RecentTile'
import TrackCard from '../components/TrackCard'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { fetchHomeSections } from '../store/home-slice'
import './Home.css'

// getGreeting: il saluto secondo l'ora, come Spotify; di notte resta «Buonasera»
function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Buongiorno'
  if (hour >= 12 && hour < 18) return 'Buon pomeriggio'
  return 'Buonasera'
}

// Home: il saluto, gli ascoltati di recente (se ce ne sono) e le sezioni di brani
export default function Home() {
  const dispatch = useAppDispatch()
  const { sections, status } = useAppSelector((state) => state.home)
  const recent = useAppSelector((state) => state.recent.list)
  // L'ora si legge una volta, all'apertura: dentro il render cambierebbe a ogni disegno
  const [greeting] = useState(() => getGreeting(new Date().getHours()))

  // Sezioni: il thunk parte solo se mancano, quindi l'effetto può chiederle a ogni apertura
  useEffect(() => {
    dispatch(fetchHomeSections())
  }, [dispatch])

  return (
    <div className="page home">
      <PageTitle />
      <h1>{greeting}</h1>
      {recent.length > 0 && (
        <section className="home__section">
          <h2>Ascoltati di recente</h2>
          <ul className="recent-grid">
            {recent.map((track, index) => (
              <RecentTile key={track.id} track={track} queue={recent} index={index} />
            ))}
          </ul>
        </section>
      )}
      {status === 'loading' && <Loading text="Carico i brani…" />}
      {status === 'error' && (
        <Message
          text="Il servizio musicale non risponde. Riprova tra poco."
          onRetry={() => dispatch(fetchHomeSections())}
        />
      )}
      {sections.map(({ title, tracks }) => (
        <section key={title} className="home__section">
          <h2>{title}</h2>
          <div className="track-grid">
            {tracks.map((track, index) => (
              <TrackCard key={track.id} track={track} queue={tracks} index={index} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

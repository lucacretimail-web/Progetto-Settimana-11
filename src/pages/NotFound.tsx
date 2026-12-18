import { Link } from 'react-router'
import PageTitle from '../components/PageTitle'
import { APP_NAME } from '../data/app'

// NotFound: l'indirizzo non corrisponde a nessuna rotta; si torna alla Home
export default function NotFound() {
  return (
    <div className="page">
      <PageTitle text="Pagina non trovata" />
      <h1>Questa pagina non esiste</h1>
      <p>L'indirizzo non corrisponde a nessuna pagina di {APP_NAME}.</p>
      <Link to="/" className="pill-button">
        Torna alla Home
      </Link>
    </div>
  )
}

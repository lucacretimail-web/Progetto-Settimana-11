import { useState } from 'react'
import { Form } from 'react-bootstrap'
import { useNavigate, useSearchParams } from 'react-router'
import './SearchForm.css'

// Props: l'id del campo, diverso per ogni form della pagina (sidebar e barra mobile)
interface SearchFormProps {
  id: string
}

// SearchForm: tiene il testo mentre si scrive e all'invio porta ai risultati; parte dal testo già cercato
export default function SearchForm({ id }: SearchFormProps) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [text, setText] = useState(searchParams.get('q') ?? '')

  // Invio: il testo vuoto non fa niente; il resto va nell'indirizzo, dove lo legge SearchResults
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = text.trim()
    if (!query) return
    navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <Form className="search-form" role="search" onSubmit={handleSubmit}>
      <Form.Label htmlFor={id} visuallyHidden>
        Cerca brani
      </Form.Label>
      <button type="submit" className="search-form__submit">
        <i className="bi bi-search" aria-hidden="true" />
        <span className="visually-hidden">Cerca</span>
      </button>
      <Form.Control
        id={id}
        type="search"
        className="search-form__input"
        placeholder="Cosa vuoi ascoltare?"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </Form>
  )
}

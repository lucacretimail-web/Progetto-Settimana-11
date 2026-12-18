import { Spinner } from 'react-bootstrap'

interface LoadingProps {
  text: string
}

// Loading: lo spinner di Bootstrap col testo; role="status" lo fa leggere agli screen reader; lo spinner è uno <span>, perché un <div> dentro un <p> non è HTML valido
export default function Loading({ text }: LoadingProps) {
  return (
    <p className="d-flex align-items-center gap-2 text-body-secondary" role="status">
      <Spinner as="span" animation="border" size="sm" aria-hidden="true" />
      {text}
    </p>
  )
}

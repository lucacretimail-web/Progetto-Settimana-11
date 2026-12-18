import './Message.css'

interface MessageProps {
  text: string
  onRetry?: () => void
}

// Message: il testo di un vuoto o, con onRetry, di un errore, con l'icona e il pulsante «Riprova»
export default function Message({ text, onRetry }: MessageProps) {
  if (!onRetry) return <p className="message">{text}</p>

  return (
    <div className="message" role="alert">
      <p className="message__error">
        <i className="bi bi-exclamation-circle" aria-hidden="true" />
        {text}
      </p>
      <button type="button" className="pill-button" onClick={onRetry}>
        <i className="bi bi-arrow-clockwise" aria-hidden="true" />
        Riprova
      </button>
    </div>
  )
}

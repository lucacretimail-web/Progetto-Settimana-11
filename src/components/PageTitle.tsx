import { APP_NAME } from '../data/app'

// Props: il nome della pagina; senza, il titolo è solo quello dell'app
interface PageTitleProps {
  text?: string
}

// PageTitle: il titolo della scheda del browser; React 19 sposta da solo il <title> nell'<head>, e lo cambia quando cambia la pagina
export default function PageTitle({ text }: PageTitleProps) {
  return <title>{text ? `${text} · ${APP_NAME}` : APP_NAME}</title>
}

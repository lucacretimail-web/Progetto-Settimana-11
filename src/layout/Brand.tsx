import { Link } from 'react-router'
import { APP_NAME } from '../data/app'
import './Brand.css'

// Brand: il vinile verde e il nome, link alla Home; sta nella sidebar e nella barra mobile
export default function Brand() {
  return (
    <Link to="/" className="brand">
      <i className="bi bi-vinyl-fill" aria-hidden="true" />
      {APP_NAME}
    </Link>
  )
}

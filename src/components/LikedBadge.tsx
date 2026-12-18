import { Badge } from 'react-bootstrap'
import { useAppSelector } from '../store/hooks'
import { selectLikedCount } from '../store/liked-slice'
import { formatTrackCount } from '../utils/format'
import './LikedBadge.css'

// LikedBadge: il numero dei preferiti accanto alla voce, nascosto a zero; gli screen reader leggono «Preferiti, 3 brani»
export default function LikedBadge() {
  const count = useAppSelector(selectLikedCount)
  if (!count) return null

  // bg vuoto: senza la classe bg-primary di Bootstrap, che ha !important, il colore lo decide il CSS dell'app
  return (
    <Badge pill bg="" className="liked-badge">
      <span aria-hidden="true">{count}</span>
      <span className="visually-hidden">, {formatTrackCount(count)}</span>
    </Badge>
  )
}

import { Form } from 'react-bootstrap'
import type { SortOrder } from '../utils/sort'

// Nomi degli ordini: Record obbliga ad averne uno per ogni ordine di SORTERS
const SORT_LABELS: Record<SortOrder, string> = {
  relevance: 'Rilevanza',
  title: 'Titolo',
  duration: 'Durata',
}

interface SortSelectProps {
  value: SortOrder
  onChange: (order: SortOrder) => void
}

// SortSelect: il select «Ordina per» dei risultati, controllato da chi lo usa
export default function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <Form.Group className="d-flex align-items-center gap-2">
      <Form.Label htmlFor="sort-order" className="mb-0 text-body-secondary text-nowrap">
        Ordina per
      </Form.Label>
      {/* Il valore arriva dalle option qui sotto, quindi è sempre un SortOrder */}
      <Form.Select id="sort-order" size="sm" value={value} onChange={(event) => onChange(event.target.value as SortOrder)}>
        {Object.entries(SORT_LABELS).map(([order, label]) => (
          <option key={order} value={order}>
            {label}
          </option>
        ))}
      </Form.Select>
    </Form.Group>
  )
}

import type { Track } from '../types/music'
import type { LikedState } from './liked-slice'
import { getInitialPlayerState, type PlayerState } from './player-slice'
import type { RecentState } from './recent-slice'

// Le fette che restano dopo il refresh; le voci del localStorage hanno lo stesso nome
interface PersistedState {
  liked: LikedState
  recent: RecentState
  player: PlayerState
}

// Del player restano solo le impostazioni: la coda no, perché i link delle anteprime scadono dopo 15 minuti
type PlayerSettings = Pick<PlayerState, 'volume' | 'isRepeat' | 'isShuffle'>

// readList: una voce del localStorage come lista di brani; un valore che non è una lista si tratta come dato rovinato
function readList(key: 'liked' | 'recent'): Track[] {
  const list: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
  if (!Array.isArray(list)) throw new Error(`localStorage: la voce «${key}» non è una lista`)
  return list
}

// readPlayerSettings: volume, ripeti e casuale salvati; al primo avvio mancano e valgono quelli di partenza, un campo del tipo sbagliato è dato rovinato
function readPlayerSettings(): PlayerSettings {
  const saved = localStorage.getItem('player')
  if (!saved) return getInitialPlayerState()
  const { volume, isRepeat, isShuffle }: Partial<PlayerSettings> = JSON.parse(saved)
  if (typeof volume !== 'number' || typeof isRepeat !== 'boolean' || typeof isShuffle !== 'boolean') {
    throw new Error('localStorage: la voce «player» non ha volume, ripeti e casuale')
  }
  return { volume, isRepeat, isShuffle }
}

// loadState: lo stato salvato, per preloadedState; con dati rovinati o senza localStorage l'app parte vuota invece di rompersi
export function loadState(): PersistedState | undefined {
  try {
    return {
      liked: { list: readList('liked') },
      recent: { list: readList('recent') },
      player: { ...getInitialPlayerState(), ...readPlayerSettings() },
    }
  } catch {
    return undefined
  }
}

// saveState: riscrive le voci a ogni azione; il try/catch copre lo spazio pieno e la navigazione privata
export function saveState({ liked, recent, player }: PersistedState): void {
  const { volume, isRepeat, isShuffle } = player
  try {
    localStorage.setItem('liked', JSON.stringify(liked.list))
    localStorage.setItem('recent', JSON.stringify(recent.list))
    localStorage.setItem('player', JSON.stringify({ volume, isRepeat, isShuffle }))
  } catch {
    // Senza salvataggio l'app funziona lo stesso: i dati restano fino alla chiusura della pagina
  }
}

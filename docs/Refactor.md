# Refactor: da EpiTunes (BW2, JavaScript) a EpiTunesV.2 (React, Redux, TSX)

EpiTunes era la Build Week 2 del Team 3: cinque pagine HTML, un foglio di stile e sei file JavaScript senza framework, sulla iTunes Search API. EpiTunesV.2 fa lo stesso lavoro in un'app React sola, con lo stato in Redux e il codice in TypeScript, sul proxy di Deezer.

Questo documento confronta le due versioni, tema per tema:
- **Prima:** codice vero della BW2 (`../../Team-3-progetto-buildweek-2/assets/js/`), accorciato dove serve, coi commenti originali;
- **Dopo:** codice vero di EpiTunesV.2 (`src/`), accorciato con `// …` dove serve, coi suoi commenti. Il perché delle scelte sta in [Progettazione.md](Progettazione.md).

## In breve

| Tema | EpiTunes (BW2) | EpiTunesV.2 |
|---|---|---|
| Struttura | 5 pagine HTML, ognuna carica `common.js` e il suo file | una pagina, le viste sono rotte di React Router dentro un `Layout` |
| Disegno dell'interfaccia | `createElement`, `textContent`, `append` | componenti `.tsx` che restituiscono JSX |
| Aggiornare l'interfaccia | a mano: `renderSidebarFavs()`, `syncPlayButtons()`, `highlightPlayingRow()` | da sola: un componente si ridisegna quando cambia lo stato che legge |
| Eventi | event delegation con `closest()` e `data-track-id` | `onClick` sul componente, che ha già il brano nelle props |
| Dati condivisi | `localStorage` letto e scritto da ogni funzione | lo store Redux; il `localStorage` solo all'apertura e dopo ogni action |
| Modelli | classi `Track`, `Album`, `Artist` | `interface Track` e la funzione pura `toTrack` |
| Chiamate | `fetchJSON`, che in caso d'errore restituisce una lista vuota | `createAsyncThunk` ed RTK Query, con caricamento, errore e dati |
| Ricerca | debounce di 400 ms e un contatore `searchId` | `useSearchParams` e `useEffect`, che annulla la ricerca vecchia nel cleanup |
| Player | la classe `Player`, con i listener dell'`<audio>` e i riferimenti agli elementi del footer | `playerSlice` per la coda, il componente `Player` con `useRef` sull'`<audio>` |
| Cambio pagina | l'audio si ferma, `restoreLastTrack` ripresenta l'ultimo brano | l'audio continua: il player resta montato |
| Tipi | nessuno: gli errori si vedono nel browser | TypeScript `strict`: gli errori fermano `npm run build` |
| Test | prove a mano in Chrome headless | 11 test (14 casi) con Vitest e Testing Library |
| API | iTunes Search (più TheAudioDB per le foto) | proxy di Deezer |

## 1. Da cinque pagine a una sola

**Prima.** Ogni pagina HTML aveva la sua sidebar e il suo player, scritti nell'HTML, e li collegava chiamando `initPage`:

```js
// La chiama ogni pagina: monta sidebar e player e ritorna il player, che resta anche in window.player
const initPage = (activePage) => {
  // …controllo dell'utente collegato…
  renderUserPill(currentUser);
  renderSidebar(activePage);
  initTopbarNav();
  const player = new Player();
  player.mount();
  window.player = player;
  return player;
};
```

Ogni cambio di pagina ricaricava tutto: l'audio si fermava, e serviva `restoreLastTrack` per rimettere nel player l'ultimo brano ascoltato. Anche il link attivo della sidebar andava scelto a mano, con `activePage`.

**Dopo.** Le viste sono rotte dentro un solo `Layout`, che tiene sidebar e player:

```tsx
// App: tutte le viste dentro Layout, che tiene sidebar e player montati
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="preferiti" element={<Liked />} />
        <Route path="artista/:nome" element={<Artist />} />
        <Route path="album/:id" element={<Album />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
```

```tsx
// Layout: le zone dell'app su fondo nero; Outlet è il posto della vista della rotta, l'unica parte che scorre; il player resta montato da una pagina all'altra
export default function Layout() {
  return (
    <div className="layout">
      <Sidebar />
      <MobileNav />
      <main className="layout__main">
        <Outlet />
      </main>
      <Player />
    </div>
  )
}
```

- Cambiando rotta cambia solo l'`<Outlet />`: il `Player` resta montato e la musica continua. `restoreLastTrack` non serve più.
- Il link attivo lo sceglie `NavLink`, che confronta il suo `to` con l'indirizzo e mette da solo la classe `active` e `aria-current="page"`.

## 2. Modelli: da classi a tipi

**Prima.** I dati di iTunes passavano da tre classi, l'unico punto che conosceva i nomi dei campi dell'API:

```js
// Brano (wrapperType "track"): cover è la 100x100, per una più grande c'è bigArt
class Track {
  constructor(raw) {
    this.id = String(raw.trackId);
    this.title = raw.trackName;
    this.artist = raw.artistName;
    this.album = raw.collectionName;
    this.albumId = String(raw.collectionId);
    this.artistId = String(raw.artistId);
    this.cover = raw.artworkUrl100;
    this.previewUrl = raw.previewUrl;
    this.durationMs = raw.trackTimeMillis;
  }
}
```

**Dopo.** L'idea resta: un solo punto traduce i nomi dell'API nei nostri. Ma il modello diventa un tipo più una funzione pura:

```ts
// Track: il brano come lo usa l'app; duration in secondi, cover da 250 px, coverSmall da 56
export interface Track {
  id: number
  title: string
  duration: number
  preview: string
  artist: string
  album: string
  albumId: number
  cover: string
  coverSmall: string
}

// Da brano di Deezer a Track: l'unico punto che conosce i nomi dei campi dell'API
export function toTrack({ id, title, duration, preview, artist, album }: DeezerTrack): Track {
  return {
    id,
    title,
    duration,
    preview,
    artist: artist.name,
    album: album.title,
    albumId: album.id,
    cover: album.cover_medium,
    coverSmall: album.cover_small,
  }
}
```

- **Perché non più una classe:** Redux vuole nello store dati serializzabili, cioè oggetti semplici che passano da `JSON.stringify` e tornano uguali. Un'istanza di classe ci finirebbe con un avviso, e dal `localStorage` tornerebbe come oggetto semplice, senza la sua classe. Nella BW2 succedeva già: i `Track` salvati nei preferiti tornavano come oggetti semplici, e funzionava solo perché la classe non aveva metodi.
- **Gli id restano numeri:** nella BW2 diventavano stringhe per confrontarli con `dataset` e query string. Qui il brano arriva al componente nelle props, intero, e `dataset` non serve più.
- **`DeezerTrack`** descrive la risposta del proxy (`types/deezer.ts`), `Track` quello che usa l'app (`types/music.ts`). Se Deezer cambia un campo, TypeScript segna solo i punti che leggono la risposta (`api/deezer.ts` e il filtro dell'artista in `store/deezer-api.ts`), mai un componente.

**iTunes contro Deezer:** gli stessi dati hanno nomi e unità diverse, e qui i tipi aiutano molto.

| Dato | iTunes (BW2) | Deezer (V2) |
|---|---|---|
| Durata | `trackTimeMillis`, in millisecondi | `duration`, in secondi |
| Copertina | `artworkUrl100`, e `bigArt` sostituiva «100x100» con «600x600» | `album.cover_small` (56 px), `cover_medium` (250), `cover_big` (500) |
| Anteprima | `previewUrl`, che non scade | `preview`, che scade dopo 15 minuti (vedi la Progettazione) |
| Ricerca | `entity=song`, `album` o `musicArtist` | solo brani; artisti e album si ricavano dai brani |

Il passaggio da millisecondi a secondi è l'esempio più chiaro: in JavaScript `formatTime(track.durationMs)`, rimasto dopo il cambio di API, avrebbe mostrato «0:00» a ogni brano (il campo non c'è più, `undefined`, e `formatTime` restituisce «0:00» se il valore manca); in TypeScript la build si ferma con «Property 'durationMs' does not exist on type 'Track'».

## 3. Preferiti: dal localStorage sparso allo store

**Prima.** Ogni funzione leggeva e riscriveva il `localStorage`, e poi doveva ricordarsi di aggiornare le parti di pagina che mostravano i preferiti:

```js
// Aggiunge o toglie il brano; ritorna true se adesso è tra i preferiti
const toggleFavourite = (track) => {
  const wasFavourite = isFavourite(track.id);
  const others = getFavourites().filter((item) => item.id !== track.id);
  const favourites = wasFavourite ? others : [track, ...others];
  localStorage.setItem(userKey(STORAGE_KEY_FAVOURITES), JSON.stringify(favourites));
  //Luca: aggiorna subito la sidebar, da qualunque pagina arrivi il cuore
  renderSidebarFavs();
  return !wasFavourite;
};
```

E chi chiamava `toggleFavourite` sistemava anche il cuore cliccato, a mano:

```js
const isFav = toggleFavourite(track);
favButton.textContent = isFav ? "♥" : "♡";
favButton.classList.toggle("is-fav", isFav);
favButton.setAttribute("aria-label", isFav ? "Togli dai preferiti" : "Aggiungi ai preferiti");
```

**Dopo.** I preferiti sono una fetta dello store. Il reducer cambia lo stato, e basta:

```ts
// Stato dei preferiti: i brani interi, il più recente in testa
export interface LikedState {
  list: Track[]
}

const initialState: LikedState = { list: [] }

// likedSlice: il cuore aggiunge e toglie con la stessa azione; «Svuota» toglie tutto
const likedSlice = createSlice({
  name: 'liked',
  initialState,
  reducers: {
    toggleLiked(state, action: PayloadAction<Track>) {
      const track = action.payload
      const isLiked = state.list.some(({ id }) => id === track.id)
      state.list = isLiked ? state.list.filter(({ id }) => id !== track.id) : [track, ...state.list]
    },
    clearLiked(state) {
      state.list = []
    },
  },
})

// …

// Selettori: la lista, il numero per il badge, il cuore di un brano, la durata per la testata
export const selectLiked = (state: RootState): Track[] => state.liked.list
export const selectLikedCount = (state: RootState): number => state.liked.list.length
export const selectIsLiked = (state: RootState, id: number): boolean => state.liked.list.some((track) => track.id === id)
export const selectLikedDuration = (state: RootState): number =>
  state.liked.list.reduce((total, { duration }) => total + duration, 0)
```

Il cuore e il badge leggono lo store, e si ridisegnano da soli quando cambia:

```tsx
interface LikeButtonProps {
  track: Track
}

// LikeButton: il cuore di un brano; aria-pressed dice agli screen reader se è salvato, la forma piena lo dice a chi guarda
export default function LikeButton({ track }: LikeButtonProps) {
  const dispatch = useAppDispatch()
  const isLiked = useAppSelector((state) => selectIsLiked(state, track.id))

  return (
    <button type="button" className="icon-button" aria-pressed={isLiked} onClick={() => dispatch(toggleLiked(track))}>
      <i className={`bi ${isLiked ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
      <span className="visually-hidden">Salva nei preferiti: {track.title}</span>
    </button>
  )
}
```

```tsx
// LikedBadge: il numero dei preferiti accanto alla voce, nascosto a zero; gli screen reader leggono «Preferiti, 3 brani»
export default function LikedBadge() {
  const count = useAppSelector(selectLikedCount)
  if (!count) return null
  // …
```

Il badge sta accanto a «Preferiti» nella `Sidebar` e nella barra mobile, e si aggiorna da qualunque punto arrivi il cuore, senza chiamate a mano.

- **Il caso che la BW2 doveva rincorrere:** lo stesso brano compare in più righe della Home (preferiti, recenti, suggerimenti), e un cuore doveva aggiornare tutte le copie. Qui ogni `LikeButton` legge lo stesso stato: cambia una volta, si ridisegnano tutti.
- **`TypeScript` sul payload:** `dispatch(toggleLiked(track.id))` non compila, perché `PayloadAction<Track>` vuole il brano intero. È la richiesta della consegna («`likedSlice` salva il brano intero»), e la controlla il compilatore.

## 4. Persistenza: un punto solo

**Prima.** Il `try/catch` stava in `readList`, chiamata a ogni lettura, e ogni scrittura aveva il suo `setItem` sparso nel codice:

```js
// Lista di Track salvata in localStorage: vuota se manca o se il valore è rovinato (modificato a mano)
const readList = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? [];
  } catch {
    return [];
  }
};
```

**Dopo.** Il `localStorage` si legge una volta, all'apertura, e si riscrive dopo ogni action. Nessun componente tocca le voci dei preferiti, dei recenti e del player:

```ts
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
```

```ts
// Le fette dello store, unite in un reducer solo
const rootReducer = combineReducers({
  [deezerApi.reducerPath]: deezerApi.reducer,
  home: homeReducer,
  liked: likedReducer,
  player: playerReducer,
  recent: recentReducer,
  search: searchReducer,
})

// Tipo dello stato, ricavato dal reducer: se si aggiunge una fetta si aggiorna da solo
export type RootState = ReturnType<typeof rootReducer>

// setupStore: lo store dell'app e quelli nuovi di ogni test, con lo stato di partenza che serve; il middleware di RTK Query gestisce cache e richieste
export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(deezerApi.middleware),
  })
}

// Store dell'app: parte dai dati salvati e li riscrive a ogni azione; due setItem di pochi KB costano meno di un controllo su cosa è cambiato
export const store = setupStore(loadState())
store.subscribe(() => saveState(store.getState()))
```

- **Anche qui c'è `readList`,** ma la chiama solo `loadState`, e in più controlla che il valore sia una lista: `{}` o `42` sono JSON validi, ma romperebbero l'app al primo `.map`. Li tratta come dati rovinati, e l'app parte vuota.
- **`setupStore`** è una funzione perché i test si fanno uno store nuovo ciascuno (`setupStore()`); l'app ne crea uno solo, coi dati salvati.
- **Del player tornano solo volume, ripeti e casuale,** messi sopra lo stato di partenza: la coda no, perché le anteprime scadono dopo 15 minuti. Anche qui un campo del tipo sbagliato vale come dato rovinato.
- `persistence.ts` non conosce lo store: `saveState` chiede le tre fette che salva, e lo stato intero le contiene. Da `player-slice.ts` prende solo il tipo e lo stato di partenza.
- **Restano fuori dalla V2:** l'utente collegato, `userKey` e i dati separati per utente. La consegna dice che login e link finti non vanno fatti; e il login della BW2 salvava le password in chiaro nel `localStorage`, accettabile solo come simulazione.

## 5. Disegnare l'interfaccia: da `createElement` a JSX

**Prima.** Ogni elemento si creava, si riempiva e si appendeva a mano; `buildElement` metteva i dati con `textContent`, così un titolo con dentro `<script>` restava testo:

```js
// Card del brano per le griglie; copertina 600x600 perché la card è più larga dei 100px di artworkUrl100
const createTrackCard = (track) => {
  const card = buildElement("div", "card");
  card.dataset.trackId = track.id;

  const imageWrap = buildElement("div", "card-image-wrap");
  const img = document.createElement("img");
  img.src = bigArt(track.cover);
  img.alt = "";
  img.loading = "lazy";
  imageWrap.appendChild(img);

  const playButton = buildElement("button", "card-play", "▶");
  playButton.type = "button";
  playButton.setAttribute("aria-label", `Riproduci ${track.title}`);

  card.append(
    imageWrap,
    buildElement("p", "card-title", track.title),
    buildElement("p", "card-sub", track.artist),
    playButton,
    createFavButton(track, "card-fav"),
  );
  return card;
};
```

**Dopo.** Il componente descrive com'è la card; React crea e aggiorna gli elementi:

```tsx
// TrackCard: copertina col play verde, titolo, artista e cuore, album; artista e album portano alle loro pagine; la card non è un link intero perché ha dentro più comandi
export default function TrackCard({ track, queue, index }: QueuedTrackProps) {
  return (
    <article className="track-card">
      <div className="track-card__cover">
        <img src={track.cover} alt="" width={250} height={250} loading="lazy" />
        <PlayButton className="play-button track-card__play" track={track} queue={queue} index={index} />
      </div>
      <h3 className="track-card__title text-truncate" title={track.title}>
        {track.title}
      </h3>
      <div className="track-card__meta">
        <Link to={getArtistPath(track.artist)} className="track-card__artist text-truncate">
          {track.artist}
        </Link>
        <LikeButton track={track} />
      </div>
      <Link to={getAlbumPath(track.albumId)} className="track-card__album text-truncate">
        {track.album}
      </Link>
    </article>
  )
}
```

- **Sicurezza:** JSX mette i valori fra `{}` come testo, come faceva `textContent`. La regola della BW2 («i dati dell'API solo con `textContent`») la rispetta React da solo.
- **Il cuore e il play** non si creano con funzioni a parte (`createFavButton`) ma sono componenti, `<LikeButton>` e `<PlayButton>`, che si usano nelle card, nelle righe e (il cuore) nel player.
- **`queue` e `index`** dicono al player da quale lista parte il brano: è la coda della BW2 (`player.play(track, tracks)`), passata come props invece di cercarla nella pagina. Il tipo di queste props, `QueuedTrackProps`, sta in `PlayButton.tsx` e lo usano card, righe e riquadri dei recenti.

## 6. Eventi: da event delegation a `onClick`

**Prima.** Un solo listener per griglia: dal punto cliccato si risaliva alla card con `closest()`, dall'id si ritrovava il brano nell'array, e si controllava per primo se il clic era sul cuore:

```js
// [ALESSANDRO] Gestisce i click sulle card dei brani
gridTracks.addEventListener("click", (event) => {
  const card = event.target.closest("[data-track-id]");
  if (!card) return;

  const track = tracks.find((item) => item.id === card.dataset.trackId);
  if (!track) return;

  // Gestisce il cuore dei preferiti
  const favButton = event.target.closest(".btn-fav");
  if (favButton) {
    // …toggleFavourite e aggiornamento del cuore…
    return;
  }

  // [ALESSANDRO] Gestisce Play e Pausa
  if (player.currentTrack?.id === track.id) {
    player.togglePlay();
  } else {
    player.play(track, tracks);
  }
});
```

**Dopo.** Ogni pulsante ha il suo `onClick`, e il brano è già nelle props del componente: niente `closest`, niente `dataset`, niente `find`. Il cuore e il play sono due pulsanti diversi, quindi non serve capire quale dei due è stato cliccato. Il play di card, righe e riquadri è lo stesso componente, `PlayButton`:

```tsx
// Clic: il brano corrente va in pausa o riparte; un altro parte con la sua lista come coda
function handleClick() {
  dispatch(isCurrent ? togglePlay() : playQueue({ queue, index }))
}
```

- L'event delegation risparmiava listener in una pagina costruita a mano. In React i gestori sono collegati da React stesso, che usa già un solo listener alla radice per tipo di evento: il vantaggio della delegation c'è senza scriverla.

## 7. L'interfaccia che segue lo stato

**Prima.** Dopo ogni play o pausa il player ripassava la pagina per aggiornare i pulsanti e le righe:

```js
//Francesca: bottone nelle canzoni (cerca)
syncPlayButtons() {
  const bigBtn = document.querySelector(".btn-play-big");
  if (bigBtn) {
    bigBtn.textContent = this.isPlaying ? "⏸" : "▶";
  }

  document.querySelectorAll(".card").forEach((card) => {
    const playBtn = card.querySelector(".card-play");
    if (!playBtn) return;
    const isCurrentCard = card.dataset.trackId === this.currentTrack?.id;
    const showPause = isCurrentCard && this.isPlaying;
    playBtn.textContent = showPause ? "⏸" : "▶";
    card.classList.toggle("is-playing", showPause);
  });
}
```

E le pagine dovevano ricordarsi di richiamare `highlightPlayingRow()` ogni volta che ridisegnavano le righe.

**Dopo.** Ogni riga (`TrackRow`, in `TrackList.tsx`) chiede allo store se il suo brano è quello che suona:

```tsx
// TrackRow: una riga; il brano corrente ha il titolo verde e, mentre suona, l'altoparlante al posto del numero
function TrackRow({ track, queue, index }: QueuedTrackProps) {
  const isCurrent = useAppSelector((state) => selectIsCurrent(state, track.id))
  const isPlaying = useAppSelector((state) => isCurrent && state.player.isPlaying)

  return (
    <tr className={isCurrent ? 'is-current' : undefined}>
      <td className="track-list__number">
        <span className="track-list__index">
          {isPlaying ? <i className="bi bi-volume-up" aria-hidden="true" /> : index + 1}
        </span>
        <PlayButton className="track-list__play" track={track} queue={queue} index={index} />
      </td>
      {/* …titolo e artista, album, cuore e durata… */}
    </tr>
  )
}
```

- `isCurrent && state.player.isPlaying` sta dentro il selettore: a play e pausa si ridisegna solo la riga del brano corrente, non tutte.

- È la differenza principale fra le due versioni: nella BW2 lo stato stava in più posti (proprietà del `Player`, `localStorage`, classi nel DOM), e ogni modifica doveva aggiornarli tutti. Qui lo stato sta nello store, e l'interfaccia ne è il risultato.

## 8. Ricerca: da debounce e contatore a `useEffect`

**Prima.** La ricerca partiva mentre si scriveva, 400 ms dopo l'ultimo tasto. Per non mostrare i risultati di una ricerca superata, un contatore ricordava qual era l'ultima:

```js
// [ALESSANDRO] Esegue la ricerca musicale
const doSearch = async (term) => {
  // Identifica la ricerca più recente
  const currentSearchId = ++searchId;
  // …svuota le griglie, prepara gli URL…
  const [tracksData, albumsData, artistsData] = await Promise.all([
    fetchJSON(tracksUrl),
    fetchJSON(albumsUrl),
    fetchJSON(artistsUrl),
  ]);

  //Francesca: ignora la risposta se nel frattempo l'utente ha svuotato l'input o cercato altro
  if (currentSearchId !== searchId || !input.value.trim()) return;
  // …converte nei modelli e disegna le card…
};

// [ALESSANDRO] Aspetta 400ms prima di avviare la ricerca
const debouncedSearch = debounce(doSearch, 400);
```

**Dopo.** Il testo cercato sta nell'indirizzo (`/search?q=queen`), e la ricerca parte quando cambia:

```ts
// searchSongs: cerca i brani; signal arriva da RTK e annulla la fetch quando la ricerca viene sostituita
export const searchSongs = createAsyncThunk('search/songs', (query: string, { signal }) => searchTracks(query, signal))
```

```tsx
// SearchResults: legge q dall'indirizzo, cerca e mostra i brani trovati nell'ordine scelto
export default function SearchResults() {
  const dispatch = useAppDispatch()
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim() ?? ''
  // …

  // Ricerca: parte quando cambia q; il cleanup annulla quella precedente (anche il doppio effetto di StrictMode)
  useEffect(() => {
    if (!query) return
    const promise = dispatch(searchSongs(query))
    return () => promise.abort()
  }, [dispatch, query])
```

```ts
// Una ricerca annullata non è un errore: la sostituisce già quella nuova
.addCase(searchSongs.rejected, (state, action) => {
  if (action.meta.aborted) return
  state.status = 'error'
  state.error = action.error.message ?? 'Errore sconosciuto'
})
```

- **Il contatore `searchId` diventa `abort()`:** prima la risposta vecchia arrivava comunque e si scartava; ora la richiesta vecchia si interrompe (`AbortController`, W7-D3 e W10-D2), e il suo `rejected` si riconosce da `meta.aborted`.
- **Il debounce sparisce** perché la ricerca parte all'invio, come chiede la consegna. Resta valido il motivo per cui c'era: non mandare una chiamata a ogni tasto, che col limite di 30 al minuto del proxy conterebbe ancora di più.
- **L'indirizzo come stato:** una ricerca si può ricaricare, condividere e ritrovare col tasto Indietro. Nella BW2 l'ultima ricerca si ricordava salvandola nel `localStorage`.

## 9. Player: da classe a slice più componente

**Prima.** La classe `Player` teneva insieme tre cose: lo stato (coda, brano corrente, casuale, ripeti), l'`<audio>` e i riferimenti agli elementi del footer da aggiornare. Il brano nuovo aggiornava anche la cronologia:

```js
// Brano nuovo: audio, footer, cronologia, riga in riproduzione.
// queue sono i brani della stessa riga o tracklist, nell'ordine in cui si vedono; se manca, il solo track
play(track, queue = [track]) {
  // Alcuni brani di iTunes non hanno l'anteprima: non c'è niente da suonare, e in coda si saltano
  if (!track?.previewUrl) return;
  this.currentTrack = track;
  this.queue = queue.filter((item) => item.previewUrl);
  this.audio.src = track.previewUrl;
  this.start();

  // La durata resta a zero finché non arriva loadedmetadata
  this.coverImg.src = track.cover;
  this.titleText.textContent = track.title;
  this.artistText.textContent = track.artist;
  this.timeTotal.textContent = "0:00";

  addToHistory(track);
  this.highlightPlayingRow();
}
```

**Dopo.** Le tre cose si separano:

1. **Lo stato** in `playerSlice`: coda, indice, play/pausa, casuale, ripeti, volume. La logica di `skip` della BW2 diventa `next` e `previous`, provata dai test senza un `<audio>`.
2. **La cronologia** non la aggiorna più il player: `recentSlice` ascolta la stessa action, `playQueue`, con `extraReducers`. È la richiesta della consegna «una action che aggiorna due slice».
3. **L'`<audio>`** nel componente `Player`, raggiunto con `useRef`.

```ts
// playerSlice: isPlaying lo decide solo lo store, e l'<audio> lo segue
const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    playQueue(state, action: PayloadAction<PlayQueuePayload>) {
      state.queue = action.payload.queue
      state.index = action.payload.index
      state.isPlaying = true
    },
    // …
    // Successivo: in casuale un altro brano a caso; altrimenti il brano dopo, e dopo l'ultimo la riproduzione si ferma
    next(state) {
      const { length } = state.queue
      if (state.isShuffle && length > 1) {
        // Uno spostamento fra 1 e length - 1 dal brano corrente: mai lo stesso, senza ritentare
        const offset = 1 + Math.floor(Math.random() * (length - 1))
        state.index = (state.index + offset) % length
        return
      }
      if (state.index < length - 1) {
        state.index += 1
        return
      }
      state.isPlaying = false
    },
    // …
```

```ts
// recentSlice: nessuna azione sua; ascolta playQueue, che è del player: una sola azione aggiorna due fette
const recentSlice = createSlice({
  name: 'recent',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(playQueue, (state, action) => {
      const { queue, index } = action.payload
      const track = queue[index]
      state.list = [track, ...state.list.filter(({ id }) => id !== track.id)].slice(0, MAX_RECENT)
    })
  },
})
```

```tsx
// Player: l'<audio> e i suoi comandi; lo store dice cosa suonare e se suonare, l'elemento lo esegue
export default function Player() {
  const dispatch = useAppDispatch()
  const track = useAppSelector(selectCurrentTrack)
  const { isPlaying, isRepeat, isShuffle, volume } = useAppSelector((state) => state.player)
  const audioRef = useRef<HTMLAudioElement>(null)
  // Il brano per cui si è già chiesto il link nuovo: si riprova una volta sola
  const retriedIdRef = useRef<number | null>(null)
  // …
  // Il secondo che avanza cambia 4 volte al secondo: sta qui e non nello store, che ridisegnerebbe ogni componente collegato
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [freshPreview, setFreshPreview] = useState<FreshPreview | null>(null)
  const [unavailableId, setUnavailableId] = useState<number | null>(null)
  const src = track && freshPreview?.id === track.id ? freshPreview.url : track?.preview
  // Senza link (brano tolto da Deezer) o col link nuovo fallito, l'anteprima non c'è
  const isUnavailable = track !== undefined && (!src || unavailableId === track.id)
  // Il tempo del brano che non suona è zero: l'<audio> può avere ancora quello del brano di prima
  const elapsed = isUnavailable ? 0 : currentTime

  // Play e pausa: l'<audio> segue lo store; senza link si ferma, perché togliere src non ferma il file già caricato
  // Il rifiuto di play() arriva quando un brano nuovo interrompe il caricamento (AbortError) o la sorgente non va, e quella la gestisce onError
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!isPlaying || !src) {
      audio.pause()
      return
    }
    audio.play().catch(() => {})
  }, [isPlaying, src])

  // …

  // Anteprima non disponibile: il messaggio resta 3 secondi, poi il brano dopo; se intanto cambia brano il timer si annulla
  useEffect(() => {
    if (!isUnavailable) return
    const timer = setTimeout(() => dispatch(next()), NOTICE_MS)
    return () => clearTimeout(timer)
  }, [isUnavailable, dispatch])

  // Errore dell'<audio>: la prima volta chiede un link nuovo (quello salvato è scaduto), la seconda si arrende
  async function handleError() {
    if (!track) return
    if (retriedIdRef.current === track.id) {
      setUnavailableId(track.id)
      return
    }
    retriedIdRef.current = track.id
    try {
      setFreshPreview({ id: track.id, url: await getFreshPreview(track.id) })
    } catch {
      setUnavailableId(track.id)
    }
  }

  // …

  return (
    <footer className="player">
      {/* loop fa il «ripeti» del brano: a fine anteprima riparte da sola, e onEnded non arriva */}
      <audio
        ref={audioRef}
        src={src || undefined}
        loop={isRepeat}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={() => dispatch(next())}
        onError={handleError}
      />
      {/* …brano, comandi, avanzamento e volume… */}
    </footer>
  )
}
```

- **Il secondo che avanza resta nel componente** (`currentTime`, 4 aggiornamenti al secondo): nello store farebbe ridisegnare ogni componente collegato. Nello store sta solo quello che altri componenti leggono.
- **`isPlaying` lo decide lo store,** e l'`<audio>` lo segue. Nella BW2 succedeva il contrario: gli eventi `play` e `pause` dell'elemento aggiornavano `this.isPlaying`.
- **Casuale:** la BW2 estraeva un indice a caso e ritentava finché non era diverso da quello corrente (`while`). `next` sposta l'indice di un passo a caso fra 1 e `length - 1`: mai lo stesso brano, con un'estrazione sola.
- **Ripeti:** la BW2 lo gestiva nell'evento `ended`, riportando l'audio a zero. Qui è `loop={isRepeat}`: l'anteprima riparte da sola, e `onEnded` arriva solo senza «ripeti».
- **Le barre:** nella BW2 avanzamento e volume erano `div` con gli eventi del puntatore (`pointerdown`, `pointermove`, `setPointerCapture`), circa 70 righe. Ora sono `<input type="range">`: clic, trascinamento e frecce della tastiera li fa il browser.
- **`play().catch(() => {})`** fa il lavoro dello `start()` della BW2: `play()` restituisce una promessa che fallisce con `AbortError` quando parte un altro brano prima che questo inizi, e non è un errore da mostrare. Una sorgente che non va arriva comunque a `onError`.
- **Il controllo sull'anteprima cambia:** iTunes a volte non la dava, e la BW2 saltava quei brani. Il link di Deezer scade dopo 15 minuti: al primo errore dell'`<audio>` il player ne chiede uno nuovo a `track/<id>` (`getFreshPreview`, che lancia un errore se il brano non ha più anteprima). Il link nuovo non va nello store: `src` si ricava a ogni disegno, e `freshPreview` vale solo per il suo brano. Se l'anteprima manca o anche il link nuovo fallisce, `isUnavailable` mostra «Anteprima non disponibile» per 3 secondi, poi passa al brano dopo.

## 10. Chiamate: dall'errore nascosto ai tre stati

**Prima.** `fetchJSON` non lanciava mai errori: li scriveva in console e restituiva una risposta vuota, così una pagina mostrava righe vuote invece di bloccarsi.

```js
// Chiamata GET all'API: su un errore lo scrive in console e ritorna una risposta vuota.
const fetchJSON = async (url) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Risposta HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Chiamata all'API non riuscita:", url, error);
    return { results: [], resultCount: 0 };
  }
};
```

Il difetto: per chi usava l'app, «nessun risultato» ed «errore di rete» erano la stessa cosa.

**Dopo.** L'errore arriva fino alla vista, che lo distingue dal vuoto. Per le ricerche lo fa `createAsyncThunk` (`pending`, `fulfilled`, `rejected`); per l'artista e l'album RTK Query, che dà caricamento, errore, dati e cache in un hook:

```ts
// deezerApi: le chiamate con la cache di RTK Query; tornando su un artista già visto non si spende il limite di 30 chiamate al minuto
export const deezerApi = createApi({
  reducerPath: 'deezerApi',
  // Il proxy risponde 200 anche a un album che non c'è, con { error } nel corpo: quella risposta vale come errore
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    validateStatus: (response, body: { error?: unknown }) => response.ok && !body?.error,
  }),
  endpoints: (build) => ({
    // Brani di un artista: q=artist:"…" non filtra, quindi si cerca il nome e si tengono i brani suoi, dal più popolare
    getArtistTracks: build.query<ArtistTracks, string>({
      query: (name) => ({ url: 'search', params: { q: removeAccents(name) } }),
      transformResponse: ({ data }: DeezerList<DeezerTrack>, _meta, name) => {
        const ownTracks = data
          .filter(({ artist }) => artist.name.toLocaleLowerCase('it') === name.toLocaleLowerCase('it'))
          .toSorted((a, b) => b.rank - a.rank)
        return { picture: ownTracks[0]?.artist.picture_xl ?? null, tracks: ownTracks.map(toTrack) }
      },
    }),
    // Album con i suoi brani (extra)
    getAlbum: build.query<AlbumDetail, string>({
      query: (id) => `album/${id}`,
      transformResponse: toAlbumDetail,
    }),
  }),
})

export const { useGetArtistTracksQuery, useGetAlbumQuery } = deezerApi
```

```tsx
// Artist: la foto, il play e i brani popolari di un artista, presi con RTK Query
export default function Artist() {
  const { nome = '' } = useParams()
  // currentData è solo dell'artista di adesso: data terrebbe quello di prima finché arriva il nuovo
  const { currentData, isFetching, isError, refetch } = useGetArtistTracksQuery(nome)
  const tracks = currentData?.tracks ?? []

  return (
    <div className="page">
      <PageHeader variant="artist" title={nome} image={currentData?.picture ?? undefined}>
        {tracks.length > 0 && <PlayAllButton tracks={tracks} />}
      </PageHeader>
      {isFetching && <Loading text="Carico i brani…" />}
      {isError && <Message text="Il servizio musicale non risponde. Riprova tra poco." onRetry={refetch} />}
      {currentData && !tracks.length && <Message text={`Nessun brano trovato per «${nome}».`} />}
      {/* …la lista dei brani popolari… */}
    </div>
  )
}
```

- **La cache:** tornando sulla pagina di un artista già aperto, RTK Query restituisce i dati che ha già, senza una nuova chiamata. Col limite di 30 chiamate al minuto conta.
- **Un artista, due dati:** `getArtistTracks` restituisce `{ picture, tracks }`, la foto per la testata e i brani; la foto è quella del primo brano suo, e `null` se non ce n'è nessuno.
- **`currentData` e non `data`:** passando da un artista all'altro, `data` mostrerebbe i brani di quello di prima finché non arrivano i nuovi. Lo stesso vale per la pagina Album.
- **Il finto 200:** a un album che non esiste il proxy risponde 200 con `{ error }` nel corpo. `validateStatus` lo fa valere come errore, e la pagina mostra il messaggio invece di un album vuoto.
- **Le chiamate in parallelo** restano: le tre sezioni della Home partono insieme con `Promise.all`, come le tre ricerche della Cerca nella BW2.

## 11. Che cosa aggiunge TypeScript

Esempi di errori che in JavaScript si vedono solo provando l'app, e che qui fermano `npm run build`:

| Errore | In JavaScript | In TypeScript |
|---|---|---|
| `formatTime(track.durationMs)` dopo il passaggio a Deezer | «0:00» su ogni brano | «Property 'durationMs' does not exist on type 'Track'» |
| `dispatch(toggleLiked(track.id))` | nei preferiti finisce un numero, e la pagina Preferiti si rompe | il payload deve essere un `Track` |
| `sortTracks(results, 'durata')` | l'ordinamento non fa niente | `'durata'` non è un `SortOrder` |
| `audioRef.current.play()` prima del montaggio | «Cannot read properties of null» | `current` può essere `null`: va controllato |
| una prop dimenticata, `<TrackCard track={track} />` | `queue` è `undefined` e il play non parte | mancano `queue` e `index` |

Il tipo degli ordinamenti nasce dalla tabella che li fa, così si scrivono in un posto solo:

```ts
// SORTERS: da ordine a funzione di confronto; rilevanza dà sempre 0 e lascia l'ordine di Deezer, perché l'ordinamento è stabile
export const SORTERS = {
  relevance: () => 0,
  title: (a: Track, b: Track) => a.title.localeCompare(b.title, 'it'),
  duration: (a: Track, b: Track) => a.duration - b.duration,
}

// SortOrder: il tipo nasce dalla tabella, così gli ordini si scrivono in un posto solo
export type SortOrder = keyof typeof SORTERS

// sortTracks: una copia ordinata; toSorted non tocca la lista dello store
export function sortTracks(tracks: Track[], order: SortOrder): Track[] {
  return tracks.toSorted(SORTERS[order])
}
```

Con `erasableSyntaxOnly` attivo (lo mette il template di Vite) non si possono usare `enum` e le altre sintassi che generano JavaScript: al loro posto unioni di letterali, come `RequestStatus = 'idle' | 'loading' | 'error' | 'ok'` (W11-D3).

## 12. Test

**Prima.** Nessun test automatico: le pagine si provavano in Chrome headless, con risposte di iTunes registrate, contando gli errori in console.

**Dopo.** Slice e selettori si provano senza browser né rete; ogni test si fa uno store nuovo con `setupStore()`:

```ts
// Test 1: il cuore mette il brano intero in testa, e il secondo colpo lo toglie
test('toggleLiked aggiunge il brano in testa e al secondo colpo lo toglie', () => {
  const store = setupStore()
  store.dispatch(toggleLiked(BEGGIN))
  store.dispatch(toggleLiked(BOHEMIAN_RHAPSODY))
  expect(store.getState().liked.list).toEqual([BOHEMIAN_RHAPSODY, BEGGIN])

  store.dispatch(toggleLiked(BOHEMIAN_RHAPSODY))
  expect(store.getState().liked.list).toEqual([BEGGIN])
})
```

Le viste si provano con Testing Library e `fetch` simulato (`vi.spyOn(globalThis, 'fetch')`, in `test/fetch.ts`). L'elenco degli 11 test (14 casi per `npm test`) sta nella Progettazione.

## 13. Che cosa non passa nella V2

| Nella BW2 | Nella V2 | Perché |
|---|---|---|
| Login e registrazione, dati separati per utente | no | la consegna esclude login e link finti |
| Album e artisti nei preferiti, divisi per categoria | no: solo brani | la consegna chiede i brani interi in `likedSlice` |
| Ricerche recenti e brani cercati di recente | no | il posto lo prende «Ascoltati di recente», chiesto dalla consegna |
| Foto degli artisti da TheAudioDB | no | Deezer dà già `artist.picture_xl` |
| Ricerca mentre si scrive | ricerca all'invio | la consegna parla di invio del form |
| Menu a scomparsa su mobile | tre voci sempre visibili | stanno in 360 px |
| Live Server, niente da installare | `npm install`, `npm run dev` | React e TypeScript passano da Vite |

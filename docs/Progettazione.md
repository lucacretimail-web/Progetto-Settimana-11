# Progettazione: EpiTunesV.2 (Progetto settimana 11, EPICODE)

## Contesto

EpiTunesV.2 è lo Spotify della Build Week 2 (EpiTunes, Team 3) rifatto da solo in React, con lo stato in Redux e tutto il codice in TypeScript. Si cercano brani sul proxy di Deezer, si salvano nei preferiti, si ascoltano le anteprime di 30 secondi da un player con coda, e preferiti e ascolti recenti restano dopo il refresh.

- **Consegna:** [Istruzioni progetto.md](Istruzioni%20progetto.md), con la checklist dei requisiti per livello.
- **Design:** [Design system.md](Design%20system.md): palette, layout, viste e testi, sul modello di Spotify.
- **Refactor:** [Refactor.md](Refactor.md): che cosa cambia dalla BW2 in JavaScript a questa app in TSX, con il codice di prima e quello di adesso.
- **Base:** lo scaffold di create-vite (`react-ts`) già su GitHub, commit «Commit iniziale», con Redux Toolkit, react-redux, react-router, react-bootstrap, Vitest e Testing Library già installati.
- **Codice da riprendere:**
  - dalla BW2 (`../../Team-3-progetto-buildweek-2`): la logica della coda nel `Player` (precedente, successivo, shuffle che non ripete il brano corrente, ripeti), `formatTime`, preferiti e cronologia senza doppioni col più recente in testa;
  - dall'esercitazione TypeScript-React del 17/12 (`../Esercitazione-TypeScript-React-17-12`): `store.ts` con `RootState` e `AppDispatch`, `hooks.ts` con `withTypes`, la slice tipizzata con `PayloadAction`;
  - dall'esercitazione Redux del 14/12 (`../Esercitazione-Redux-14-12`): `createAsyncThunk` con `pending`, `fulfilled` e `rejected` in `extraReducers`.

## Decisioni tecniche

- **Stack:** React 19 e TypeScript 7 con Vite 8, Oxlint. In più:
  - `@reduxjs/toolkit` e `react-redux`: store, slice, `createAsyncThunk` ed RTK Query;
  - `react-router` v8 (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `NavLink`, `useSearchParams`, `useNavigate`, `useParams`);
  - react-bootstrap + bootstrap: `Navbar` della barra mobile, `Form`, `Badge`, `Modal`, `Spinner`; da aggiungere allo Step 0 `bootstrap-icons` per le icone e `@fontsource-variable/figtree` per il font (vedi il Design system);
  - Vitest con `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` e jsdom, già configurati in `vite.config.ts`.

  Una versione entra solo se è uscita da almeno un giorno.
- **TypeScript dal primo file:** `strict` è attivo; `npm run build` lancia `tsc -b`, quindi un errore di tipo blocca la build. `erasableSyntaxOnly` è attivo, quindi niente `enum` né proprietà dichiarate nel costruttore: unioni di letterali al loro posto (W11-D3).
- **Lingua:** l'interfaccia è in italiano, con `<html lang="it">`. Il codice è in inglese; commenti, README e documenti in italiano. Le rotte sono quelle della consegna: `/search`, `/preferiti`, `/artista/:nome`, `/album/:id`.
- **Nomi:** quelli della consegna dove ci sono (`Layout`, `SearchResults`, `likedSlice`, `searchSongs`, `playQueue`, `loadState`, `saveState`); file dei componenti in PascalCase, gli altri moduli in minuscolo coi trattini (`liked-slice.ts`), come nell'esercitazione del 17/12.
- **Nome dell'app:** EpiTunesV.2, in `src/data/app.ts` (`APP_NAME`) e scritto a mano nel `<title>` di `index.html`, che vale finché React non parte. Poi ogni pagina mette il suo titolo nella scheda con `PageTitle` («Preferiti · EpiTunesV.2»): React 19 porta da solo il `<title>` nell'`<head>`.
- **Scrittura del codice:** valgono sempre le regole di scrittura di Luca (`~/Dev/0-Memoria/note/generale/regole-scrittura-codice.md`), e ogni step passa dall'agente di pulizia e dal controllo di Luca, che conferma le modifiche: vedi «Utilizzo AI», in fondo.
- **Git:** durante gli step non si committa. A lavoro finito Luca fa un solo commit, con il push.

## API: proxy di Deezer

Indirizzo base `https://striveschool-api.herokuapp.com/api/deezer/`, senza chiave. Ogni risposta di elenco ha i brani in `data`. Le chiamate sono state provate il 18/12/2026.

| Uso | Chiamata | Campi usati |
|---|---|---|
| Ricerca e sezioni della Home | `GET search?q=<testo>` | `data[]` (25 brani): `id`, `title`, `duration` (secondi), `rank`, `preview`, `artist.id`, `artist.name`, `artist.picture_big`, `album.id`, `album.title`, `album.cover_small` (56 px), `album.cover_medium` (250 px); `{ "data": [] }` se non trova niente |
| Brani di un artista (RTK Query) | `GET search?q=<nome>`, tenendo solo i brani con `artist.name` uguale al nome della rotta | gli stessi della ricerca, più `artist.picture_xl` (1000 px) per la testata |
| Album (extra) | `GET album/<id>` | `title`, `cover_big`, `release_date`, `nb_tracks`, `duration`, `artist.name`, `tracks.data[]` (i brani, con `album` ridotto a `id`, `title`, `cover_*`) |
| Anteprima nuova | `GET track/<id>` | `preview` |

**Trappole verificate il 18/12/2026:**
- **Le anteprime scadono dopo 15 minuti.** Ogni `preview` porta nell'indirizzo una scadenza (`exp=`), 900 secondi dopo la risposta. In più alcune ricerche arrivano già scadute: `search?q=queen` ha restituito link scaduti da due ore, e il file audio rispondeva `403`. Invece `track/<id>` dà sempre un link nuovo. Così i preferiti e i recenti salvati nel `localStorage` avranno quasi sempre l'anteprima scaduta.
  - **Soluzione:** quando l'`<audio>` va in errore, il player chiede `track/<id>`, mette il link nuovo e riprova, una volta sola per brano. Se fallisce di nuovo, segnala «Anteprima non disponibile» e passa al brano dopo. Vedi `Player`.
- **Limite di 30 chiamate al minuto** (header `x-ratelimit-limit: 30`). La Home ne fa 3 all'apertura, ogni ricerca, artista o album una. Oltre il limite il proxy risponde `429`, e la vista mostra l'errore con «Riprova».
- **La ricerca per campo non funziona:** `q=artist:"Queen"` dà artisti a caso («Dancing Queen», «Club Queen»). Per la pagina Artista si cerca il nome normale e si filtra per `artist.name`, ignorando maiuscole e minuscole. Con «Pink Floyd» i 25 risultati erano tutti dei Pink Floyd.
- **Le lettere accentate rompono il proxy:** `måneskin`, `beyoncé`, `città` e `über` rispondono `500` («Request failed with status code 400» da Deezer); senza accento (`maneskin`) funzionano. `searchTracks` toglie gli accenti dal testo prima della chiamata (`normalize('NFD')` e via i segni diacritici); il filtro della pagina Artista confronta poi il nome vero, con l'accento.
- **Un album che non esiste risponde `200`:** `album/abc` e `album/999999999999` danno `200` con `{ "error": { "message": "no data" } }` nel corpo. Per RTK Query sarebbe un successo, quindi `fetchBaseQuery` ha un `validateStatus` che tratta come errore anche una risposta con `error`.
- **Un brano tolto da Deezer ha l'anteprima vuota:** `preview: ""` e `readable: false`, anche chiedendo `track/<id>`. Il player lo segna subito «Anteprima non disponibile», senza chiamate.
- **Gli id degli album cambiano:** i brani di `album/915785` puntano ad `album.id` 1007321681, la ristampa. Il link all'album porta a quella, che ha gli stessi brani.
- **CORS:** l'API di Deezer non si chiama dal browser; il proxy sì.

## Rotte e viste

| Rotta | Vista | Cosa mostra |
|---|---|---|
| `/` | `Home` | «Ascoltati di recente» (fino a 8 riquadri) e tre sezioni di brani: Rock classico, Pop, Italiana |
| `/search?q=…` | `SearchResults` | «Risultati per …», ordinamento (rilevanza, titolo, durata), card dei brani; «Nessun brano trovato per …» |
| `/preferiti` | `Liked` | testata con conteggio e durata totale, «Riproduci tutti», «Svuota», elenco dei brani |
| `/artista/:nome` | `Artist` | nome e foto dell'artista, play, «Brani popolari» ordinati per `rank`; «Nessun brano trovato per «…».» |
| `/album/:id` | `Album` | copertina, titolo, artista, anno, numero di brani e durata, tracklist (extra) |
| `*` | `NotFound` | «Questa pagina non esiste» e il link alla Home |

- Tutte le rotte stanno dentro `Layout`: sidebar (o barra mobile), `<Outlet />` per il contenuto, player in basso.
- Il logo e la voce «Home» portano tutti e due a `/`: la rotta è una.
- `/search` senza `q` mostra «Cerca un brano, un artista o un album» invece di una ricerca vuota.
- `/artista` senza nome cade nella 404; `/album/abc` (id non numerico) apre la vista Album, che chiama l'API e mostra l'errore con «Riprova», come la città inesistente della settimana 10.

## Struttura dei file

```
Progetto-settimana-11/
├── docs/
│   ├── Istruzioni progetto.md   la consegna, con la checklist spuntata
│   ├── Progettazione.md         questo documento
│   ├── Design system.md         le scelte di design
│   └── Refactor.md              dalla BW2 in JS a questa app in TSX
├── index.html                   lang="it", titolo «EpiTunesV.2», script del tema prima di React
├── public/                      favicon.svg, robots.txt
├── vite.config.ts               plugin React e configurazione di Vitest
├── README.md                    articolato, per chi corregge
└── src/
    ├── main.tsx                 CSS di Bootstrap e Bootstrap Icons, font, index.css; Provider, ThemeProvider, BrowserRouter
    ├── App.tsx                  le rotte dentro Layout
    ├── index.css                token (colori dei due temi, misure, spazi, raggi, tipografia), basi, focus, pulsanti comuni
    ├── data/app.ts              APP_NAME
    ├── data/home-sections.ts    HOME_SECTIONS e SECTION_SIZE
    ├── data/navigation.ts       NAV_ITEMS, le voci di sidebar e barra mobile
    ├── types/deezer.ts          le risposte del proxy: DeezerTrack, DeezerAlbum, DeezerList<T>
    ├── types/music.ts           i nostri tipi: Track, ArtistTracks, AlbumDetail, RequestStatus
    ├── api/deezer.ts            API_URL, toTrack, toAlbumDetail, removeAccents, searchTracks, getFreshPreview
    ├── store/
    │   ├── store.ts             setupStore (combineReducers, middleware di RTK Query), store con loadState e subscribe; RootState, AppDispatch
    │   ├── hooks.ts             useAppSelector, useAppDispatch
    │   ├── persistence.ts       loadState, saveState: preferiti, recenti e impostazioni del player
    │   ├── liked-slice.ts       likedSlice e i suoi selettori
    │   ├── recent-slice.ts      recentSlice, aggiornata da playQueue in extraReducers
    │   ├── player-slice.ts      coda, indice, play/pausa, ripeti, casuale, volume; selectCurrentTrack, selectIsCurrent; DEFAULT_VOLUME, getInitialPlayerState
    │   ├── search-slice.ts      searchSongs (createAsyncThunk) e lo stato della ricerca
    │   ├── home-slice.ts        fetchHomeSections (createAsyncThunk) e le tre sezioni
    │   └── deezer-api.ts        RTK Query: getArtistTracks, getAlbum
    ├── theme/
    │   ├── theme-context.ts     ThemeContext, useTheme, THEME_STORAGE_KEY
    │   └── ThemeProvider.tsx    stato del tema, data-bs-theme su <html>, localStorage
    ├── utils/format.ts          formatDuration (212 → «3:32»), formatTotalDuration (4380 → «1 h 13 min»), formatTrackCount
    ├── utils/sort.ts            SORTERS, SortOrder e sortTracks: rilevanza, titolo, durata, con toSorted
    ├── utils/paths.ts           getArtistPath, getAlbumPath
    ├── layout/
    │   ├── Layout.tsx + .css    griglia a tre zone (quattro sotto i 936 px), Outlet
    │   ├── Brand.tsx + .css     il marchio, link alla Home
    │   ├── Sidebar.tsx + .css   marchio, Home e Preferiti col badge, SearchForm, ThemeToggle
    │   ├── MobileNav.tsx + .css Navbar sotto i 936 px: marchio e tema, Home, Preferiti, Risultati, ricerca
    │   └── Player.tsx + .css    <audio> con useRef, comandi, avanzamento, volume, rinnovo dell'anteprima
    ├── pages/
    │   ├── Home.tsx + .css
    │   ├── SearchResults.tsx + .css
    │   ├── Liked.tsx
    │   ├── Artist.tsx
    │   ├── Album.tsx
    │   ├── PageHeader.tsx + .css  testata grande comune a Preferiti, Artista e Album
    │   └── NotFound.tsx
    ├── components/
    │   ├── SearchForm.tsx + .css
    │   ├── TrackCard.tsx + .css   card con copertina, play, titolo, artista e album come link, cuore
    │   ├── TrackList.tsx + .css   tabella delle righe (TrackRow): Preferiti, Artista, Album
    │   ├── RecentTile.tsx + .css  riquadro di «Ascoltati di recente»
    │   ├── PlayButton.tsx         il play di card, righe e riquadri; QueuedTrackProps
    │   ├── PlayAllButton.tsx      «Riproduci tutti» delle testate
    │   ├── LikeButton.tsx         il cuore, con aria-pressed
    │   ├── LikedBadge.tsx + .css  il numero dei preferiti
    │   ├── SortSelect.tsx         il select dell'ordinamento
    │   ├── ThemeToggle.tsx
    │   ├── PageTitle.tsx          il titolo della scheda del browser, pagina per pagina
    │   ├── Loading.tsx
    │   └── Message.tsx + .css     vuoto ed errore, con «Riprova» se serve
    └── test/
        ├── setup.ts             jest-dom per Vitest; dopo ogni test svuota il localStorage, toglie i mock e rimette l'orologio vero
        ├── fetch.ts             respondWith e getLastUrl: fetch finto
        └── tracks.ts            brani finti con la forma vera di Deezer
```

- Ogni componente ha il CSS accanto, annidato come il JSX. Bootstrap fa griglia, form e Navbar; i `.css` tengono token e ritocchi.
- I test stanno accanto al file che provano.
- Le dipendenze vanno in una direzione sola: pagine e layout → componenti → store, api, utils e tipi.

## Store

```
store
├─ liked    { list: Track[] }                                     salvata in localStorage (voce «liked»)
├─ recent   { list: Track[] }                                     salvata in localStorage (voce «recent»)
├─ player   { queue: Track[], index, isPlaying, isRepeat, isShuffle, volume }  volume, ripeti e casuale in localStorage (voce «player»)
├─ search   { query, results: Track[], status, error }
├─ home     { sections: { title, tracks: Track[] }[], status, error }
└─ deezerApi                                                       cache di RTK Query
```

- **Che cosa sta nello store e che cosa no:** nello store va quello che più componenti leggono (il brano in riproduzione lo leggono player, card e righe; i preferiti il cuore, il badge e la pagina). Il secondo del brano che avanza (4 volte al secondo) resta nello stato locale di `Player`: nello store farebbe ridisegnare ogni componente collegato. Anche l'ordinamento dei risultati è stato locale di `SearchResults`, perché lo usa solo lei.
- **`Track` è un oggetto semplice,** non una classe: Redux vuole dati serializzabili, e `toTrack` è una funzione pura (vedi [Refactor.md](Refactor.md), «Modelli»).
- **`RequestStatus`** è `'idle' | 'loading' | 'error' | 'ok'`: un valore solo al posto di `isLoading` più `error`, che potrebbero contraddirsi.

### `liked-slice.ts`
- **`likedSlice`**, `initialState: { list: [] }`:
  - **`toggleLiked(track: Track)`**: se il brano c'è lo toglie (`filter` per `id`), altrimenti lo mette **intero** in testa. Uno solo al posto di «aggiungi» e «togli», perché il cuore fa le due cose;
  - **`clearLiked()`**: svuota la lista.
- **Selettori:**
  - `selectLiked(state)`: la lista;
  - `selectLikedCount(state)`: il numero, per il badge;
  - `selectIsLiked(state, id)`: se il brano è fra i preferiti, per il cuore;
  - `selectLikedDuration(state)`: la somma delle `duration`, per la testata dei Preferiti.

### `recent-slice.ts`
- **`recentSlice`**, `initialState: { list: [] }`, senza `reducers` propri.
- In `extraReducers`, **`builder.addCase(playQueue, …)`**: prende il brano avviato (`queue[index]`), lo toglie se c'era e lo mette in testa; tiene al massimo `MAX_RECENT = 8` brani, quanti ne stanno nei riquadri della Home.
- Entra nei recenti il brano avviato con un clic (`playQueue`); quelli che arrivano da soli con «Successivo» o a fine brano no, perché la consegna lega i recenti a `playQueue`.
- È il punto della consegna «una action che aggiorna due slice»: `playQueue` la definisce `player-slice.ts`, e la ascoltano tutte e due.

### `player-slice.ts`
- **Stato:** `queue` (i brani della lista da cui si è partiti), `index` (il brano corrente in `queue`), `isPlaying`, `isRepeat`, `isShuffle`, `volume` (da 0 a 1, parte da `DEFAULT_VOLUME`, 0,8). Il tipo `PlayerState` e `getInitialPlayerState` (lo stato di partenza) li usano `persistence.ts` e i test.
- **`playQueue({ queue, index })`**: la chiamano card e righe con la loro lista e la loro posizione; mette `isPlaying` a `true`.
- **`togglePlay()`**, **`toggleRepeat()`**, **`toggleShuffle()`**, **`setVolume(number)`** (tenuto fra 0 e 1).
- **`isPlaying` lo decide solo lo store,** e l'`<audio>` lo segue: gli eventi `pause` dell'elemento non tornano nello store, perché l'`<audio>` va in pausa anche da solo quando cambia `src`, e fermerebbe il brano nuovo appena partito.
- **`next()`:**
  - con la riproduzione casuale e più di un brano, un indice a caso diverso da quello corrente: al corrente si somma uno spostamento a caso fra 1 e la lunghezza meno 1, e si prende il resto della divisione per la lunghezza. Mai lo stesso brano, e senza un ciclo che riprova;
  - altrimenti `index + 1`; dopo l'ultimo brano la riproduzione si ferma (`isPlaying: false`).
- **`previous()`:** `index - 1`; al primo brano non fa niente, come nella BW2.
- **`selectCurrentTrack(state)`:** `queue[index]`, o `undefined` se la coda è vuota; **`selectIsCurrent(state, id)`**: se un brano è quello corrente, per il play e per la riga verde.

### `search-slice.ts`
- **`searchSongs`** (`createAsyncThunk('search/songs', …)`): riceve il testo e il `signal` dal `thunkAPI`, chiama `searchTracks(query, signal)` e restituisce i `Track`.
- **`extraReducers`:**
  - `pending`: `status: 'loading'`, `query` nuovo, `error` a `null`;
  - `fulfilled`: `status: 'ok'` e i risultati;
  - `rejected`: se `action.meta.aborted` non fa niente, perché è la ricerca vecchia annullata da quella nuova; altrimenti `status: 'error'` e il messaggio.

### `home-slice.ts`
- **`fetchHomeSections`** (`createAsyncThunk('home/sections', …)`): cerca le tre voci di `HOME_SECTIONS` insieme, con `Promise.all`, e restituisce `{ title, tracks }[]`, coi primi 6 brani di ogni sezione.
- `Home` la lancia a ogni apertura, ma la `condition` del thunk la fa partire solo se `status` è `'idle'` o `'error'` (per «Riprova»): tornando sulla Home le sezioni ci sono già, e né il ritorno né il doppio effetto di StrictMode spendono chiamate del limite.

### `deezer-api.ts` (RTK Query)
- **`createApi`** con `reducerPath: 'deezerApi'` e `fetchBaseQuery({ baseUrl: API_URL, validateStatus })`: `validateStatus` tratta come errore anche la risposta `200` con `error` (vedi le trappole). Reducer e middleware si aggiungono allo store.
- **`getArtistTracks(name)`:** `search?q=<nome senza accenti>` (`removeAccents`); `transformResponse` tiene i brani con `artist.name` uguale al nome (senza badare alle maiuscole), li ordina per `rank` decrescente e li passa da `toTrack`; restituisce `{ picture, tracks }`, con la foto da 1000 px del primo brano. Hook `useGetArtistTracksQuery`.
- **Le pagine leggono `currentData`, non `data`:** passando da un artista all'altro `data` tiene quello di prima finché arriva il nuovo, `currentData` è solo dell'argomento di adesso.
- **`getAlbum(id)`:** `album/<id>`, passato da `toAlbumDetail`. Hook `useGetAlbumQuery` (extra).

### `persistence.ts` e `store.ts`
- **`loadState()`:** legge le voci `liked`, `recent` e `player` del `localStorage` e restituisce `{ liked: { list }, recent: { list }, player }`, con la lista vuota per una voce che manca. Lettura e `JSON.parse` stanno in un `try/catch`, e una voce che non è una lista conta come rovinata: in quei casi restituisce `undefined`, e l'app parte vuota invece di rompersi.
- **Del player si salvano solo `volume`, `isRepeat` e `isShuffle`:** la coda no, perché i link delle anteprime scadono dopo 15 minuti e al refresh il player riparte fermo. `loadState` mette le tre impostazioni sopra lo stato di partenza (`getInitialPlayerState`); se la voce manca valgono quelle di partenza, se un campo ha il tipo sbagliato è un dato rovinato.
- **`saveState(state)`:** riscrive le tre voci, anche lei in un `try/catch` (spazio pieno, navigazione privata).
- **`store.ts`:** `setupStore(preloadedState?)` chiama `configureStore` col reducer unito (`combineReducers`) e il middleware di RTK Query; lo usano l'app (`setupStore(loadState())`) e i test, che si fanno uno store nuovo ciascuno, come nella documentazione di Redux Toolkit. Poi `store.subscribe(() => saveState(store.getState()))`. Si salva a ogni action, compresi i cambi di volume: tre `setItem` di pochi KB costano meno di un controllo su cosa è cambiato, e si ottimizza solo se una misura lo chiede.

## Funzioni e flusso dei dati

```
main.tsx → Provider(store) → ThemeProvider → BrowserRouter → App
App → <Routes> → <Route element={<Layout />}>
Layout
├─ <Sidebar>   logo, NavLink Home e Preferiti (+ Badge con selectLikedCount), <SearchForm>, <ThemeToggle>
├─ <MobileNav> (sotto i 936 px) Navbar: Home, Preferiti, Risultati, <SearchForm>
├─ <main> <Outlet />
│  ├─ /               <Home>           fetchHomeSections se idle; recent.list → <RecentTile>; sezioni → <TrackCard>
│  ├─ /search?q=      <SearchResults>  useSearchParams → useEffect: dispatch(searchSongs(q)), cleanup promise.abort()
│  │                                   results.toSorted(ordine) → <TrackCard>
│  ├─ /preferiti      <Liked>          selectLiked, selectLikedDuration → <PageHeader> + <TrackList>
│  ├─ /artista/:nome  <Artist>         useParams → useGetArtistTracksQuery(nome) → <PageHeader> + <TrackList>
│  ├─ /album/:id      <Album>          useParams → useGetAlbumQuery(id) → <PageHeader> + <TrackList>
│  └─ *               <NotFound>
└─ <Player>    selectCurrentTrack, player → <audio ref> ; dispatch next/previous/togglePlay…
```

### `src/api/deezer.ts`
- **`API_URL`:** l'indirizzo base, scritto una volta; lo usano i thunk e RTK Query.
- **`toTrack(raw: DeezerTrack): Track`**, pura: l'unico punto che legge i nomi dei campi di Deezer (`album.cover_medium`, `artist.name`). Le pagine usano i nostri (`cover`, `artist`). È il ruolo delle classi `Track`, `Album`, `Artist` della BW2.
- **`toAlbumDetail(raw: DeezerAlbum): AlbumDetail`**, pura: dati dell'album (`cover_big`, l'anno da `release_date`, `nb_tracks`, `duration`) e i suoi brani passati da `toTrack`, che hanno già la copertina nel loro `album`.
- **`searchTracks(query, signal): Promise<Track[]>`:** `fetch` di `search?q=` con `URLSearchParams`, `if (!response.ok) throw`, poi `data.map(toTrack)`. La usano `searchSongs` e `fetchHomeSections`.
- **`getFreshPreview(trackId): Promise<string>`:** `track/<id>` e il suo `preview`, per il player.

### `src/utils/sort.ts`
- **`SORTERS`:** la tabella da ordine a funzione di confronto, al posto di un `if` per ordine: `relevance` lascia l'ordine di Deezer (il confronto dà sempre 0, e l'ordinamento è stabile), `title` usa `localeCompare` in italiano, `duration` mette prima il più corto.
- **`SortOrder = keyof typeof SORTERS`:** il tipo nasce dalla tabella (W11-D3), così gli ordini si scrivono in un posto solo.
- **`sortTracks(tracks, order)`**, pura: `tracks.toSorted(SORTERS[order])`; `toSorted` restituisce una copia, così la lista dello store non cambia.

### `src/theme/`
- **`ThemeContext`** (`createContext`) con `{ theme, toggleTheme }`; `useTheme()` lo legge.
- **`ThemeProvider`:** lo stato parte dal valore già scritto su `<html>`; un `useEffect` mette `data-bs-theme` su `<html>` e salva la voce `theme` nel `localStorage`, in un `try/catch`.
- **Tema applicato all'apertura:** in `index.html` uno script di tre righe, prima di React, legge `theme` dal `localStorage` e mette `data-bs-theme` su `<html>`; senza, la pagina nascerebbe scura e passerebbe al chiaro dopo un attimo. Il tema di partenza è lo scuro, come Spotify.

### Componenti
- **`SearchForm`:** un `<form onSubmit>` con un campo controllato (`useState`) e un'etichetta per gli screen reader. Il testo vuoto, dopo `trim`, non fa niente; altrimenti `navigate('/search?q=' + encodeURIComponent(testo))`. Il campo riprende `q` quando si è sulla pagina dei risultati, così sa cosa si è cercato.
- **`PlayButton`:** il play di card, righe e riquadri. Riceve `track`, `queue`, `index` e la classe che ne decide l'aspetto (cerchio verde o triangolo): sul brano corrente fa `togglePlay`, su un altro `playQueue({ queue, index })`. L'etichetta per gli screen reader è «Riproduci <titolo>» o «Metti in pausa <titolo>».
- **`PlayAllButton`:** il play grande delle testate di Preferiti, Artista e Album, «Riproduci tutti»: `playQueue({ queue: tracks, index: 0 })`.
- **`TrackCard`:** riceve `track`, `queue` e `index`. Copertina col `PlayButton` verde, titolo, artista come `Link` a `/artista/<nome>` col `LikeButton` accanto, e nella riga sotto il titolo dell'album come `Link` a `/album/<id>` (extra).
- **`TrackList`:** una tabella, perché ha colonne con l'intestazione. Ogni riga (`TrackRow`, nello stesso file) ha il numero, la copertina con titolo e artista come link, l'album come link, il cuore e la durata. Il brano parte dal play nel numero, come in Spotify: al passaggio del mouse o al focus il numero lascia il posto al triangolo. La riga del brano corrente ha il titolo verde, e mentre suona l'altoparlante al posto del numero.
- **`LikeButton`:** `<button aria-pressed={isLiked}>` con `bi-heart` o `bi-heart-fill` e l'etichetta «Salva nei preferiti: <titolo>» per gli screen reader; `dispatch(toggleLiked(track))`.
- **`LikedBadge`:** il numero dei preferiti, nella sidebar e nella barra mobile; nascosto a zero, letto «3 brani» dagli screen reader.
- **`RecentTile`:** riquadro orizzontale con copertina e titolo; il clic in qualunque punto suona il brano con la coda dei recenti, perché il `::after` del suo play copre tutto il riquadro (la tecnica dello `stretched-link` di Bootstrap), senza annidare un pulsante in un altro.
- **`Liked`:** testata con il conteggio («12 brani, 41 min»), «Riproduci tutti» e «Svuota», che chiede conferma in un `Modal` di react-bootstrap prima di `clearLiked()`; con la lista vuota mostra «Non hai ancora preferiti» e il link alla Home.
- **`SearchResults`:** con `status` `'loading'` `Loading`; `'error'` `Message` con «Riprova» (nuovo `dispatch`); `'ok'` e zero brani l'h1 «Nessun brano trovato per «…»»; altrimenti `SortSelect` e le card ordinate, che sono anche la coda del player. Il numero dei brani trovati sta in una regione `aria-live`.
- **`Artist` e `Album`:** `useParams`, poi l'hook di RTK Query; caricamento, errore con «Riprova» (`refetch`), vuoto. `Album` senza dati mostra l'h1 «Album» col caricamento o l'errore.
- **`ThemeToggle`:** l'icona e l'etichetta del tema in cui porta («Tema chiaro» col sole, «Tema scuro» con la luna); `toggleTheme` dal Context.
- **`Player`:**
  - `const audioRef = useRef<HTMLAudioElement>(null)`; il `src` dell'`<audio>` è l'anteprima del brano corrente, o il link nuovo se è già stato chiesto. Un `useEffect` su `isPlaying` e `src` chiama `play()` o `pause()`; senza link mette in pausa, perché togliere `src` non ferma un file già caricato. Un altro effetto sincronizza `volume`;
  - eventi dell'`<audio>`: `onTimeUpdate` aggiorna `currentTime` (stato locale), `onLoadedMetadata` la durata, `onEnded` chiama `next()`. «Ripeti» è l'attributo `loop={isRepeat}`: il brano riparte da solo, e `onEnded` non arriva;
  - `onError`: la prima volta per quel brano chiede `getFreshPreview(track.id)` e mette il link nuovo, che riparte; la seconda segna il brano come non disponibile. Un `useRef` ricorda per quale brano si è già riprovato;
  - «Anteprima non disponibile» è un valore derivato (link vuoto, o secondo errore), non uno stato in più; un effetto aspetta 3 secondi e chiama `next()`, e se intanto cambia brano il timer si annulla;
  - avanzamento e volume sono `<input type="range">`: cliccabili, trascinabili e usabili da tastiera senza codice in più (nella BW2 erano `div` con gli eventi del puntatore). La parte piena la disegna il CSS da una variabile `--fill`;
  - il pulsante del volume azzera e ripristina il volume di prima, tenuto in un `useRef`; se l'app riparte col volume salvato a zero, il ripristino usa `DEFAULT_VOLUME`;
  - la copertina ha `srcset`: quella da 56 px sugli schermi normali, quella da 250 sugli schermi densi dei telefoni, dove 56 px sgranano. Lo stesso nelle righe di `TrackList`, mostrate a 40 px;
  - `play()` restituisce una promessa: il rifiuto arriva quando un brano nuovo interrompe il caricamento (`AbortError`, come nella BW2) o la sorgente non va, e quella la gestisce `onError`; quindi si ignora.
- **`PageHeader`:** la testata grande di Preferiti, Artista e Album: immagine (foto, copertina o il riquadro dei preferiti), tipo («Playlist», «Artista», «Album»), titolo enorme e riga dei dettagli.
- **`Message`:** il testo del vuoto o dell'errore e, se riceve `onRetry`, il pulsante «Riprova».

## Test

`npm test` lancia `vitest run` in jsdom. `fetch` è simulato con `vi.spyOn(globalThis, 'fetch')` (W10-D4, in `test/fetch.ts`), quindi i test non chiamano il proxy; i brani finti (`test/tracks.ts`) hanno la forma vera delle risposte di Deezer. Ogni test si fa uno store nuovo con `setupStore()`. Sono gli 11 della soluzione del docente, divisi per file, più tre test extra sul `Player`; il 9, il 10 e l'11 hanno due casi ciascuno, quindi `npm test` ne conta 17:

| File | Cosa prova |
|---|---|
| `store/liked-slice.test.ts` | 1. `toggleLiked` aggiunge il brano intero in testa e al secondo colpo lo toglie; 2. `selectLikedCount` e `selectLikedDuration` su tre brani |
| `store/recent-slice.test.ts` | 3. `playQueue` mette il brano in testa ai recenti, senza doppioni, al massimo 8 |
| `store/player-slice.test.ts` | 4. `playQueue` imposta coda, indice e `isPlaying`; 5. `next` e `previous` si fermano ai capi; 6. con la riproduzione casuale `next` non ripete il brano corrente (`Math.random` simulato) |
| `store/persistence.test.ts` | 7. `saveState` scrive solo `liked`, `recent` e `player`; `loadState` li rilegge, e del player tornano volume, ripeti e casuale ma non la coda; 8. con JSON rovinato `loadState` restituisce `undefined` |
| `store/search-slice.test.ts` | 9. `searchSongs`: risposta ok → `status: 'ok'` coi brani; HTTP 500 → `'error'` |
| `pages/SearchResults.test.tsx` (`MemoryRouter` su `/search?q=queen`) | 10. «Risultati per queen», le card, l'ordinamento per titolo e durata, «Nessun brano trovato» con `data: []` |
| `App.test.tsx` (con `Provider`, `ThemeProvider` e `MemoryRouter`) | 11. il cuore di una card aggiorna il badge della sidebar e la pagina Preferiti; un indirizzo che non esiste mostra la 404, col titolo della scheda «Pagina non trovata» |
| `layout/Player.test.tsx` (extra; `play` e `pause` dell'`<audio>` simulati, perché jsdom non suona) | un link scaduto si rinnova con `track/<id>` una volta sola, e al secondo errore compare «Anteprima non disponibile»; se `track/<id>` dà l'anteprima vuota, l'avviso; un brano senza anteprima resta fermo e dopo 3 secondi (orologio finto, `vi.useFakeTimers`) passa al successivo |

- **Verifica a ogni step:** `npm run lint && npm test && npm run build`, tutto verde.
- **Alla fine:** prova nel browser a 360, 935, 936 e 1440 px, senza errori in console; un brano dei preferiti suonato dopo più di 15 minuti (rinnovo dell'anteprima); axe senza errori nei due temi; Lighthouse in modalità mobile, coi numeri nel README.

## Backlog a step

Prima gli step del minimo, nell'ordine dei livelli della consegna, poi gli extra.

| Step | Livello | Compito | Stato |
|---|---|---|---|
| 0 | Setup | `bootstrap-icons` e `@fontsource-variable/figtree`; via il template di Vite (hero, contatore, asset, `App.css`, `public/icons.svg`); `<html lang="it">`, titolo «EpiTunesV.2»; token del tema scuro in `index.css`; `types/deezer.ts`, `types/music.ts`, `api/deezer.ts` con `toTrack`; `test/setup.ts` che svuota il `localStorage` | fatto |
| 1 | Base | **Rotte e layout:** `Layout` con `<Outlet />`, `Sidebar` coi link a Home e Preferiti, `NotFound`, scheletri delle viste; test della 404 | fatto |
| 2 | Base | **Home:** `store.ts` e `hooks.ts` (arrivano con la prima slice: uno store senza reducer dà un avviso), `home-slice.ts` con `fetchHomeSections`, `TrackCard` senza player né cuore, tre sezioni | fatto |
| 3 | Base | **Ricerca:** `SearchForm` nel layout, `search-slice.ts` con `searchSongs`, `SearchResults` con «Risultati per …» e l'annullamento della ricerca vecchia; test 9 | fatto |
| 4 | Base | **Preferiti:** `liked-slice.ts` coi selettori, `LikeButton` nelle card, pagina `Liked` con `TrackList`; test 1 e 2 | fatto |
| 5 | Intermedio | **Persistenza e badge:** `persistence.ts`, `preloadedState` e `subscribe`; `Badge` accanto a Preferiti; test 7 e 8 | fatto |
| 6 | Intermedio | **Ordinamento, vuoti e 404:** `sort.ts` e `SortSelect`; `Message` per «Nessun brano trovato» ed errori con «Riprova»; test 10 | fatto |
| 7 | Intermedio | **Responsive:** `MobileNav` sotto i 936 px (Home, Preferiti, Risultati, ricerca), sidebar nascosta, player compatto | fatto |
| 8 | Avanzato | **Player:** `player-slice.ts`, `Player` con `useRef` sull'`<audio>`, coda, precedente e successivo, passaggio automatico, play/pausa, avanzamento, volume, ripeti; rinnovo dell'anteprima scaduta; card e righe collegate; test 4 e 5 | fatto |
| 9 | Avanzato | **Ascoltati di recente:** `recent-slice.ts` con `extraReducers` su `playQueue`, `RecentTile` in cima alla Home, voce `recent` nel `localStorage`; test 3 | fatto |
| 10 | Avanzato | **Artista:** `deezer-api.ts` con RTK Query, reducer e middleware nello store; pagina `Artist` con `PageHeader`; nome dell'artista come link in card e righe; «Nessun brano trovato» | fatto |
| 11 | Extra | **Riproduzione casuale:** `toggleShuffle` e `next` casuale; test 6 | fatto |
| 12 | Extra | **Album:** `getAlbum` in RTK Query, pagina `Album`, titolo dell'album come link | fatto |
| 13 | Extra | **Tema chiaro/scuro:** `ThemeContext`, `ThemeProvider`, `ThemeToggle`, script in `index.html`, token del tema chiaro | fatto |
| 14 | Extra | **Test completi e consegna:** test 11 su `App`; prova alle quattro larghezze, axe nei due temi, Lighthouse; README articolato; checklist della consegna spuntata voce per voce; via la voce «Livello del corso» dalle Decisioni tecniche | fatto |
| 15 | Extra | **Ritocchi dopo la consegna:** test del `Player`; titolo della scheda per pagina (`PageTitle`); volume, ripeti e casuale salvati; `srcset` sulle miniature; `robots.txt`; lo spinner di `Loading` da `<div>` a `<span>`, perché stava dentro un `<p>` | fatto |

## Requisiti della consegna → dove sono coperti

| Requisito | Dove |
|---|---|
| `Layout` con `<Outlet />`, rotte Home, Risultati, Preferiti | `App`, `Layout` (Step 1) |
| Sidebar con Home e Preferiti | `Sidebar` |
| Home con più sezioni | `home-slice.ts`, `HOME_SECTIONS`, `Home` |
| Ricerca su `/search?q=`, `SearchResults` con `useSearchParams` e `searchSongs` | `SearchForm`, `SearchResults`, `search-slice.ts` |
| Cuore che aggiunge e toglie; `likedSlice` col brano intero | `LikeButton`, `liked-slice.ts` |
| `loadState` in `preloadedState`, `saveState` in `subscribe`, voci `liked` e `recent` (più `player`) | `persistence.ts`, `store.ts` |
| Badge dei preferiti | `Sidebar`, `MobileNav`, `selectLikedCount` |
| Ordinamento dei risultati | `sort.ts`, `SortSelect` |
| Nessun risultato e 404 | `Message`, `NotFound` |
| Sidebar sopra i 936 px, barra in alto sotto | `Layout.css`, `MobileNav` |
| Player: coda, precedente, successivo, passaggio automatico, play/pausa, avanzamento, volume, ripeti | `player-slice.ts`, `Player` |
| «Ascoltati di recente» con `extraReducers` | `recent-slice.ts` |
| Pagina Artista con RTK Query | `deezer-api.ts`, `Artist` |
| Almeno 3 test (11 con gli extra) | vedi «Test» |
| Extra: casuale, Album, tema con Context, TypeScript | Step 11-13; TypeScript dal primo file |

## Utilizzo AI

Ausilio di Claude Code, sistema di memoria e database personale; ogni step segue lo stesso giro, come nella settimana 10.

1. **Prima di scrivere:** una volta per sessione si rileggono le regole di scrittura del codice nel database privato (`~/Dev/0-Memoria/note/generale/regole-scrittura-codice.md`): «Nomi nel codice», «Logica», «Pagine web» e la checklist finale. Poi questo documento e il [Design system](Design%20system.md), per la parte dello step.
2. **Scrittura:** Code scrive i file dello step e i loro test. Quando uno step ha parti indipendenti può dividerle fra più agenti; ogni agente riceve le regole di scrittura e i file che gli toccano, mai tutto il progetto. Dopo ogni step, oltre a lint, test e build, le pagine nuove si guardano nel browser (puppeteer su Chrome) a 1440 e 360 px.
3. **Pulizia, con un agente dedicato:** finito lo step, un agente che non ha scritto il codice lo rilegge e lo porta alla forma più compatta, senza cambiare il comportamento:
   - toglie ripetizioni, variabili di passaggio, `if` annidati (meglio le uscite anticipate) e codice morto;
   - usa destrutturazione, `?.`, `??`, `map` e `filter`, e tabelle al posto delle catene di `if`;
   - controlla i tipi: espliciti nelle firme e negli export, inferiti dentro; niente `any`;
   - mantiene un'istruzione per riga, il commento di una riga in testa a ogni blocco e il CSS annidato come il JSX: compatto, non schiacciato. Se compattare e leggibilità tirano in direzioni diverse, vince la leggibilità;
   - controlla i nomi (`camelCase`, `PascalCase`, `UPPER_SNAKE_CASE` per le costanti del modulo, `handle…` e `on…`, booleani come domande);
   - lo stesso vale per gli snippet di codice nei documenti di `docs/`.
4. **Verifica:** dopo la pulizia `npm run lint && npm test && npm run build` deve tornare verde. Se un test si rompe, la modifica dell'agente si scarta.
5. **Controllo e conferma di Luca:** Luca controlla il lavoro di ogni agente e ogni modifica al codice: legge il diff dello step e quello della pulizia, e una modifica resta solo dopo la sua conferma. Il commit è uno solo, alla fine, e lo fa lui.

# EpiTunesV.2 — lo Spotify della Build Week, in React e Redux

App in React ispirata a Spotify. Si cercano brani, si salvano nei preferiti, si ascoltano le anteprime di 30 secondi
da un player con la coda, e si aprono le pagine di artisti e album. Preferiti, ascolti recenti e tema restano dopo il refresh.
I brani arrivano dal proxy di Deezer di EPICODE, senza chiave.

È EpiTunes, lo Spotify della Build Week 2 (Team 3, in JavaScript), rifatto da solo in React, con lo stato in Redux
(Redux Toolkit ed RTK Query) e tutto il codice in TypeScript. La grafica segue lo Spotify vero: cornice nera, tre pannelli
arrotondati, un solo accento verde, titoli enormi nelle testate. C'è anche un tema chiaro.

Progetto della settimana 11 del master EPICODE (W11-D5): Redux Toolkit, `createAsyncThunk`, `extraReducers`,
RTK Query, persistenza nel `localStorage`, React Router, TypeScript, test con Vitest.

---

## ▶️ Avvio

Serve Node 20.19 o più recente (lo chiede Vite 8). Non serve nessuna chiave.

```bash
npm i
npm run dev      # sviluppo, su http://localhost:5173
npm test         # test automatici (Vitest)
npm run lint     # controllo del codice (Oxlint)
npm run build    # controllo dei tipi (tsc) e versione da pubblicare, in dist/
npm run preview  # prova della build
```

`npm run build` lancia prima `tsc -b`: un errore di tipo ferma la build.

---

## 📋 Piano d'azione

Il lavoro è andato per step, nell'ordine dei livelli della consegna. A ogni step: il codice, i suoi test, lint, test e build
verdi, e le pagine guardate nel browser a 1440 e 360 px. Un agente di pulizia, che non aveva scritto il codice, lo ha
riletto e reso più compatto senza cambiarne il comportamento. Luca ha controllato il lavoro di ogni agente e confermato
ogni modifica al codice prima che restasse. Progetto, design e confronto con la BW2 stanno in [`docs/`](docs/).

| Step | Livello | Cosa |
|---|---|---|
| 0 | Setup | Icone e font, via il template di Vite, token del tema scuro, tipi di Deezer, `toTrack` |
| 1 | Base | Rotte dentro `Layout` con `<Outlet />`, sidebar, 404 |
| 2 | Base | Home: store, `fetchHomeSections` con `createAsyncThunk`, card, tre sezioni |
| 3 | Base | Ricerca: form nel layout, `searchSongs`, annullamento della ricerca vecchia |
| 4 | Base | Preferiti: `likedSlice` coi selettori, cuore, pagina con la tabella e «Svuota» |
| 5 | Intermedio | `loadState` e `saveState`, badge dei preferiti |
| 6 | Intermedio | Ordinamento dei risultati, «Nessun brano trovato», errori con «Riprova» |
| 7 | Intermedio | Responsive: barra in alto sotto i 936 px |
| 8 | Avanzato | Player: coda, precedente, successivo, play/pausa, avanzamento, volume, ripeti, rinnovo dell'anteprima scaduta |
| 9 | Avanzato | «Ascoltati di recente» con `extraReducers` su `playQueue` |
| 10 | Avanzato | Pagina Artista con RTK Query |
| 11 | Extra | Riproduzione casuale |
| 12 | Extra | Pagina Album |
| 13 | Extra | Tema chiaro/scuro con un Context |
| 14 | Extra | Test completi, accessibilità, Lighthouse, questo README |
| 15 | Extra | Test del player, titolo della scheda per pagina, impostazioni del player salvate, miniature nitide, `robots.txt` |

---

## 🗂️ Struttura dei file

| Percorso | Cosa contiene |
|---|---|
| `docs/Istruzioni progetto.md` | La consegna, con la checklist spuntata |
| `docs/Progettazione.md` | Scelte tecniche, API e trappole, rotte, store, funzioni, test, backlog |
| `docs/Design system.md` | Colori dei due temi coi contrasti, icone, font, layout, viste, testi, accessibilità |
| `docs/Refactor.md` | Che cosa cambia dalla BW2 in JavaScript a questa app, col codice di prima e di adesso |
| `index.html` | `lang="it"`, titolo, e lo script che applica il tema salvato prima di React |
| `src/main.tsx` | CSS di Bootstrap, icone, font, `index.css`; `Provider`, `ThemeProvider`, `BrowserRouter` |
| `src/App.tsx` | Le rotte, tutte dentro `Layout` |
| `src/index.css` | Token del design system (due temi), basi, focus, pulsanti comuni |
| `src/api/deezer.ts` | Indirizzo del proxy, traduzione da Deezer ai nostri tipi, ricerca, anteprima nuova |
| `src/store/` | Store, hook tipizzati, persistenza, le cinque fette, RTK Query |
| `src/theme/` | Context del tema e il suo provider |
| `src/types/` | Tipi delle risposte di Deezer e tipi dell'app |
| `src/data/` | Nome dell'app, sezioni della Home, voci della navigazione |
| `src/utils/` | Formati di durata e numero di brani, ordinamento, indirizzi di artista e album |
| `src/layout/` | `Layout`, `Brand`, `Sidebar`, `MobileNav`, `Player` |
| `src/pages/` | Le viste e la testata comune `PageHeader` |
| `src/components/` | Card, tabella dei brani, riquadri dei recenti, pulsanti play e cuore, badge, ricerca, ordinamento, tema, titolo della scheda, caricamento, messaggi |
| `src/**/*.test.ts(x)` e `src/test/` | I test accanto al file che provano; `fetch` finto e brani finti |

Ogni componente ha il suo CSS accanto, annidato come il JSX. Le dipendenze vanno in una direzione sola:
pagine e layout → componenti → store, api, utils e tipi.

---

## 🧭 Rotte

| Rotta | Vista |
|---|---|
| `/` | Home: saluto secondo l'ora, «Ascoltati di recente», tre sezioni (Rock classico, Pop, Italiana) |
| `/search?q=…` | Risultati, ordinabili per rilevanza, titolo o durata; senza `q` invita a cercare |
| `/preferiti` | La playlist dei preferiti: conteggio, durata totale, «Riproduci tutti», «Svuota» |
| `/artista/:nome` | Foto e brani popolari dell'artista, es. `/artista/Pink%20Floyd` |
| `/album/:id` | Copertina, dettagli e brani dell'album, es. `/album/915785` |
| tutto il resto | 404 con «Torna alla Home» |

Il logo e la voce «Home» portano tutti e due a `/`: la rotta è una. Un album che non esiste (`/album/abc`) non è una 404:
la rotta è valida, quindi la vista mostra l'errore con «Riprova».

---

## 🗃️ Store

```
store
├─ liked      { list: Track[] }                       salvata in localStorage (voce «liked»)
├─ recent     { list: Track[] }                       salvata in localStorage (voce «recent»)
├─ player     { queue, index, isPlaying, isRepeat, isShuffle, volume }
├─ search     { query, results, status, error }
├─ home       { sections, status, error }
└─ deezerApi  cache di RTK Query (artisti e album)
```

- **Nello store va quello che leggono più componenti:** il brano corrente lo leggono player, card e righe; i preferiti il cuore,
  il badge e la pagina. Il secondo che avanza (4 volte al secondo) resta nello stato locale del `Player`; l'ordinamento dei
  risultati in quello di `SearchResults`.
- **Una action, due fette:** `playQueue` è del player, e `recentSlice` la ascolta in `extraReducers` per mettere il brano
  in testa ai recenti, senza doppioni, al massimo 8.
- **`RequestStatus`** è `'idle' | 'loading' | 'error' | 'ok'`: un valore solo al posto di `isLoading` più `error`, che
  potrebbero contraddirsi.
- **Persistenza:** `setupStore(loadState())` parte dai dati salvati, `store.subscribe(() => saveState(...))` li riscrive.
  Con dati rovinati, o senza `localStorage`, l'app parte vuota invece di rompersi.

```ts
// src/store/recent-slice.ts (estratto)
extraReducers: (builder) => {
  builder.addCase(playQueue, (state, action) => {
    const { queue, index } = action.payload
    const track = queue[index]
    state.list = [track, ...state.list.filter(({ id }) => id !== track.id)].slice(0, MAX_RECENT)
  })
},
```

---

## ⚛️ Componenti e funzioni

| Nome | Dove | Cosa fa |
|---|---|---|
| `Layout` | `layout/` | Griglia su fondo nero: sidebar, contenuto (l'unica parte che scorre), player; sotto i 936 px barra in alto |
| `Sidebar`, `MobileNav` | `layout/` | Marchio, Home, Preferiti col badge, ricerca, tema; la barra mobile ha anche «Risultati» |
| `Player` | `layout/` | `<audio>` con `useRef`: comandi, avanzamento, volume e muto, ripeti, casuale, rinnovo dell'anteprima scaduta |
| `PageHeader` | `pages/` | Testata grande di Preferiti, Artista e Album, col titolo enorme e la tinta della vista |
| `Home`, `SearchResults`, `Liked`, `Artist`, `Album`, `NotFound` | `pages/` | Le viste |
| `TrackCard` | `components/` | Copertina col play verde, titolo, artista e album come link, cuore |
| `TrackList` | `components/` | Tabella delle righe numerate; il numero diventa il play al passaggio, la riga corrente è verde |
| `RecentTile` | `components/` | Riquadro dei recenti: il clic in qualunque punto suona il brano |
| `PlayButton`, `PlayAllButton` | `components/` | Il play di un brano con la sua lista come coda; «Riproduci tutti» delle testate |
| `LikeButton`, `LikedBadge` | `components/` | Il cuore con `aria-pressed`; il numero dei preferiti |
| `SearchForm`, `SortSelect` | `components/` | Ricerca all'invio verso `/search?q=`; «Ordina per» |
| `ThemeToggle` | `components/` | Tema chiaro o scuro, dal Context |
| `PageTitle` | `components/` | Il titolo della scheda del browser, pagina per pagina |
| `Loading`, `Message` | `components/` | Spinner annunciato come stato; testo del vuoto o dell'errore con «Riprova» |
| `toTrack`, `toAlbumDetail` | `api/deezer.ts` | L'unico punto che conosce i nomi dei campi di Deezer |
| `searchTracks`, `getFreshPreview` | `api/deezer.ts` | Ricerca annullabile; link nuovo di un'anteprima scaduta |
| `searchSongs`, `fetchHomeSections` | `store/` | Thunk con `createAsyncThunk`; la Home parte solo se le sezioni mancano (`condition`) |
| `useGetArtistTracksQuery`, `useGetAlbumQuery` | `store/deezer-api.ts` | RTK Query, con la cache |
| `loadState`, `saveState` | `store/persistence.ts` | Lettura e scrittura del `localStorage`, nel `try/catch` |
| `sortTracks` | `utils/sort.ts` | Copia ordinata con `toSorted`, da una tabella di confronti |
| `formatDuration`, `formatTotalDuration`, `formatTrackCount` | `utils/format.ts` | «3:32», «1 h 13 min», «12 brani» |

La ricerca vecchia si annulla nel cleanup dell'effetto, e un'azione annullata non diventa un errore:

```tsx
// src/pages/SearchResults.tsx (estratto)
useEffect(() => {
  if (!query) return
  const promise = dispatch(searchSongs(query))
  return () => promise.abort()
}, [dispatch, query])
```

---

## 🌐 API

Proxy di Deezer di EPICODE, `https://striveschool-api.herokuapp.com/api/deezer/`, senza chiave:

| Uso | Chiamata |
|---|---|
| Ricerca e sezioni della Home | `GET search?q=<testo>` |
| Brani di un artista (RTK Query) | `GET search?q=<nome>`, tenendo solo i brani di quell'artista |
| Album (RTK Query) | `GET album/<id>` |
| Anteprima nuova | `GET track/<id>` |

**Trappole trovate provando il proxy il 18/12/2026**, e come le gestisce l'app:

- **Le anteprime scadono dopo 15 minuti** (`exp=` nell'indirizzo), e alcune ricerche le danno già scadute. Quando l'`<audio>`
  va in errore, il player chiede `track/<id>`, mette il link nuovo e riprova, una volta per brano. Se fallisce ancora,
  scrive «Anteprima non disponibile» e dopo 3 secondi passa al brano dopo. Senza questo, i preferiti salvati non suonerebbero.
- **Le lettere accentate rompono il proxy:** `måneskin` o `città` rispondono `500`. `removeAccents` le toglie prima della
  chiamata (`normalize('NFD')`), e Deezer trova lo stesso.
- **`q=artist:"Queen"` non filtra:** per la pagina Artista si cerca il nome e si tengono i brani con `artist.name` uguale.
- **Un album che non esiste risponde `200`,** con `{ error }` nel corpo: `validateStatus` in `fetchBaseQuery` lo tratta
  come errore.
- **Un brano tolto da Deezer ha `preview: ""`,** anche chiedendo `track/<id>`: il player lo salta senza chiamate.
- **Limite di 30 chiamate al minuto:** la Home ne fa 3 una volta sola, RTK Query tiene in cache artisti e album già visti.
  Oltre il limite il proxy risponde `429`, e la vista mostra l'errore con «Riprova».

---

## 🎨 Design

Dettagli in [`docs/Design system.md`](docs/Design%20system.md).

- **Direzione «Spotify fedele»:** cornice nera, pannelli `#121212` arrotondati di 8 px, un solo accento, il verde `#1ED760`,
  per quello che suona e quello che è attivo. Il marchio (un vinile verde) e il font sono nostri: Figtree, libero e simile
  a quello di Spotify, in locale.
- **Testate** coi titoli enormi e la tinta della vista che sfuma: viola per i Preferiti, grigio per l'Album, la foto
  per l'Artista, con un velo nero che tiene leggibile il nome anche sulle foto chiare.
- **Tema chiaro** (extra): stessi ruoli, altri valori. Il verde di Spotify sul bianco non si legge (1,92:1), quindi lì resta
  solo come fondo dei pulsanti, e testi e icone verdi diventano `#117A37`.
- **Icone:** Bootstrap Icons, sempre `aria-hidden`; il nome lo porta l'etichetta del pulsante.
- **Responsive:** da 936 px sidebar a sinistra; sotto, barra in alto con Home, Preferiti e Risultati, colonna Album della
  tabella nascosta, testate con l'immagine sopra il titolo, player compatto con la barra di avanzamento sul bordo.

## 🧩 CSS

- I colori, le misure, gli spazi, i raggi e le durate sono token su `:root` in `index.css`. Il tema chiaro ridefinisce solo
  i colori, sotto `:root[data-bs-theme='light']`. Le variabili di Bootstrap puntano ai token, così `Form`, `Modal` e `Navbar`
  prendono i colori dell'app.
- Ogni componente ha il suo `.css` accanto, con l'annidamento nativo che segue il JSX e le classi BEM. Gli stati (passaggio
  del mouse, riga corrente) stanno dentro l'elemento che cambia (`.track-card:hover &`).
- I cursori del player sono `<input type="range">`: la parte piena la disegna un gradiente da una variabile `--fill`, il
  pallino compare solo al passaggio o al focus.
- Con `prefers-reduced-motion` la durata delle transizioni va a zero.

## ♿ Accessibilità

- Un solo h1 per vista, titoli in ordine; `<nav>`, `<main>`, `<footer>` per le zone; `lang="it"`.
- Il play è un `<button>`, artista e album sono link. La card non è un link intero, perché ha dentro più comandi.
- Cuore, casuale e ripeti hanno `aria-pressed`; casuale e ripeti accesi hanno anche il puntino sotto, così il verde non è
  l'unico segnale. La voce attiva della navigazione ha `aria-current`.
- Avanzamento e volume si usano da tastiera; l'avanzamento ha `aria-valuetext` in parole («0:12 di 0:30»).
- Il numero dei risultati e «Anteprima non disponibile» stanno in regioni `aria-live`.
- Focus visibile su tutto; il play delle card compare anche col focus, non solo col mouse; senza mouse resta sempre visibile.
- Bersagli di almeno 24 px; contrasti calcolati per i due temi (tabelle nel Design system).

---

## ✅ Riepilogo requisiti

**Base**
- [x] Rotte Home, Risultati di ricerca e Preferiti dentro un `Layout` con `<Outlet />`
- [x] Sidebar con i link a Home e Preferiti
- [x] Home con più sezioni di brani
- [x] Il form di ricerca porta su `/search?q=`
- [x] `SearchResults` legge `q` con `useSearchParams` e avvia `searchSongs`
- [x] Cuore che aggiunge e toglie un preferito
- [x] `likedSlice` salva il brano intero e la pagina Preferiti lo mostra

**Intermedia**
- [x] `loadState` in `preloadedState` e `saveState` in `store.subscribe` (voci `liked` e `recent`)
- [x] Badge col numero di preferiti
- [x] Ordinamento dei risultati
- [x] Messaggio «Nessun brano trovato» in ricerca e pagina artista
- [x] Pagina 404
- [x] Sotto i 936 px barra in alto al posto della sidebar

**Avanzata**
- [x] Player con coda, Precedente/Successivo e passaggio automatico al brano dopo
- [x] Play/pausa, barra di avanzamento cliccabile, volume, ripeti
- [x] «Ascoltati di recente» con `extraReducers`
- [x] Pagina Artista con RTK Query
- [x] Almeno 3 test (sono gli 11 della soluzione)

**Extra**
- [x] Riproduzione casuale
- [x] Pagina Album
- [x] Tema chiaro/scuro con un Context, salvato e applicato già all'apertura
- [x] TypeScript, dal primo file

---

## ✨ Oltre la consegna

| Cosa | Dove |
|---|---|
| Rinnovo delle anteprime scadute, così i preferiti salvati suonano anche il giorno dopo | `Player`, `getFreshPreview` |
| Ricerca con le lettere accentate, che il proxy rifiuta | `removeAccents` |
| «Svuota» chiede conferma in un `Modal`, perché non si torna indietro | `Liked` |
| Saluto della Home secondo l'ora, come Spotify | `Home` |
| Muto che ripristina il volume di prima | `Player` |
| Volume, ripeti e casuale ricordati dopo il refresh | `persistence.ts` |
| Titolo della scheda per pagina («Preferiti · EpiTunesV.2») | `PageTitle` |
| Riquadri dei recenti cliccabili in qualunque punto | `RecentTile` |

---

## ✔️ Verifica

- **Test:** `npm test` → 17 test in 8 file, tutti verdi. Sono gli 11 della soluzione del docente (il 9, il 10 e l'11 hanno
  due casi ciascuno): preferiti, selettori, recenti, player con coda, capi e casuale (`Math.random` simulato), persistenza e
  dati rovinati, ricerca ok e in errore, pagina dei risultati con l'ordinamento e il vuoto, app intera col cuore che
  aggiorna badge e Preferiti, 404. Più tre test extra sul componente `Player`: il link scaduto rinnovato una volta sola,
  l'anteprima che Deezer non ha più, il brano senza anteprima saltato dopo 3 secondi (orologio finto). `fetch` è simulato
  con `vi.spyOn` (W10-D4): i test non chiamano il proxy.
- **Lint e build:** `npm run lint` senza avvisi; `npm run build` riuscita, col controllo dei tipi.
- **axe 4.10** (WCAG 2.2 AA e buone pratiche): 0 violazioni su Home coi recenti, risultati, ricerca senza brani, Preferiti,
  Artista, Album e 404, nei due temi, a 360 e a 1440 px: 28 prove, senza scorrimento orizzontale e senza errori in console.
  La prima passata ne aveva trovate due, corrette: «Ordina per» col grigio di Bootstrap invece del nostro token, e un h2
  mancante fra il titolo della pagina e quelli delle card.
- **Player nel browser vero** (Chrome con puppeteer): un link firmato male (come uno scaduto) viene rinnovato con
  `track/<id>` e il brano suona; un brano senza anteprima mostra il messaggio, resta in pausa e dopo 3 secondi passa al dopo.
- **Lighthouse 12.6** (mobile, sulla build):

  | Pagina | Prestazioni | Accessibilità | Buone pratiche | SEO | LCP | CLS |
  |---|---|---|---|---|---|---|
  | Home | 79 | 100 | 100 | 100 | 4,7 s | 0,006 |
  | Risultati di «queen» | 81 | 100 | 100 | 100 | 4,4 s | 0 |
  | Album | 83 | 100 | 100 | 100 | 4,0 s | 0,006 |

  L'LCP è la prima copertina, che arriva dopo una catena: JavaScript, poi la risposta del proxy (50 KB per 25 brani, anche
  quando la Home ne mostra 6), poi l'immagine. Sulla rete lenta simulata il 73% del tempo è attesa del proxy, che non
  controlliamo. Togliere `loading="lazy"` dalle card ha cambiato l'LCP di 0,1-0,2 s, dentro l'oscillazione fra due misure,
  quindi è rimasto. La prima misura dava 92 alla SEO, per il `robots.txt` che mancava, e 96 alle buone pratiche
  dell'Album, per le miniature da 56 px della tracklist, sgranate sugli schermi densi: ora c'è `public/robots.txt`, e
  `srcset` fa scegliere al browser la copertina da 250 px solo dove serve. Il proxy accetta 30 chiamate al minuto: fra
  una misura e l'altra serve una pausa, o risponde `429` e la pagina resta vuota.

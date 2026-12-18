# Progetto settimana 11 – Spotify in Redux

Settimana XI, week project (W11-D5), 18/12/2026. Ultimo progetto settimanale del modulo front end.

## Obiettivo

Un'applicazione React ispirata a Spotify, con lo stato gestito da **Redux** (Redux Toolkit ed RTK Query). È lo Spotify della Build Week 2 rifatto in React: riassume l'intero percorso React, e si può usare tutto quello visto nel corso che serve.

Il progetto cresce in quattro livelli: **base**, **intermedio**, **avanzato** ed **extra**. Questo progetto è scritto **in TypeScript** dal primo file: la consegna lo mette fra gli extra e chiede di sceglierlo all'inizio, non a metà.

## API

- Proxy di Deezer: `https://striveschool-api.herokuapp.com/api/deezer/`
  - `search?q=<testo>`: ricerca dei brani (è l'endpoint della soluzione del docente);
  - `artist/<id>` e `album/<id>`: artista e album (verificati il 18/12/2026, rispondono senza chiave).
- Ogni brano ha `preview`, l'anteprima audio di 30 secondi che usa il player.
- La chiave di RapidAPI non dovrebbe servire. Va aggiunta solo se il proxy risponde con un errore di autorizzazione, in questi header:

  ```js
  { 'X-RapidAPI-Host': 'deezerdevs-deezer.p.rapidapi.com', 'X-RapidAPI-Key': rapidApiKey }
  ```

  La chiave starebbe nel `.env` (escluso da git), letta con `import.meta.env`.
- Si può usare un'altra API musicale, purché si sappiano gestire autenticazione, chiamate ed errori.

## Funzionalità dell'applicazione completa

| Area | Cosa fa | Argomenti del corso |
| --- | --- | --- |
| Home | Tre sezioni di brani (categorie a scelta: rock, pop…) e la riga «Ascoltati di recente» | componenti, `.map()` e `key` (W9), `createAsyncThunk` (W11-D2) |
| Ricerca | Il form (sidebar o barra mobile) porta su `/search?q=…`; la pagina `SearchResults` legge `q`, avvia la ricerca e annulla quella precedente; ordinamento per rilevanza, titolo o durata | input controllati (W9-D3), `useSearchParams` e `useNavigate` (W10-D3), `useEffect` con cleanup (W10-D2), `toSorted` |
| Preferiti | Cuore su ogni brano; pagina `/preferiti` con conteggio, durata totale, «Riproduci tutti» e «Svuota»; badge nella sidebar | slice con selettori (W11-D1), valori derivati |
| Persistenza | Preferiti e recenti sopravvivono al refresh (`localStorage`) | `preloadedState`, `store.subscribe`, `try/catch` |
| Artista | Clic sul nome dell'artista → `/artista/:nome` con i suoi brani | `useParams` (W10-D3), RTK Query (W11-D2) |
| Player | Coda della lista da cui parte il brano, Precedente/Successivo, passaggio automatico al brano dopo, ripeti, play/pausa, barra di avanzamento cliccabile, volume | `useRef` sull'elemento `<audio>`, eventi del DOM, una action che aggiorna due slice (`playQueue` → `player` e `recent`) |
| Responsive | Sotto i 936 px la sidebar sparisce e compare una barra con navigazione e ricerca | React Bootstrap (W9-D2) |
| Test | 11 test: reducer, ricerca, preferiti, persistenza, player | Vitest + Testing Library, `vi.spyOn(fetch)` (W10-D4) |

## Versione base

**Rotte e layout**

- React Router con un `Layout` comune (sidebar, player) e `<Outlet />` per il contenuto.
- Tre rotte: Home (`/`), Risultati di ricerca (`/search?q=…`), Preferiti (`/preferiti`).
- La sidebar ha i link a Home e Preferiti; più link possono portare alla Home (logo e voce «Home»), ma la rotta è una.

**Home**

- Più sezioni di brani per categoria, a scelta (rock classico, pop…).

**Ricerca**

- Il form di ricerca, nel layout comune, all'invio porta su `/search?q=<testo>`.
- `SearchResults` legge `q` con `useSearchParams` e avvia `searchSongs`.
- La pagina mostra i brani trovati (es. «Risultati per Pink Floyd») con le card dei brani.

**Preferiti**

- Un cuore (o un pulsante, un'icona «+»: a scelta) su ogni brano lo aggiunge ai preferiti e mostra che è stato aggiunto (cuore pieno).
- Un secondo clic lo toglie.
- `likedSlice` salva il **brano intero**, e la pagina Preferiti lo mostra.

## Versione intermedia

**Persistenza in `localStorage`**

- `loadState` legge il `localStorage` e lo passa allo store come `preloadedState`; `saveState`, chiamata in `store.subscribe`, ci riscrive le parti da conservare.
- All'apertura dell'app si ritrovano subito i dati salvati.
- Nel `localStorage` ci sono almeno due voci: `liked` (preferiti) e `recent` (ascoltati di recente). Se si fa il tema, anche il tema.

**Badge**

- Nella sidebar, accanto a «Preferiti», il numero dei preferiti.

**Ordinamento dei risultati**

- Un controllo nella pagina dei risultati (select o pulsanti) per ordinare: per rilevanza, titolo, durata, o altri criteri a scelta.

**Nessun risultato e pagina 404**

- Un messaggio chiaro quando la ricerca non trova brani, e lo stesso nella pagina artista.
- Una pagina 404 per gli indirizzi che non esistono.

**Responsive**

- Su schermi larghi la sidebar a sinistra, con navigazione e ricerca.
- Sotto i 936 px la sidebar sparisce e compare una barra in alto con le voci Home, Preferiti e Risultati di ricerca, e la ricerca.

## Versione avanzata

**Player**

- Mostra il brano in riproduzione: copertina, titolo, artista, durata e barra di avanzamento.
- Play/pausa, Precedente e Successivo nella coda, cioè la lista da cui è partito il brano.
- Alla fine di un brano parte da solo quello dopo.
- Slider del volume e ripeti.
- Si comporta come il player della Build Week. Si può usare una libreria per il player, purché la si sappia spiegare.

**Ascoltati di recente**

- Ogni brano avviato nel player entra in «Ascoltati di recente», con `extraReducers`: la stessa action `playQueue` aggiorna `player` e `recent`.
- La lista resta dopo il refresh (voce `recent` del `localStorage`).

**Pagina Artista**

- Il nome dell'artista nelle card (home, risultati, preferiti) è un link a `/artista/:nome`.
- La pagina prende i brani dell'artista con **RTK Query**, e se non ce ne sono lo dice.

**Test**

- Almeno 3 test.

**Rotte, in tutto:** Home, Risultati di ricerca, Preferiti, Artista, 404 e, con l'extra, Album.

## Extra

- Riproduzione casuale (il pulsante shuffle è già nel player).
- Pagina Album: dal nome dell'album si apre la sua pagina, con dettagli e brani.
- Tema chiaro/scuro con un Context, salvato nel `localStorage` e applicato già all'apertura.
- Conversione a TypeScript (W11-D4): qui fatta dall'inizio.
- Test completi: fino agli 11 della soluzione (reducer, ricerca, preferiti, persistenza, player).

## Indicazioni generali

- **Grafica:** il riferimento è Spotify vero, non la demo del docente. I colori sono liberi, ma struttura e sensazione devono richiamare Spotify. Si possono riprendere le soluzioni grafiche della Build Week 2.
- **Link finti:** login e gli altri link in alto della demo non vanno fatti; contano solo le parti descritte qui.
- **Librerie:** si possono usare, come farebbe un front ender junior, ma bisogna capirle.
- **Codice:** ogni riga va capita e saputa spiegare, come davanti a un team leader che chiede «perché così?».
- **Dubbi:** il tutor Claudio, anche per i test.

## Dove le fonti non coincidono

Il testo nasce dal PDF del docente (W11-D5) e da tre trascrizioni della spiegazione a voce. Dove dicono cose diverse vale il PDF:

- la rotta dell'artista è `/artista/:nome` (il nome, non un id);
- il tema chiaro/scuro e la pagina Album sono extra; a voce il tema è citato anche nella versione intermedia, e si può fare prima;
- i test sono un requisito avanzato (almeno 3); a voce il docente li ha chiamati «extra degli extra».

## Checklist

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
- [x] Messaggio «nessun brano trovato» in ricerca e pagina artista
- [x] Pagina 404
- [x] Sotto i 936 px barra in alto al posto della sidebar

**Avanzata**

- [x] Player con coda, Precedente/Successivo e passaggio automatico al brano dopo
- [x] Play/pausa, barra di avanzamento cliccabile, volume, ripeti
- [x] «Ascoltati di recente» con `extraReducers`
- [x] Pagina Artista con RTK Query
- [x] Almeno 3 test

**Extra**

- [x] Riproduzione casuale
- [x] Pagina Album
- [x] Tema chiaro/scuro con Context
- [x] TypeScript

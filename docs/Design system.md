# Design system: EpiTunesV.2 (Progetto settimana 11, EPICODE)

Le scelte di design dell'app: direzione, colori, icone, font, spazi, layout, viste, testi, movimento e accessibilità. Le scelte tecniche stanno in [Progettazione.md](Progettazione.md), la consegna in [Istruzioni progetto.md](Istruzioni%20progetto.md).

**Decisioni di Luca (18/12/2026).** Direzione «Spotify fedele», nome EpiTunesV.2, backlog completo fino agli extra.

## Idea

La consegna chiede che struttura e sensazione richiamino Spotify vero, non la demo del docente. Per questo EpiTunesV.2 riprende la sua interfaccia desktop:
- **la cornice:** fondo nero, con sopra tre pannelli dagli angoli arrotondati (sidebar, contenuto, player);
- **i colori:** grigi quasi neri e un solo accento, il verde, che segna quello che suona e quello che è attivo;
- **la gerarchia:** titoli enormi nelle testate, card che si illuminano al passaggio e il pulsante play verde che sale dalla copertina.

Rispetto a EpiTunes della BW2 sparisce il giallo Epicode: il verde, che là stava solo sul play, diventa l'unico accento.

**Cosa non si copia:** il logo di Spotify, il suo font (Spotify Mix, proprietario) e i suoi testi. EpiTunesV.2 ha un marchio suo e un font libero simile; di Spotify riprende layout, proporzioni e comportamenti.

L'app ha due temi: lo **scuro**, quello di partenza perché è quello di Spotify, e un **chiaro** (extra), che Spotify non ha e che qui segue le stesse regole.

## Scelte UI

### Colori

I colori sono token su `:root`, ridefiniti per il tema chiaro sotto `[data-bs-theme="light"]`. I nomi dicono il ruolo, non il colore. Il contrasto è calcolato con la formula WCAG: il testo supera 4,5:1, icone e contorni dei controlli 3:1.

**Tema scuro** (di partenza, i valori di Spotify):

| Token | Valore | Uso | Contrasto |
|---|---|---|---|
| `--color-frame` | `#000000` | cornice dietro ai pannelli, player | — |
| `--color-base` | `#121212` | fondo dei pannelli (sidebar e contenuto) | — |
| `--color-highlight` | `#1F1F1F` | card al passaggio del mouse | — |
| `--color-elevated` | `#2A2A2A` | campo di ricerca, riga al passaggio, riquadri dei recenti, menu | — |
| `--color-elevated-hover` | `#3E3E3E` | riquadri dei recenti al passaggio | — |
| `--color-text` | `#FFFFFF` | testo e icone principali | 18,73 sul base; 14,35 sull'elevated |
| `--color-text-subdued` | `#B3B3B3` | artisti, dettagli, intestazioni delle colonne, icone a riposo | 8,93 sul base; 6,85 sull'elevated; 5,10 sull'elevated-hover |
| `--color-border` | `#7C7C7C` | contorno del campo, binario dei cursori | 4,49 sul base; 3,44 sull'elevated; 5,03 sulla cornice |
| `--color-accent` | `#1ED760` | pulsante play, cuore pieno, comandi attivi, brano in riproduzione, cursori riempiti | 9,76 sul base; 7,48 sull'elevated; 10,94 sulla cornice |
| `--color-accent-hover` | `#3BE477` | pulsante play al passaggio | — |
| `--color-on-accent` | `#000000` | icona dentro il pulsante play verde, testo del badge | 10,94 sul verde |
| `--color-negative` | `#F3727F` | testo dei messaggi d'errore | 6,71 sul base |

**Tema chiaro** (extra):

| Token | Valore | Contrasto |
|---|---|---|
| `--color-frame` | `#F3F3F3` | — |
| `--color-base` | `#FFFFFF` | — |
| `--color-highlight` | `#F3F3F3` | — |
| `--color-elevated` | `#E8E8E8` | — |
| `--color-elevated-hover` | `#DCDCDC` | — |
| `--color-text` | `#121212` | 18,73 sul base; 15,29 sull'elevated; 13,66 sull'elevated-hover |
| `--color-text-subdued` | `#5E5E5E` | 6,48 sul base; 5,29 sull'elevated; 4,73 sull'elevated-hover |
| `--color-border` | `#878787` | 3,59 sul base; 3,24 sulla cornice |
| `--color-accent` | `#1ED760` | resta il fondo del pulsante play e del badge, con l'icona nera sopra (10,94) |
| `--color-accent-text` | `#117A37` | il verde come testo o icona sul chiaro: cuore pieno, comandi attivi, titolo del brano in riproduzione; 5,44 sul base, 4,90 sulla cornice, 4,44 sull'elevated |
| `--color-negative` | `#C8303F` | 5,32 sul base |

- **Il verde chiaro di Spotify sul bianco non si legge** (1,92:1): nel tema chiaro resta solo come fondo pieno, con il nero sopra, e il verde scuro `--color-accent-text` fa il resto. Nel tema scuro `--color-accent-text` vale `--color-accent`.
- **Il velo dell'artista copre tutta la foto:** il primo, solo dal 60% in basso, lasciava il nome bianco quasi invisibile sulla foto chiara dei Pink Floyd (provato nel browser).
- **Il verde non è mai l'unico segnale:** il cuore pieno cambia forma (da `bi-heart` a `bi-heart-fill`), i comandi attivi hanno il puntino sotto e `aria-pressed`, il brano in riproduzione ha l'icona dell'altoparlante al posto del numero.
- **Bootstrap:** il tema sta in `data-bs-theme` su `<html>`, come lo usa Bootstrap 5.3; `--bs-body-bg`, `--bs-body-color`, `--bs-secondary-color` e `--bs-border-color` puntano ai token, così `Form`, `Modal` e `Navbar` prendono i colori dell'app.

**Testate colorate.** Spotify colora la testata delle pagine col colore della copertina. Qui ogni vista ha una sua tinta fissa, che sfuma nel fondo verso il basso (`linear-gradient(var(--header-tint), var(--color-base))`):

| Vista | Scuro: tinta e testo | Chiaro: tinta e testo |
|---|---|---|
| Preferiti | `#5038A0`, testo bianco (8,70) | `#C4B5E8`, testo `#121212` (9,92) |
| Album | `#535353`, testo bianco (7,69) | `#B8B8B8`, testo `#121212` (9,44) |
| Artista | la foto dell'artista, con un velo nero su tutta la foto (35% in alto, 75% in basso) e un'ombra leggera sul titolo, testo bianco; senza foto, fondo nero | la stessa: la foto resta scura in tutti e due i temi |

Il riquadro dei Preferiti, nella testata, è quello di Spotify: un gradiente da `#450AF5` a `#C4EFD9` (135°) con un cuore bianco al centro (8,03 sul viola, almeno 3 per tutta l'icona).

### Icone

Bootstrap Icons (`bootstrap-icons`), come font: `<i className="bi bi-heart" aria-hidden="true">`. Prendono il colore del testo (`currentColor`). Sono sempre `aria-hidden`: il nome lo porta l'etichetta del pulsante o il testo accanto. Tutti i nomi sono controllati nella versione 1.13.2.

| Dove | Icona |
|---|---|
| Home (link, attivo / non attivo) | `bi-house-fill` / `bi-house` |
| Ricerca | `bi-search` |
| Preferiti (link e riquadro) | `bi-heart-fill` |
| Cuore di un brano, salvato / non salvato | `bi-heart-fill` (verde) / `bi-heart` |
| Play e pausa del player | `bi-play-circle-fill` / `bi-pause-circle-fill` |
| Play di card, righe e testate | `bi-play-fill` / `bi-pause-fill`, dentro il cerchio verde |
| Precedente, successivo | `bi-skip-start-fill`, `bi-skip-end-fill` |
| Casuale, ripeti | `bi-shuffle`, `bi-repeat` |
| Volume (alto, basso, muto) | `bi-volume-up`, `bi-volume-down`, `bi-volume-mute` |
| Brano in riproduzione nelle righe | `bi-volume-up`, verde, al posto del numero |
| Durata (intestazione delle righe) | `bi-clock` |
| Copertina mancante | `bi-music-note-beamed` |
| Marchio | `bi-vinyl-fill` |
| Tema scuro / chiaro | `bi-moon-stars` / `bi-sun` |
| Svuota | `bi-trash3` |
| Errore, Riprova | `bi-exclamation-circle`, `bi-arrow-clockwise` |

### Tipografia

- **Font:** Figtree Variable, in locale con `@fontsource-variable/figtree` (5.3.1), solo il sottoinsieme latino e `font-display: swap`; ripiego `system-ui, sans-serif`. È un grottesco geometrico libero, dello stesso genere di Spotify Mix e del Circular che Spotify usava prima, con i pesi da 300 a 900 in un file.
- **Scala** (in rem, su 16 px):

| Uso | Dimensione | Peso |
|---|---|---|
| Didascalie: tipo di pagina («Playlist»), intestazioni delle colonne, durata | 0,75 / 0,875 | 400 |
| Testo, artisti nelle card | 0,875 | 400 |
| Titolo di card e righe, voci della sidebar | 1 | 600 / 700 |
| Titoli di sezione (h2) | 1,5 | 700 |
| Titolo della testata (h1) | `clamp(2rem, 7vw, 6rem)` | 900, spaziatura −0,04 em |

- **Il titolo enorme** delle testate (Preferiti, artista, album) è l'elemento riconoscibile di Spotify: grande, nerissimo, stretto.
- **Cifre tabellari** (`font-variant-numeric: tabular-nums`) su durate, numeri delle righe e tempi del player, così le colonne restano allineate.
- **Una riga sola** per titoli e artisti di card, righe e player, con i puntini (`text-overflow: ellipsis`); il titolo intero va nell'attributo `title`.
- **Interlinea:** 1,5 nel testo, 1 nei titoli grandi.

### Spazi, forme, griglia

- **Spazi:** `--space-1` … `--space-8` = 4, 8, 12, 16, 24, 32, 48, 64 px.
- **Raggi:**
  - 8 px (`--radius-panel`): i tre pannelli, il riquadro dei Preferiti, i `Modal`;
  - 6 px (`--radius-card`): card, riquadri dei recenti, copertine grandi;
  - 4 px (`--radius-small`): copertine piccole e righe al passaggio;
  - 50% per le foto degli artisti e i pulsanti tondi, 500 px (`--radius-pill`) per il campo di ricerca e i pulsanti di testo.
- **Ombre:** una sola, sotto il pulsante play delle card (`0 8px 8px rgb(0 0 0 / 0.3)`) e sotto le copertine grandi delle testate (`0 4px 60px rgb(0 0 0 / 0.5)`).
- **Griglia delle card:** `grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr))`, come Spotify, che ne mette quante ne stanno; i riquadri dei recenti `minmax(16rem, 1fr)`.

### Layout

**Da 936 px** (la soglia della consegna), tre zone su fondo nero con 8 px di spazio fra l'una e l'altra:

```
┌───────────────────────────────────────────────────────────────────────┐
│ ┌────────────────┐ ┌────────────────────────────────────────────────┐ │
│ │ ◉ EpiTunesV.2  │ │                                                │ │
│ │                │ │                                                │ │
│ │ ⌂ Home         │ │             <Outlet />: la vista               │ │
│ │ ♥ Preferiti (3)│ │             (scorre solo lei)                  │ │
│ │                │ │                                                │ │
│ │ [⌕ Cosa vuoi   │ │                                                │ │
│ │    ascoltare?] │ │                                                │ │
│ │                │ │                                                │ │
│ │ ☾ Tema         │ │                                                │ │
│ └────────────────┘ └────────────────────────────────────────────────┘ │
│ ▣ Titolo      ♥      ⤮  ⏮  ( ▶ )  ⏭  ↻              🔊 ━━━━━━○──    │
│   Artista            0:12 ━━━━━━━━━○──────────── 0:30                 │
└───────────────────────────────────────────────────────────────────────┘
  sidebar 280 px          contenuto, il resto            player 72 px
```

- Sidebar e contenuto sono pannelli `--color-base` col raggio di 8 px; il player sta direttamente sulla cornice nera, come in Spotify.
- La pagina non scorre: scorre solo il pannello del contenuto (`overflow-y: auto`), così sidebar e player restano sempre al loro posto. È la stessa griglia della BW2 (`grid-template-areas`), con i pannelli staccati.

**Sotto i 936 px** la sidebar sparisce e il contenuto prende tutta la larghezza:

```
┌──────────────────────────┐
│ ◉ EpiTunesV.2         ☾  │  MobileNav (Navbar di react-bootstrap)
│  ⌂       ♥(3)       ⌕    │
│ Home  Preferiti Risultati│
│ [⌕ Cosa vuoi ascoltare?] │
├──────────────────────────┤
│                          │
│   la vista, a tutta      │
│   larghezza              │
│                          │
├──────────────────────────┤
│━━━━━━━━━━○───────────────│  avanzamento, sottile, sul bordo
│ ▣ Titolo · Artista ⏮ ▶ ⏭ │  player compatto, 64 px
└──────────────────────────┘
```

- **MobileNav:** prima riga il marchio e il tema; seconda le tre voci della consegna, icona sopra e nome sotto, una accanto all'altra (stanno in 360 px senza menu a scomparsa); terza il campo di ricerca.
- **Player compatto:** copertina da 48 px, titolo e artista su due righe, precedente, play/pausa e successivo; il cuore si nasconde. Casuale, ripeti e volume si nascondono: sul telefono il volume lo fanno i tasti del dispositivo. La barra di avanzamento diventa una linea di 4 px sul bordo alto del player, che resta un `<input type="range">` e si può toccare.

### Movimento

Pochi movimenti, tutti presi da Spotify e tutti brevi:
- **Card:** al passaggio del mouse il fondo passa a `--color-highlight` in 200 ms, e il pulsante play sale di 8 px e compare (`opacity` e `transform`, 200 ms). Sui dispositivi senza mouse (`@media (hover: none)`) il pulsante resta sempre visibile.
- **Righe:** al passaggio il fondo passa a `--color-elevated`, e il numero lascia il posto al triangolo del play.
- **Pulsanti tondi:** al passaggio crescono del 4% (`scale(1.04)`), e il play verde passa a `--color-accent-hover`.
- **Cursori:** il pallino compare solo al passaggio o al focus, e la parte piena diventa verde: a riposo è bianca.
- **Con `prefers-reduced-motion: reduce`** spariscono le transizioni: i cambi avvengono di colpo, e il play delle card compare senza salire.

## Scelte UX

### Viste

#### Sidebar (da 936 px)

- In alto il **marchio**: `bi-vinyl-fill` verde e «EpiTunesV.2» in peso 900. È il link alla Home.
- **Navigazione:** «Home» e «Preferiti» come `NavLink`. La voce attiva è bianca con l'icona piena, le altre `--color-text-subdued`. Accanto a Preferiti il **badge** col numero, un `Badge` a pillola verde col numero nero, nascosto quando i preferiti sono zero. Per gli screen reader la voce si legge «Preferiti, 3 brani».
- Il **campo di ricerca**, una pillola `--color-elevated` con `bi-search` dentro e il segnaposto «Cosa vuoi ascoltare?». L'invio porta ai risultati.
- In fondo il pulsante del **tema**: l'icona del tema in cui porta (il sole nel tema scuro, la luna nel chiaro).

#### Home

- **Saluto,** h1: «Buongiorno», «Buon pomeriggio» o «Buonasera», secondo l'ora, come in Spotify.
- **Ascoltati di recente:** fino a 8 riquadri orizzontali, `--color-elevated`, ognuno con la copertina da 64 px e il titolo in grassetto. Al passaggio compare il play verde a destra. La sezione non c'è finché non si è ascoltato niente.
- **Tre sezioni,** ognuna con il titolo (h2) e 6 card: Rock classico, Pop, Italiana.
- **Card:** copertina quadrata (6 px di raggio), sotto il titolo (una riga) e l'artista (`--color-text-subdued`, link alla sua pagina); il cuore a destra dell'artista; sotto, più piccolo, il titolo dell'album (link alla sua pagina); il play verde da 48 px in basso a destra sulla copertina.

```
Telefono                          Desktop
┌─────────────────────────┐       ┌──────────────────────────────────────────────┐
│ Buonasera               │       │ Buonasera                                    │
│ ┌──────────┐┌──────────┐│       │ ┌──────────────┐┌──────────────┐┌─────────┐  │
│ │▣ Bohemian││▣ Beggin' ││       │ │▣ Bohemian R. ││▣ Beggin'     ││▣ Levita…│  │
│ └──────────┘└──────────┘│       │ └──────────────┘└──────────────┘└─────────┘  │
│ Rock classico           │       │ Rock classico                                │
│ ┌────────┐ ┌────────┐   │       │ ┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐┌────┐│
│ │  ▣   ▶ │ │  ▣   ▶ │   │       │ │  ▣  ▶││  ▣   ││  ▣   ││  ▣   ││  ▣   ││ ▣  ││
│ │Bohemian│ │Don't…  │   │       │ │Bohem…││Don't…││Under…││We wi…││Someb…││Ano…││
│ │Queen  ♡│ │Queen  ♥│   │       │ │Queen♡││Queen♥││Queen♡││Queen♡││Queen♡││Que…││
│ └────────┘ └────────┘   │       │ └──────┘└──────┘└──────┘└──────┘└──────┘└────┘│
│ …                       │       │ Pop · Italiana …                             │
└─────────────────────────┘       └──────────────────────────────────────────────┘
```

#### Risultati di ricerca

- h1 «Risultati per «queen»»; a destra, sulla stessa riga, il select «Ordina per» con Rilevanza, Titolo e Durata.
- Le card, nella stessa griglia della Home.
- **Stati:**

| Stato | Cosa si vede |
|---|---|
| Senza `q` | h1 «Cerca», testo «Cerca un brano, un artista o un album.» |
| Caricamento | spinner e «Cerco «queen»…» |
| Nessun brano | h1 «Nessun brano trovato per «xqzwv»», testo «Controlla l'ortografia o prova con altre parole.» |
| Errore | `bi-exclamation-circle` e «La ricerca non ha risposto.», col pulsante «Riprova» |

#### Preferiti

- **Testata** (`PageHeader`) sulla tinta viola: a sinistra il riquadro dei Preferiti (232 px da 936, 160 sotto); a destra «Playlist», il titolo enorme «Preferiti» e «12 brani, 41 min». Sotto i 936 px l'immagine sta sopra i testi, così il titolo ha tutta la larghezza; vale per le tre testate.
- **Azioni,** sotto: il play verde da 56 px («Riproduci tutti»), poi il pulsante di testo «Svuota» con `bi-trash3`, che apre un `Modal`: «Svuotare i preferiti? Tutti i 12 brani verranno tolti.», con «Annulla» e «Svuota».
- **Elenco** (`TrackList`): intestazione `#`, Titolo, Album, durata (`bi-clock`); ogni riga ha il numero, la copertina da 40 px con titolo e artista, l'album, il cuore e la durata. Sotto i 936 px resta il numero, la copertina con titolo e artista, il cuore.
- **Vuoto:** «Non hai ancora preferiti. Tocca il cuore di un brano per salvarlo qui.» e il link «Vai alla Home».

```
┌───────────────────────────────────────────────────────────┐
│  ┌────────┐  Playlist                                     │  tinta viola
│  │   ♥    │  Preferiti                                    │  che sfuma
│  └────────┘  12 brani, 41 min                             │
│  ( ▶ )  🗑 Svuota                                          │
│  #  Titolo                      Album              ◷      │
│  1  ▣ Bohemian Rhapsody         A Night at the…  ♥  5:55  │
│     Queen                                                 │
│  2  ▣ Beggin'                   Chosen           ♥  3:31  │
└───────────────────────────────────────────────────────────┘
```

#### Artista

- **Testata** con la foto grande dell'artista a tutto il pannello e il velo nero in basso; sopra, «Artista» e il nome enorme.
- **Azioni:** il play verde, che suona tutti i brani dall'inizio.
- h2 «Brani popolari» e la `TrackList`, ordinata per popolarità (`rank`).
- **Stati:** caricamento, errore con «Riprova», e «Nessun brano trovato per «…»» se nessun brano è di quell'artista.

#### Album (extra)

- **Testata** sulla tinta grigia: la copertina da 232 px con l'ombra, «Album», il titolo enorme, e la riga «Queen · 1975 · 12 brani, 43 min» (l'artista è un link).
- **Azioni:** play verde, poi l'elenco con i numeri di traccia.

#### 404

- h1 «Questa pagina non esiste», testo «L'indirizzo non corrisponde a nessuna pagina di EpiTunesV.2.» e il pulsante a pillola «Torna alla Home».

#### Player

- **Sinistra:** copertina da 56 px, titolo (link all'album) e artista (link alla sua pagina), il cuore.
- **Centro:** casuale, precedente, play/pausa (il cerchio bianco da 32 px, come Spotify), successivo, ripeti; sotto, il tempo trascorso, la barra di avanzamento e la durata dell'anteprima (sempre circa 0:30).
- **Destra:** l'icona del volume (pulsante: azzera e ripristina) e la barra del volume.
- **Comandi attivi:** casuale e ripeti accesi sono verdi, con un puntino verde sotto, e hanno `aria-pressed="true"`.
- **Prima del primo brano** il player mostra i comandi spenti (`disabled`) e nessun titolo.
- **Anteprima non disponibile:** sotto il titolo, per 3 secondi, «Anteprima non disponibile», poi il brano dopo.

### Testi

Tutti i testi dell'interfaccia sono in italiano, con la maiuscola solo all'inizio e verbi attivi; un'azione ha lo stesso nome in tutto il flusso.

| Dove | Testo |
|---|---|
| Marchio | EpiTunesV.2 |
| Sidebar e barra mobile | Home · Preferiti · Risultati (solo nella barra mobile) · Tema chiaro / Tema scuro (per gli screen reader) |
| Campo di ricerca (etichetta e segnaposto) | Cerca brani · Cosa vuoi ascoltare? |
| Home | Buongiorno / Buon pomeriggio / Buonasera · Ascoltati di recente · Rock classico · Pop · Italiana |
| Risultati | Risultati per «…» · Ordina per · Rilevanza · Titolo · Durata · Cerco «…»… · Nessun brano trovato per «…» · Controlla l'ortografia o prova con altre parole. · La ricerca non ha risposto. |
| Preferiti | Playlist · Preferiti · 12 brani, 41 min · Riproduci tutti · Svuota · Svuotare i preferiti? · Tutti i 12 brani verranno tolti. · Annulla · Non hai ancora preferiti. Tocca il cuore di un brano per salvarlo qui. · Vai alla Home |
| Artista | Artista · Brani popolari · Nessun brano trovato per «…» |
| Album | Album · Queen · 1975 · 12 brani, 43 min |
| Elenco | # · Titolo · Album · Durata (per gli screen reader) |
| Cuore (per gli screen reader) | Salva nei preferiti: <titolo> (con `aria-pressed`) |
| Play di card e righe (per gli screen reader) | Riproduci <titolo> · Metti in pausa <titolo> |
| Player | Casuale · Precedente · Riproduci / Pausa · Successivo · Ripeti · Avanzamento · Volume · Muto · Anteprima non disponibile |
| Errori | Riprova · Il servizio musicale non risponde. Riprova tra poco. (limite di chiamate o rete) |
| 404 | Questa pagina non esiste · L'indirizzo non corrisponde a nessuna pagina di EpiTunesV.2. · Torna alla Home |
| Titolo della scheda | EpiTunesV.2 (Home) · Cerca · Risultati per «…» · Preferiti · <artista> · <album> di <artista> · Album (mentre carica) · Pagina non trovata; dopo ognuno, tranne la Home, «· EpiTunesV.2», dove il punto in mezzo compare davvero |

(Nella tabella il punto in mezzo separa testi diversi; nell'interfaccia non compare.)

### Accessibilità

- **Contrasti:** quelli delle tabelle dei colori, nei due temi; verificati con axe alla fine.
- **Struttura:** un solo h1 per vista (il saluto nella Home, il titolo della testata nelle altre), h2 per le sezioni; `<nav>` per sidebar e barra mobile, `<main>` per il contenuto, `<footer>` per il player; `lang="it"`. I titoli dei brani, spesso in inglese, non hanno `lang`: cambiano lingua a ogni brano, e non la conosciamo.
- **Pulsanti e link:** il play è un `<button>`, l'artista e l'album sono `<a>` (`Link`), perché portano a un'altra pagina. La card non è un link intero, perché ha dentro tre comandi diversi.
- **Stato dei comandi:** cuore, casuale e ripeti hanno `aria-pressed`. La voce attiva della navigazione ha `aria-current="page"`, che `NavLink` mette da solo.
- **Cursori:** avanzamento e volume sono `<input type="range">` con `aria-label` («Avanzamento», «Volume») e, per l'avanzamento, `aria-valuetext` in parole («0:12 di 0:30»). Si usano con le frecce della tastiera senza codice in più.
- **Focus:** `outline` di 2 px in `--color-text` a 2 px di distanza, su tutto quello che si raggiunge col tasto Tab. L'anello azzurro di Bootstrap si toglie. Il play delle card, nascosto a riposo, compare anche col focus (`:focus-within` sulla card), non solo col mouse.
- **Bersagli:** almeno 24 × 24 px (WCAG 2.5.8): cuori e comandi del player 32 px, play delle card 48, play delle testate 56.
- **Immagini:** copertine e foto hanno `alt=""`, perché il titolo o il nome sono scritti accanto; `width` e `height` sempre, così la pagina non salta mentre arrivano.
- **Annunci:** il messaggio «Anteprima non disponibile» e il numero di risultati stanno in una regione `aria-live="polite"`.
- **Movimento:** solo transizioni brevi, che si fermano con `prefers-reduced-motion`; niente parte da solo.

## Dove sta nel codice

- `src/index.css`:
  - in testa l'indice delle sezioni;
  - i token su `:root` (colori del tema scuro, spazi, raggi, tipografia, durate) e il blocco `[data-bs-theme="light"]` con i colori del tema chiaro;
  - le variabili di Bootstrap collegate ai token; le basi; il focus.
- `src/layout/Layout.css`: la griglia a tre zone e la soglia dei 936 px.
- I `.css` accanto ai componenti usano solo i token e sono annidati come il JSX.
- `src/pages/PageHeader.tsx` + `.css`: la testata grande e le tinte delle viste (`--header-tint`).
- `src/main.tsx` importa, in ordine, il CSS di Bootstrap, quello di Bootstrap Icons, il font e poi `index.css`, che così vince su Bootstrap.

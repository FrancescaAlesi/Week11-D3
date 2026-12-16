# 📚 La mia libreria (Mini-libreria)

Applicazione web per gestire una libreria personale, cercare libri tramite l'API pubblica di **Open Library**, aggiungerne di nuovi manualmente (in formato cartaceo o digitale) e salvare i dati nel browser tramite `localStorage`.

Progetto sviluppato durante la **Settimana 7** e ripreso durante la **Settimana 11 (giorno 3)** come esercizio di refactoring da JavaScript a **TypeScript**.

## ✨ Funzionalità principali

- **Ricerca su Open Library:** barra di ricerca con *debounce* (400 ms) e gestione dell'annullamento delle richieste tramite `AbortController` per cercare titoli o autori e aggiungerli con un clic alla propria libreria.
- **Inserimento manuale:** form con validazione per aggiungere libri **cartacei** o **digitali** (con campo condizionale per la dimensione in MB).
- **Gestione della collezione:** possibilità di segnare i libri come già letti, rimuovere singoli titoli o svuotare l'intera lista, con contatore aggiornato in tempo reale.
- **Persistenza dei dati:** salvataggio automatico nel `localStorage` e ricostruzione delle istanze delle classi (`Libro` e `LibroDigitale`) al caricamento della pagina.
- **Interfaccia responsive:** layout realizzato con **Bootstrap 5**, **Bootstrap Icons** e regole CSS personalizzate.

## 🛠️ Tecnologie e concetti TypeScript utilizzati

- **HTML5 & CSS3** + **Bootstrap 5.3**
- **TypeScript:**
  - Tipi primitivi, *Type Inference* e *Type Assertions* per gli elementi del DOM
  - *Custom Types* (`type`) e *Union Types* (`FormatoLibro`, `AzioneLibro`)
  - *Interfaces* (`LibroData`, `OpenLibraryDoc`, `OpenLibraryResponse`) con proprietà opzionali (`?`)
  - Classi ed ereditarietà (`Libro` e `LibroDigitale`) con metodi statici
  - *Generics* per la tipizzazione delle risposte `fetch` (`getJSON<T>`)
  - Manipolazione sicura del DOM tramite `createElement`, `textContent` e `replaceChildren`

## 📁 Struttura del progetto

```text
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── ts/
│       └── script.ts
├── index.html
├── package.json
├── tsconfig.json
└── README.md

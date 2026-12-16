"use strict";
// Classi
class Libro {
    static contatore = 0;
    id;
    titolo;
    autore;
    anno;
    letto;
    constructor(titolo, autore, anno) {
        this.id = ++Libro.contatore;
        this.titolo = titolo;
        this.autore = autore;
        this.anno = anno;
        this.letto = false;
    }
    segnaComeLetto() {
        this.letto = true;
    }
    formato() {
        return "cartaceo";
    }
    static fromJSON(d) {
        const libro = new Libro(d.titolo, d.autore, d.anno);
        libro.id = d.id;
        libro.letto = d.letto;
        if (d.id > Libro.contatore) {
            Libro.contatore = d.id;
        }
        return libro;
    }
}
class LibroDigitale extends Libro {
    dimensioneMb;
    constructor(titolo, autore, anno, dimensioneMb) {
        super(titolo, autore, anno);
        this.dimensioneMb = dimensioneMb;
    }
    formato() {
        return `digitale (${this.dimensioneMb} MB)`;
    }
    static fromJSON(d) {
        const libro = new LibroDigitale(d.titolo, d.autore, d.anno, d.dimensioneMb ?? 0);
        libro.id = d.id;
        libro.letto = d.letto;
        if (d.id > Libro.contatore) {
            Libro.contatore = d.id;
        }
        return libro;
    }
}
// Stato globale
const STORAGE_KEY = "libri";
let libri = caricaLibri();
let controller;
let timeoutId;
// Funzioni Fetch
async function getJSON(url, opzioni) {
    const r = await fetch(url, opzioni);
    if (!r.ok)
        throw new Error(`HTTP ${r.status}`);
    return r.json();
}
async function cerca(query) {
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    mostraSpinner();
    const url = new URL("https://openlibrary.org/search.json");
    url.searchParams.set("q", query);
    url.searchParams.set("limit", "10");
    try {
        const dati = await getJSON(url, { signal });
        renderRisultati(dati.docs);
    }
    catch (err) {
        const errore = err;
        if (errore.name !== "AbortError") {
            mostraErrore(`Errore durante la ricerca: ${errore.message}`);
        }
    }
    finally {
        if (!signal.aborted) {
            nascondiSpinner();
        }
    }
}
// Rendering & UI
function renderRisultati(docs) {
    const listaRisultati = document.getElementById("risultati");
    const docsFiltrati = docs.filter((d) => d.author_name && d.author_name.length > 0);
    if (docsFiltrati.length === 0) {
        const liVuoto = document.createElement("li");
        liVuoto.className = "list-group-item text-body-secondary fst-italic";
        liVuoto.textContent = "Nessun risultato.";
        listaRisultati.replaceChildren(liVuoto);
        return;
    }
    const righe = docsFiltrati.map((d) => {
        const titolo = d.title ?? "Titolo sconosciuto";
        const autore = d.author_name?.[0] ?? "Autore sconosciuto";
        const anno = d.first_publish_year ? String(d.first_publish_year) : "?";
        const li = document.createElement("li");
        li.className = "list-group-item risultato-item d-flex justify-content-between align-items-center gap-3";
        const divInfo = document.createElement("div");
        const spanTitolo = document.createElement("span");
        spanTitolo.className = "fw-bold d-block";
        spanTitolo.textContent = titolo;
        const divMeta = document.createElement("div");
        divMeta.className = "text-body-secondary small";
        divMeta.textContent = `${autore} — ${anno}`;
        divInfo.append(spanTitolo, divMeta);
        const btnAggiungi = document.createElement("button");
        btnAggiungi.type = "button";
        btnAggiungi.className = "btn btn-success btn-sm";
        btnAggiungi.textContent = "Aggiungi";
        btnAggiungi.dataset.titolo = titolo;
        btnAggiungi.dataset.autore = autore;
        btnAggiungi.dataset.anno = anno;
        li.append(divInfo, btnAggiungi);
        return li;
    });
    listaRisultati.replaceChildren(...righe);
}
function mostraSpinner() {
    const spinner = document.getElementById("spinner");
    const errore = document.getElementById("errore");
    spinner.removeAttribute("hidden");
    errore.setAttribute("hidden", "");
}
function nascondiSpinner() {
    const spinner = document.getElementById("spinner");
    spinner.setAttribute("hidden", "");
}
function mostraErrore(msg) {
    const elErrore = document.getElementById("errore");
    elErrore.textContent = msg;
    elErrore.removeAttribute("hidden");
}
// Local storage
function salvaLibri() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(libri));
}
function caricaLibri() {
    const raw = localStorage.getItem(STORAGE_KEY) ?? "[]";
    const dati = JSON.parse(raw);
    return dati.map((d) => d.dimensioneMb !== undefined
        ? LibroDigitale.fromJSON(d)
        : Libro.fromJSON(d));
}
function renderLibri() {
    const lista = document.getElementById("lista-libri");
    const contatore = document.getElementById("contatore");
    const elementiLibri = libri.map((l) => {
        const li = document.createElement("li");
        li.className = `list-group-item libro-item d-flex justify-content-between align-items-center ${l.letto ? "letto" : ""}`;
        li.dataset.id = String(l.id);
        const divInfo = document.createElement("div");
        const spanTitolo = document.createElement("span");
        spanTitolo.className = "fw-bold";
        spanTitolo.textContent = l.titolo;
        const spanFormato = document.createElement("span");
        spanFormato.className = "badge rounded-pill text-bg-secondary ms-1";
        spanFormato.textContent = l.formato();
        const divMeta = document.createElement("div");
        divMeta.className = "text-body-secondary small";
        divMeta.textContent = `${l.autore} — ${l.anno}`;
        divInfo.append(spanTitolo, spanFormato, divMeta);
        const divAzioni = document.createElement("div");
        divAzioni.className = "azioni d-flex align-items-center gap-2 text-success fw-medium";
        if (l.letto) {
            const spanLetto = document.createElement("span");
            spanLetto.textContent = "✓ letto";
            divAzioni.appendChild(spanLetto);
        }
        else {
            const btnLeggi = document.createElement("button");
            btnLeggi.type = "button";
            btnLeggi.className = "btn btn-outline-success btn-sm";
            btnLeggi.dataset.azione = "leggi";
            btnLeggi.textContent = "Segna come letto";
            divAzioni.appendChild(btnLeggi);
        }
        const btnRimuovi = document.createElement("button");
        btnRimuovi.type = "button";
        btnRimuovi.className = "btn btn-outline-danger btn-sm";
        btnRimuovi.dataset.azione = "rimuovi";
        btnRimuovi.textContent = "Rimuovi";
        divAzioni.appendChild(btnRimuovi);
        li.append(divInfo, divAzioni);
        return li;
    });
    lista.replaceChildren(...elementiLibri);
    contatore.textContent = String(libri.length);
}
// Event listener
const inputCerca = document.getElementById("cerca");
inputCerca.addEventListener("input", (e) => {
    const target = e.target;
    const query = target.value.trim();
    clearTimeout(timeoutId);
    if (query.length < 3) {
        controller?.abort();
        nascondiSpinner();
        document.getElementById("errore").setAttribute("hidden", "");
        document.getElementById("risultati").replaceChildren();
        return;
    }
    timeoutId = window.setTimeout(() => cerca(query), 400);
});
const listaRisultatiEl = document.getElementById("risultati");
listaRisultatiEl.addEventListener("click", (e) => {
    const target = e.target;
    const bottone = target.closest("button[data-titolo]");
    if (!bottone)
        return;
    const titolo = bottone.dataset.titolo ?? "Titolo sconosciuto";
    const autore = bottone.dataset.autore ?? "Autore sconosciuto";
    const anno = Number(bottone.dataset.anno) || 0;
    const nuovoLibro = new Libro(titolo, autore, anno);
    libri.push(nuovoLibro);
    salvaLibri();
    renderLibri();
    bottone.textContent = "✓ Aggiunto";
    bottone.disabled = true;
});
const selectFormato = document.getElementById("formato");
selectFormato.addEventListener("change", (e) => {
    const target = e.target;
    const formatoSelezionato = target.value;
    const campo = document.getElementById("campo-dimensione");
    if (formatoSelezionato === "digitale") {
        campo.removeAttribute("hidden");
    }
    else {
        campo.setAttribute("hidden", "");
    }
});
const formAggiungi = document.getElementById("aggiungi-libro");
formAggiungi.addEventListener("submit", (e) => {
    e.preventDefault();
    const titolo = document.getElementById("titolo").value;
    const autore = document.getElementById("autore").value;
    const anno = parseInt(document.getElementById("anno").value);
    const formato = document.getElementById("formato").value;
    let nuovo;
    if (formato === "digitale") {
        const dim = parseFloat(document.getElementById("dimensione").value) || 0;
        nuovo = new LibroDigitale(titolo, autore, anno, dim);
    }
    else {
        nuovo = new Libro(titolo, autore, anno);
    }
    libri.push(nuovo);
    salvaLibri();
    renderLibri();
    formAggiungi.reset();
    document.getElementById("campo-dimensione").setAttribute("hidden", "");
});
const listaLibriEl = document.getElementById("lista-libri");
listaLibriEl.addEventListener("click", (e) => {
    const target = e.target;
    const bottone = target.closest("[data-azione]");
    if (!bottone)
        return;
    const azione = bottone.dataset.azione;
    const li = bottone.closest("li");
    const id = parseInt(li.dataset.id ?? "0");
    if (azione === "leggi") {
        const libro = libri.find((l) => l.id === id);
        if (libro)
            libro.segnaComeLetto();
    }
    else if (azione === "rimuovi") {
        libri = libri.filter((l) => l.id !== id);
    }
    salvaLibri();
    renderLibri();
});
const btnSvuota = document.getElementById("svuota-tutto");
btnSvuota.addEventListener("click", () => {
    libri = [];
    localStorage.removeItem(STORAGE_KEY);
    renderLibri();
});
// Avvio
renderLibri();

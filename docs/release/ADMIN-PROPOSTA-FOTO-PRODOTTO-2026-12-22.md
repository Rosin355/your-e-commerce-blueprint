# Foto del prodotto · guida per Marco e titolare

**Pubblicato su onlinegarden.it il 22 dicembre 2026.** La modifica riguarda la galleria dei prodotti esistenti nell’Admin. Per le istruzioni attualmente in vigore resta valida la [guida operativa](PDP-DETTAGLI-BOTANICI-2026-12-22.md).

[Apri l’Abelia Pink Bells nell’Admin](https://onlinegarden.it/admin/products/de4dde8d-0878-4df5-8c3a-26155edb3a8c) e vai a «Foto del prodotto» sotto i colori.

## Azioni disponibili

Mostrare la copertina e il nome della pianta come riferimento. Tre righe sempre visibili, ciascuna con icona, titolo e un pulsante verde. Controlli alti almeno 48 px, testo guida da 18 px e comandi da 20 px su desktop. Su telefono i pulsanti possono occupare la riga sotto al titolo, con testo di almeno 16 px. Mantenere il contrasto, le etichette leggibili con tecnologie assistive e la navigazione da tastiera.

| Azione | Destinazione |
| --- | --- |
| Aggiungi foto | Solo galleria |
| Carica foglia | Galleria e Tipologia foglia |
| Carica fiore | Galleria e Dettagli del fiore |

Il pulsante preimposta la destinazione. Dopo la scelta del file mostrare l’anteprima, il testo alternativo e un comando per proseguire al riepilogo. Spiegare in linea eventuali errori di formato, peso o descrizione mancante. Conservare il confronto e la conferma esplicita per l’invio.

## Limiti e verifiche per lo sviluppo

- Ogni aggiunta deve partire senza foto precedente selezionata. Annullare la scelta del file non deve predisporre alcuna rimozione. Separare le azioni di sostituzione e rimozione in «Gestisci le foto esistenti» con anteprima e conferma esplicita.
- Se il dettaglio esiste, mostrare la miniatura e offrire la gestione del dettaglio, evitando duplicati. Mantenere le protezioni per foto di variante e ultima immagine.
- Conservare testi alternativi, associazioni dei dettagli, libreria, limiti dei file, permessi, controlli delle versioni e ricevute. Non trasferire ad altri prodotti modifiche di testi alternativi condivisi.
- Prima della pubblicazione verificare con dati simulati il percorso completo, inclusi annullamento, rete interrotta e conflitti, e mostrare l’anteprima al titolare.

## Guida alla galleria

Da un prodotto esistente collegato a Shopify, sotto i colori, individuare «Foto del prodotto». Le righe di Galleria, Foglia e Fiore hanno un pulsante per il file e uno per la propria Biblioteca (le ultime 30 foto disponibili dell’operatore). La copertina resta invariata quando si aggiunge una foto. Gli interventi su immagini presenti hanno comandi distinti. Se esiste già un dettaglio, la riga propone la sostituzione. Le foto di variante restano protette. Le rimozioni richiedono un’azione esplicita nella gestione delle foto esistenti.

Dopo la scelta, verificare l’anteprima e il testo alternativo. «Carica e confronta» salva il file in biblioteca prima di associare la foto al prodotto. Per un file riutilizzato con lo stesso testo si passa al confronto senza caricarlo di nuovo. Il cambio di destinazione o del testo richiede una copia, così il file condiviso rimane invariato. Se il browser non può leggere la foto dalla CDN Shopify come JPEG o PNG entro 5 MB, usare il file originale. Solo «Invia aggiornamenti a Shopify» conferma la modifica del prodotto. Annullare il confronto lascia i file caricati in biblioteca.

### Per lo sviluppo

- Riutilizzati il percorso di caricamento, il controllo dei permessi, la versione prodotto, il confronto di sessione e la conferma Shopify. Il modulo dei prodotti nuovi conserva la propria interfaccia. Nessuna modifica delle API, dei permessi o dello schema.
- Verificati in Chromium locale con API simulate i tre caricamenti, le due modalità della biblioteca, i file non validi, annullamento, sostituzione, protezioni dell’ultima immagine e delle varianti, rilettura del confronto, conflitti di versione e sola lettura. Controllo tipi mirato con dipendenze esterne simulate. Aggiornata la suite Playwright di consegna senza eseguire qui l’intera applicazione.
- Per tornare alla UI precedente ripristinare insieme i componenti dell’Admin dal riferimento precedente 0fb9fbf. Il confronto esistente conserva il formato dei dati.

## Storico dell’anteprima del 22 dicembre 2026

[Anteprima di Pink Bells](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/products/de4dde8d-0878-4df5-8c3a-26155edb3a8c) · [Revisione verificata](https://github.com/Rosin355/your-e-commerce-blueprint/commit/cf99deb68dc6531f8f1681b20a76f7bb8c7b398b).

- In sessione titolare il riquadro è aperto sotto i colori. Controllati i tre comandi per il file e i tre accessi alla biblioteca. Desktop a 1630 px, simulazione mobile a 390 px. Le due foto leggibili risultano selezionabili. Una vecchia miniatura di prova non si carica. La sua voce resta in archivio e mostra «Foto non disponibile» con selezione disabilitata.
- Titolare e Marco hanno entrambi i permessi di galleria attivi. La sessione personale di Marco non è stata usata. Le foto personali disponibili possono essere diverse per i due operatori.
- La preview usa servizi condivisi. Per vedere la finestra si può aprire «Biblioteca» e poi «Annulla». «Carica e confronta» può già creare un file reale, anche se si annulla il successivo invio. Non è stato eseguito alcun caricamento, salvataggio, intervento sui file o invio commerciale. La copia con testo alternativo diverso è stata provata solo su risposte simulate.
- Ulteriori regressioni della pagina prodotto e della diagnostica editoriale superate in locale su 24 casi. Nessun Publish, modifica dei permessi o aggiornamento del database.

## Verifica in produzione

Publish Lovable `a2bec688-70aa-5b2c-bd74-33714590bf5f` della [revisione approvata cf99deb](https://github.com/Rosin355/your-e-commerce-blueprint/commit/cf99deb68dc6531f8f1681b20a76f7bb8c7b398b). Riscontro sul dominio onlinegarden.it dopo la richiesta asincrona.

- Titolare. Verificata la scheda reale Pink Bells con le due foto esistenti, la copertina, i tre pulsanti per i file e i tre accessi alla biblioteca. Aperte le tre destinazioni e verificato l’annullamento. Due file selezionabili nella biblioteca personale e una vecchia miniatura di prova correttamente esclusa perché non caricabile.
- Marco. Riletti i permessi di catalogo e controllata la logica di accesso per entrambi i profili, incluso il rifiuto in assenza del permesso di galleria. La sessione personale di Marco resta da provare. La biblioteca contiene solo i file del singolo operatore.
- Admin e [pagina pubblica](https://onlinegarden.it/products/abelia-grandiflora-pink-bells#descrizione-estesa) verificati su desktop e con larghezza mobile simulata di 390 px. Visibili i due dettagli, il calendario, le FAQ e i pulsanti d’acquisto. Nessun comando amministrativo esposto sulla pagina pubblica.
- Nessun file caricato o rimosso e nessun prodotto modificato durante i controlli. Conteggi dei media e delle operazioni sulla galleria invariati. Inserimento, confronto e invio provati solo con dati simulati.

### Prima prova reale

Usa «Carica foglia» oppure «Carica fiore», scegli un JPEG o PNG fino a 5 MB e compila il testo alternativo. Puoi anche scegliere «Biblioteca» sulla riga desiderata. Al confronto verifica che l’azione sia «Aggiungi una foto» e che il testo indichi il dettaglio corretto. Per concludere scegli «Invia aggiornamenti a Shopify» nel riquadro delle foto. Attendi la conferma prima di passare alla seconda immagine. Il pulsante generale «Aggiorna Shopify» riguarda gli altri campi della scheda e può restare disabilitato.

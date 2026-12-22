# Schede prodotto · Foglia, fiore e difficoltà

Rilascio del 22 dicembre 2026. Segue la [V3 integrata](PDP-PINK-BELLS-V3-INTEGRATA-2026-12-22.md). Publish autorizzato, verifica online in attesa.

## Guida per Marco

- **Prodotto esistente.** Apri la scheda dal catalogo ordinario. La difficoltà è in primo piano accanto ai colori. Scegli «Modifica Difficoltà di coltivazione», poi Facile, Media o Difficile. Salva e controlla la voce nel riepilogo di aggiornamento Shopify. Nella versione precedente la voce è sotto «Cura e manutenzione» e «Valori del catalogo e modifica diretta».
- **Prodotto nuovo.** Continua dalla scheda botanica ai dati prodotto. Nell’editor avanzato la difficoltà si trova sotto il nome. Conferma la fonte come per gli altri dati e procedi con il salvataggio e l’invio previsti. Nella versione precedente apri «Botanica».
- **Utilizzo.** Nella modifica di Specifiche rapide scegli «Aggiungi utilizzo» se la voce è assente. Se presente, modifica la riga esistente.
- **Foto.** Per una nuova foto vai in Fotografie. Su un prodotto esistente apri «Immagini e testi alternativi» sotto i colori. Questa voce è riservata a chi ha la gestione della galleria e richiede il collegamento Shopify verificato. Lascia «Aggiungi una foto» per aggiungere un dettaglio. Se invece vuoi sostituirlo, seleziona la foto precedente e scegli il nuovo file prima del confronto. Scegli un file, indica «Anche in Tipologia foglia» oppure «Anche in Dettagli del fiore» e descrivilo brevemente. Verifica il testo alternativo mostrato. Su un prodotto esistente usa «Salva e confronta la modifica» e leggi il confronto prima di «Invia aggiornamenti a Shopify». Se hai selezionato una foto precedente senza indicare la nuova, il confronto propone la rimozione. In questo caso riapri la modifica. Una sola foto per dettaglio. I file già in libreria conservano il loro testo. Per correggere una foto esistente segui la procedura di sostituzione con copia oppure aggiorna il testo alternativo direttamente in Shopify se sei autorizzato. Non sovrascrivere l’originale condiviso con altri prodotti.
- Nessuna scheda richiede di rigenerare i testi. La modifica della difficoltà appartiene ai dati del catalogo, distinta dal salvataggio della bozza privata.

## Grafica e dati

Il modello condiviso applica lo stesso impianto a tutte le schede che usano Pdp. Il primo blocco conserva la galleria di cinque posizioni, le varianti e gli acquisti. Il calendario e le FAQ restano al loro posto. Foglia e fiore passano nella descrizione. Utilizzo e difficoltà sono prioritari nelle specifiche botaniche. Per Utilizzo e Difficoltà mancanti, «Da confermare» è un promemoria esclusivo dell’Admin. Non viene salvato. Il negozio mostra soltanto le specifiche compilate. Gli articoli privi di dati botanici non ricevono specifiche fittizie.

Solo i capitoli semplici e riconosciuti vengono ricollocati. Il testo completo rimane accessibile dai controlli di espansione. Le note libere, i link e le liste restano nella descrizione. Irrigazione e tossicità si aprono inizialmente. Le foto di dettaglio sono ritagliate al centro senza deformazione. L’icona sostituisce la foto assente, ambigua o non caricabile. Desktop a due colonne e mobile a colonna singola.

## Note tecniche e limiti

- Utilizzo proviene da una voce di custom.attributi_prodotto. Difficoltà legge custom.difficolta_di_coltivazione e rispetta anche eventuali attributi storici distinti. I valori manuali seguono i normali controlli di salvataggio, revisione e sincronizzazione. Nessun campo viene compilato a partire da congetture sul testo.
- L’associazione manuale usa una didascalia accessibile conservata nel testo alternativo Shopify. Le convenzioni esatte sono «Dettaglio della foglia — testo descrittivo» e «Dettaglio del fiore — testo descrittivo». Cambiare il prefisso interrompe l’associazione. Solo le prime 20 immagini del prodotto sono considerate. Il selettore agisce sul nuovo caricamento, senza riclassificare l’archivio. Niente richieste di riconoscimento AI o URL esterni tratti dai testi.
- La grafica è una proiezione in lettura. Non richiede migrazioni, cambi ai permessi, riscritture del catalogo, operazioni sui file esistenti o modifiche Edge. Prima del Publish controllare sul prodotto reale la vista e l’uso in sessione autorizzata. Il ripristino del frontend precedente lascia intatti testi e media.
- Verifiche locali su HTML e dati campione, tra cui la ricostruzione dalla pagina pubblica Pink Bells. Nella prima anteprima controllate le sette specifiche, le otto sezioni di cura, le espansioni e le immagini di riserva. Suite mirate da eseguire con node --import tsx --test scripts/tests/pdp-editorial.test.ts scripts/tests/pdp-plant-layout.test.ts. Nessun invio al negozio. Verifica del flusso di caricamento reale da completare con Marco.

## Secondo controllo dell’anteprima

- Pink Bells, catalogo esistente. Apertura e annullamento del selettore con l’account del titolare. Le tre scelte compaiono anche alla prima compilazione. Il permesso per la galleria è distinto da quello per caricare foto su un nuovo prodotto. I permessi esistenti sono invariati.
- Telefono a 390 px. Il primo testo della foglia finiva a metà frase e le unità di misura potevano restare isolate. La revisione usa solo interruzioni a fine frase, mantiene unite misure e unità e dispone i valori lunghi sotto l’etichetta sui telefoni.
- La modifica della galleria è disponibile anche nella vista ordinaria agli stessi operatori abilitati nella gestione avanzata. Il confronto segnala un secondo dettaglio dello stesso tipo ed evita che lo si aggiunga per errore. Rimane necessaria la verifica di un invio con l’operatore abilitato.
- Test locali superati su 16 casi della scheda e 6 della diagnostica editoriale. Nessun aggiornamento massivo, nessuna generazione e nessuna modifica a contenuti o permessi. La verifica di due schede campione non certifica ogni singolo prodotto.


## Ultima revisione prima della pubblicazione

La scheda pubblica esclude ogni specifica vuota e i valori che contengono solo «Da confermare», ignorando differenze tra maiuscole e minuscole e spazi multipli. Mantiene le frasi editoriali complete. Se mancano tutte le specifiche, la descrizione usa tutta la larghezza disponibile. La modifica si applica al modello condiviso e rispetta le singole disponibilità di dati. Non riscrive i prodotti.

Per Marco, i due promemoria compaiono nell’editor dei prodotti nuovi e in quello dei prodotti esistenti. Quando il valore è presente e sincronizzato, il sito lo mostra alla visita successiva con i dati aggiornati. Per le immagini usare JPEG o PNG fino a 5 MB, scegliere la destinazione in «Mostra la foto» e premere «Carica immagine» prima del confronto.

Controlli locali superati su 18 casi della scheda e 6 della diagnostica, controllo tipi mirato e trasformazione dei due componenti Admin. Verificati anche la resa con cinque specifiche compilate su Pink Bells e i due selettori fotografici con dati simulati. Il caricamento reale resta a cura di Marco. In caso di problemi si può ripristinare il frontend precedente al rilascio, senza ripristinare il database.

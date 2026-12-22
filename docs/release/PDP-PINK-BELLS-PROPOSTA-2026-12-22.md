# Abelia Pink Bells · Proposta di impaginazione

22 dicembre 2026 · In attesa di approvazione grafica. Nessun rilascio, aggiornamento catalogo o intervento sull’Editor. La [scheda pubblica di riferimento](https://onlinegarden.it/products/abelia-grandiflora-pink-bells) usa la [gerarchia introdotta sull’Abelia](PDP-ABELIA-2026-12-22.md).

## Cosa cambia per chi acquista

La descrizione apre con la foto della pianta accanto ai due paragrafi introduttivi. Tre collegamenti portano a foglie e fiori, cura e specifiche. Tutto resta leggibile anche senza interagire.

- Spostare il titolo e il testo di **Tipologia foglia** e **Dettagli del fiore** dentro la descrizione estesa. Affiancare i due riquadri su desktop, impilarli su telefono. Mantenere Fioritura come testo distinto.
- Mantenere le intestazioni verdi. Usare un’icona e una linea sottile per distinguere i paragrafi di cura. Su desktop dedicare il 28% della riga al titolo, su telefono collocarlo sopra il paragrafo.
- Portare **Utilizzo** e **Difficoltà di coltivazione** in apertura delle specifiche. La Pink Bells mostra oggi sette voci, fra cui le due da spostare. Nel mockup “Aiuole, bordure miste e vasi” e “Facile” sono esempi desunti dal testo pubblicato. Verificare la disponibilità dei campi prima di integrarli. Se manca un valore, tenere la voce visibile con “Da confermare” e segnalarlo in redazione. Nessuna deduzione automatica in pagina.
- Conservare Famiglia, Misure massime, Temperature, Colore fiore e Colore foglia, oltre agli eventuali altri attributi di ciascun prodotto. Riservare alle temperature una riga intera. Calendario, FAQ, acquisto e resto della pagina restano fuori dal mockup.

## Indicazioni per lo sviluppo dopo l’approvazione

Intervenire soltanto sulla rappresentazione dei dati nella pagina prodotto. Non riscrivere HTML del catalogo, metafield, bozze, revisioni o dati di sincronizzazione. La proiezione attuale in `pdpEditorial.ts` può già eliminare un paragrafo identico a un attributo. Assegnare una destinazione visibile al valore prima di deduplicarlo. Conservare varianti diverse, collegamenti, liste e attributi non riconosciuti. Se una scheda possiede soltanto attributi, consentire comunque l’apertura della descrizione. Non duplicare la difficoltà già presente nel riquadro botanico.

Nel mockup sono stati ritrovati 37 segmenti su 37 della descrizione e dei valori e titoli interni alle specifiche pubbliche, ignorando gli spazi. L’etichetta generale “Specifiche rapide” diventa “Specifiche tecniche”. Verificati rendering a 1280 e 390 px e destinazioni dei collegamenti interni. Questa verifica riguarda solo il prototipo.

## Biblioteca · Ipotesi futura

Eseguire prima un confronto in sola lettura per specie e cultivar. Ad esempio, la scheda contiene sia “piccoli fiori” sia “Grandi fiori”. Far controllare la discrepanza senza scegliere automaticamente. Separare le correzioni ripetitive e verificabili dalle affermazioni botaniche incerte. Proporre modifiche per gruppi omogenei con anteprima delle differenze, protezione dei campi manuali, controllo della revisione al momento della conferma e ripristino per lotto. Richiedere la revisione puntuale soltanto per le eccezioni. Nessuna attivazione o generazione in questa fase.

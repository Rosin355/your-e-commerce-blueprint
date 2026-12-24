# Dettagli del frutto · 24 dicembre 2026

## Rilascio in produzione · 24 dicembre 2026

**Pubblicato e verificato sul [Ciliegio Giorgia](https://onlinegarden.it/products/prunus-avium-giorgia-ciliegio).** Il Publish Lovable `3c0b5f12-9761-545c-b077-d4cb05659d46` è stato richiesto sulla revisione approvata [`631b9b8`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/631b9b8731920e2e4bd38b0c4897b2bdf6759cb4). La conferma è avvenuta direttamente sul dominio pubblico.

| Verifica | Esito |
| --- | --- |
| Desktop Chrome 1630 × 968 | Foglia, fiore e frutto nell’ordine previsto. Apertura e chiusura riuscite. Nessun paragrafo duplicato anche con la descrizione estesa aperta. |
| Chrome in modalità mobile 390 × 844 | Stesso testo. «Leggi tutto» e «Mostra meno» funzionanti. Nessuna eccedenza orizzontale anche con il blocco espanso. |
| Testi di Marco | Quattro paragrafi presenti una volta ciascuno su entrambi i formati. Confronto esatto con gli 832 caratteri ripristinando nel confronto il prefisso trasferito nel titolo e la minuscola iniziale. |
| Elementi adiacenti | Specifiche tecniche, calendario, tre domande frequenti e azioni di acquisto presenti. Apertura e chiusura della risposta sulle caratteristiche dei frutti verificate in modalità mobile. Nessun acquisto. |

La modifica interessa il componente comune. Il controllo pubblico è stato eseguito sul Ciliegio e non su ogni articolo del catalogo. Nessuna operazione di scrittura su Shopify, collezioni o dati editoriali. Per il ritiro ripristinare il codice precedente con il revert di `631b9b8` e pubblicare di nuovo dopo verifica in anteprima.

## Anteprima approvata · 24 dicembre 2026

La versione semplice è stata scelta per il componente comune delle schede prodotto. Per il [Ciliegio Giorgia in anteprima](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/products/prunus-avium-giorgia-ciliegio#descrizione-estesa) scorrere sotto «Dettagli del fiore» e aprire «Leggi tutto» nella riga del frutto. Il primo paragrafo resta visibile. Gli altri tre contengono colore e forma, sapore e utilizzi. Nessun campo da ricompilare o sincronizzare.

Il componente usa il testo riconoscibile degli attributi e dei capitoli semplici dell’Editor. Il titolo interno identico viene omesso in visualizzazione. Testi diversi vengono mantenuti. I blocchi ricchi o non riconosciuti restano nella descrizione. I campi vuoti o con il solo segnaposto non generano una riga. Nessuna modifica ai dati o al calendario. Le collezioni sono escluse.

Controlli prima del caricamento in anteprima. Le due suite PDP contano 22 prove superate. Controllo TypeScript mirato sui moduli coinvolti e prova locale di rendering React con il testo originale del Ciliegio, apertura e confronto dei quattro paragrafi senza ripetizioni. Per il ritiro annullare il commit della versione semplice sul ramo di anteprima. Base `d4e311e`. Nessun ripristino dati necessario.

## Analisi iniziale

**Verifica in sola lettura** sul candidato pubblicato `d4e311e`. Nessun cambio al negozio, alle bozze o al codice.

## Per il vivaio

Il campo dell’Editor si chiama **Frutto (se presente)**. Sul Ciliegio Giorgia e sul Fior di Pesco Jet Trail si trova nella **Descrizione estesa** dopo aver premuto **Leggi tutto**. Il testo coincide con quello della revisione, a parità di spazi e a capo. Le specifiche tecniche non lo riportano. Per queste due schede non occorre riscrivere né sincronizzare il testo.

| Prodotto | Verifica |
| --- | --- |
| [Ciliegio Giorgia](https://onlinegarden.it/products/prunus-avium-giorgia-ciliegio) | Revisione 2, 832 caratteri. Tutti i paragrafi presenti su Shopify e nella pagina espansa. Raccolta di maggio e giugno in un campo separato. |
| [Fior di Pesco Jet Trail](https://onlinegarden.it/products/chaenomeles-superba-jet-trail-fior-di-pesco-cydonia) | Revisione 3, 104 caratteri. Testo presente su Shopify e nella pagina espansa. |
| [Fico Brogiotto Nero](https://onlinegarden.it/products/fico-brogiotto-nero-certificato-frutcert) | Revisione 1 incompleta. Il campo è vuoto. La descrizione pubblica menziona i frutti senza un capitolo dedicato. |
| [Pero Martinsecco](https://onlinegarden.it/products/pyrus-communis-martinsecco-pero) | Descrizione generica. Nessun capitolo dedicato trovato su Shopify né una scheda con il campo compilato tra quelle controllate. |

Fra le 30 bozze riconducibili a Marco nel controllo, un altro campo frutto compilato riguarda Abelia Kaleidoscope. La descrizione locale è in attesa di pubblicazione e il testo non è nella descrizione Shopify. Il caso è distinto da quello dei due capitoli nascosti e richiede una verifica del collegamento delle varianti già segnalato il 23 dicembre.

## Per design e sviluppo

In `src/adminv2/lib/marcoCatalog.ts` il capitolo entra in `descriptionHtml` attraverso la descrizione. Non fa parte dell’elenco per `attributi_prodotto`. L’eventuale riga esplicita di raccolta alimenta il calendario. In `src/components/storefront/plantLayout.ts` la funzione `part` distingue foglia, fiore, fioritura e cura. I capitoli rimanenti dopo il primo paragrafo confluiscono in `more`, racchiuso in un elemento richiudibile da `PlantDetails.tsx`.

Per le schede nuove ed esistenti si propone di mostrare **Dettagli del frutto** con titolo e avvio del testo visibili sotto i dettagli del fiore. Consentire di espandere i testi lunghi mantenendo paragrafi e formattazione. Evitare la duplicazione nella descrizione. Conservare nel testo originale i blocchi non riconosciuti. Nessun segnaposto per campi assenti e nessuna modifica al calendario. Verificare anche la resa su mobile e il caso di titoli interni ripetuti.

## Proposta aggiornata per il Ciliegio Giorgia · versione semplice

La proposta da valutare è una terza riga sotto «Tipologia foglia» e «Dettagli del fiore». Stesso stile, icona del frutto, titolo «Dettagli del frutto» e testo libero già presente in «Frutto (se presente)». Nessuna foto necessaria, nessun campo aggiuntivo per Marco, nessuna estrazione di peso, colore, sapore o utilizzi. Non serve rigenerare le schede.

Mostrare integralmente un testo breve. Per un testo lungo mostrare l’inizio e rendere disponibile il resto con «Leggi tutto». Evitare di ripetere il titolo all'inizio del testo quando coincide esattamente. Conservare il contenuto originale in archivio. Omettere il blocco se vuoto. Se il capitolo non è riconoscibile con certezza, lasciare il testo nella posizione attuale.

Nei mockup desktop e mobile il primo paragrafo del Ciliegio è visibile e gli altri tre si leggono all’apertura. Riscontro sul prototipo locale. Nessuna modifica al sito, al catalogo o all’Admin.

## Prima proposta grafica · superata

Due mockup statici, desktop e mobile, consegnati per valutazione. Nessuna modifica applicativa. La foto è già nella galleria del prodotto. È stata scelta manualmente per il mockup e viene ritagliata senza deformazioni. Non si presume che la prima foto del catalogo rappresenti sempre il frutto.

- Su desktop il blocco segue foglia e fiore, prima di «Come prendersene cura». La foto è a sinistra e i dati a destra.
- Su mobile il blocco segue il fiore, prima delle specifiche tecniche. Il titolo precede la foto. Peso medio, colore, sapore e utilizzi sono disposti su due colonne.
- La sintesi è un esempio ricavato dal testo esistente. «Leggi tutti i dettagli del frutto» deve dare accesso al testo integrale di Marco. In assenza di dati strutturati mostrare il testo disponibile senza dedurre valori. Prevedere anche il caso senza foto. Preservare il calendario e i contenuti originali.

## Navigazione e collezioni del 24 dicembre 2026

Il [Ciliegio Giorgia](https://onlinegarden.it/products/prunus-avium-giorgia-ciliegio) (SKU `OG_991255-01`) è attivo. La categoria tassonomica Shopify termina con «Alberi da frutto». La collezione omonima è manuale e l'appartenenza va controllata separatamente.

| Collezione | Verifica |
| --- | --- |
| [Piante da frutto](https://onlinegarden.it/collections/piante-da-frutto) | Giorgia presente in Shopify e prima scheda sul sito senza filtri. 138 prodotti in Admin e 137 indicati sul sito al momento della verifica. Causa dello scarto non accertata. |
| [Alberi da frutto](https://onlinegarden.it/collections/alberi-da-frutto) | Collegamento distinto nel menu. Un solo prodotto, Ficus Benjamina, sia in Shopify sia sul sito. Giorgia assente. |
| [Piccoli frutti](https://onlinegarden.it/collections/piccoli-frutti) | Un solo prodotto in Shopify, Myrtillocactus. Verifica limitata all'Admin Shopify. |

Proposta da approvare separatamente. Aggiungere lo stesso prodotto anche a «Alberi da frutto» mantenendo «Piante da frutto». Rivedere gli abbinamenti delle due sottocollezioni prima di eventuali rimozioni. Nessuna scrittura sul catalogo, nessun Publish.

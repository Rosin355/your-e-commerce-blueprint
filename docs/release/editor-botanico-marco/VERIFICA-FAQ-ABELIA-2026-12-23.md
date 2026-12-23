# FAQ Abelia Grandiflora · verifica del 23 dicembre 2026

**Esito al controllo delle 11:39 italiane** — 8 schede su 15 mostrano 23 FAQ. Sulle 7 restanti ci sono 21 coppie domanda e risposta recuperabili. Le schede editoriali restano integre. Nessuna modifica applicativa, scrittura sul catalogo, sincronizzazione, generazione AI o pubblicazione durante la diagnosi da parte del verificatore.

## Riscontro per chi gestisce il catalogo

| Prodotto | Riscontro | Intervento suggerito |
| --- | --- | --- |
| Grandiflora senza suffisso, Kaleidoscope, Little Beauty, Little Richard, Sparkling Silver | Tre coppie per scheda nella revisione editoriale. Nessun campo FAQ nel catalogo interno e in Shopify. | Interpretare i separatori e controllare le tre coppie nel riepilogo prima di inviarle. |
| Edward Goucher | Tre coppie leggibili. Due richieste di salvataggio FAQ del 21 dicembre rimaste in attesa oltre la scadenza. Nessun salvataggio FAQ completato nel catalogo. | Riprendere la revisione corrente e verificare il riepilogo e la conferma di salvataggio e invio. |
| Compacta | Tre coppie nel catalogo interno, in attesa di pubblicazione. Richiesta di sincronizzazione del 23 dicembre scaduta senza esito. Su Shopify il campo delle FAQ è vuoto e il titolo contiene un vecchio blocco di domande e risposte del 27 novembre. | Conservare entrambi i contenuti. Confrontarli prima di correggere il titolo e inviare le FAQ approvate. |
| Confetti, Lucky Lots, Magic Daydream, Pink Bells, Radiance, Sunshine Daydream, Variegata Aurea | Tre FAQ per prodotto in pagina. | Nessun recupero necessario. |
| Variegata | Due FAQ visibili. Sincronizzazione completata durante il controllo. | Nessun recupero necessario. |

Per Edward Goucher e Compacta i registri non identificano la causa della mancata conferma. Nessuna responsabilità attribuita all’operatore. Anche Buddleja Alternifolia (albero delle farfalle) presenta il difetto dei separatori, con tre coppie recuperabili. È esclusa dal conteggio delle Abelia.

## Diagnosi per sviluppo e design

Riferimento Lovable `cf99deb`. Controllati i testi FAQ nelle schede collegate, lo stato del catalogo, le richieste di approvazione, i due metafield Shopify e le pagine pubbliche. Le 23 coppie salvate nel catalogo e pubblicate corrispondono esattamente a quelle rilette da Shopify. Verificati i conteggi a video su tutte le pagine e l'apertura di una risposta su Pink Bells.

- `src/adminv2/lib/marcoCatalog.ts` in `marcoCatalogFields` richiede righe vuote reali tra le coppie e uno spazio o a capo dopo il punto interrogativo. Se anche un blocco non corrisponde al formato atteso, il campo FAQ viene omesso.
- `src/adminv2/lib/marcoSync.ts` usa quella proiezione per preparare l’invio. Sulle cinque Abelia e sulla Buddleja il testo contiene sequenze letterali `\n`. Riproducendo la regola di estrazione in memoria si ottengono zero coppie per scheda. Convertendo i separatori si ottengono tre coppie per scheda. Non è stato accertato in quale fase siano stati introdotti i caratteri.
- `src/components/storefront/Pdp.tsx` mostra la sezione solo con elementi validi in `custom.faq_prodotto`. `custom.titolo_sezione_faq` è il titolo. Evitare di esporre come intestazione il testo storico di Compacta.
- Intervento consigliato per l’Admin. Normalizzare i separatori nel solo convertitore FAQ, preservare originali e modifiche manuali, segnalare ogni mancata conversione con un messaggio vicino al campo e nel riepilogo. Mostrare quante FAQ saranno inviate e confermare la rilettura Shopify. Mantenere controlli sulle fonti, revisione e conferma esplicita. Nessun reinvio automatico.

Il controllo dimostra il recupero del formato in memoria. La correzione e la sincronizzazione delle schede mancanti restano da eseguire.

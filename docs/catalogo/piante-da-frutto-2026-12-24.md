# Piante da frutto · guida alla navigazione e alla revisione

Guida di progetto per le pagine pubbliche. Le quantità, le valutazioni sulle singole schede e le proposte di modifica restano nel documento di lavoro privato.

## Percorsi da mantenere

| Voce del catalogo | Destinazione | Cosa verificare |
| --- | --- | --- |
| [Piante da frutto](https://www.onlinegarden.it/collections/piante-da-frutto) | Raccolta completa | Deve restare raggiungibile anche per chi non conosce la sottocategoria |
| [Alberi da frutto](https://www.onlinegarden.it/collections/alberi-da-frutto) | Varietà da frutteto | Un cliente può raggiungere la scheda di un albero dalla voce dedicata |
| [Piccoli frutti](https://www.onlinegarden.it/collections/piccoli-frutti) | Frutti di bosco e varietà affini | Un cliente può trovare il tipo di frutto che cerca |

## Criteri editoriali

Per scegliere una destinazione commerciale, leggere insieme nome botanico, varietà e uso descritto. Se il nome di un frutto indica un colore, verificare la specie prima di assegnare la categoria. Per le piante a duplice uso chiedere al vivaio quale impiego intende presentare.

## Controlli per il team

- **Design** · Verificare su desktop e mobile che il titolo principale apra l’intera selezione e che le sottocategorie abbiano etichette leggibili.
- **Sviluppo** · Conservare gli indirizzi in [configurazione](../../src/config/categories.ts). Per ogni aggiornamento verificare [ricerca e navigazione](../../src/lib/storefrontDiscovery.ts), filtri e paginazione.
- **Catalogo** · Controllare che la stessa varietà sia raggiungibile dai percorsi approvati e che le altre destinazioni pertinenti rimangano disponibili.
- **Revisione** · Annotare separatamente data, proposta, decisione e verifica sul sito. Mantenere i dettagli operativi e i dati gestionali nei documenti privati.

## Verifica della navigazione pubblica del 24 dicembre 2026

La struttura rimane quella esistente. Per questa revisione cambiano solo le appartenenze dei prodotti nelle due sottocategorie. Nomi, indirizzi, menu e filtri rimangono invariati.

- Il Ciliegio Giorgia è raggiungibile da Alberi da frutto e dalla raccolta principale.
- Il mirtillo Top Hat è raggiungibile da Piccoli frutti e dalla raccolta principale.
- Il controllo comprende anche le schede disponibili tramite «Carica altri prodotti». Per le verifiche successive confrontare i collegamenti univoci delle schede con l’elenco approvato.

# Recupero FAQ · Anteprima del 23 dicembre 2026

**Stato** — Anteprima in Lovable, nessun Publish. I testi vengono letti dalla revisione corrente. L’operazione non registra nuove versioni delle bozze e non modifica i dati Shopify.

## Per il vivaio

Nella scheda prodotto aprire **Domande frequenti** e poi **Anteprima delle FAQ della bozza**. Il numero accanto al titolo indica le coppie riconosciute. Nel riepilogo di **Aggiorna Shopify**, **Invia FAQ** mostra il numero effettivo da inviare, comprese le eventuali domande conservate dalla scheda esistente. La selezione parte vuota. La conferma è esplicita e gli avvisi sulle fonti rimangono attivi. Sui prodotti attivi una scrittura Shopify può diventare pubblica anche prima del Publish di Lovable.

La scheda Abelia Grandiflora, revisione 3, è stata aperta nell’Admin di anteprima con la sessione del titolare. Il gruppo riportava tre FAQ da sincronizzare. Tutte le risposte erano espandibili. Non è stato eseguito alcun invio.

## Controllo dell’attività editoriale

I prodotti sono stati individuati attraverso storico dei campi, valori correnti, revisioni, comandi e operazioni di catalogo riconducibili all’editor. Le varianti sono state ricondotte al prodotto padre. Sono stati controllati 24 prodotti interni e 20 schede editoriali. Le due serie si sovrappongono. Per 19 prodotti lo SKU di una variante ha confermato il collegamento Shopify. Per altri tre, due Yucca e un test tecnico, Shopify non ha restituito l’oggetto all’ID storico. Gli ultimi due, una Yucca e una scheda di collaudo, non hanno un ID remoto nel collegamento o nel registro di creazione. Non si presume una cancellazione.

| Esito alla rilettura delle 12:28 italiane | Prodotti | FAQ |
| --- | ---: | ---: |
| Identiche tra catalogo e Shopify | 10 | 29 |
| Recuperate in anteprima, assenti su Shopify | 8 | 24 |
| Pyrus Communis Martinsecco, nessun testo FAQ nelle revisioni controllate | 1 | 0 |

Le otto schede sono Abelia Grandiflora, Compacta, Edward Goucher, Kaleidoscope, Little Beauty, Little Richard, Sparkling Silver e Buddleja Alternifolia. Su sei il problema era il separatore. Edward Goucher e Compacta avevano richieste scadute e i testi sono stati recuperati senza ripetere alcun comando. Tutte le 24 risposte sono state aperte su entrambe le larghezze. Per ciascuna la ricomposizione di domanda e risposta coincide con l’originale, a parte i separatori.

Sulle altre otto Abelia, sulla Gaura e sulla Rosa Maizner Fastnacht i testi già presenti su Shopify corrispondono al catalogo. La Rosa è passata alla revisione 6 durante la verifica. La rilettura ha confermato tre FAQ sincronizzate dal flusso ordinario. La Rosa è stata esclusa dal recupero.

Per la bozza Yucca rostrata con tre FAQ, l’operazione di creazione identifica un vecchio collegamento ma il prodotto remoto non è leggibile. Nessuna associazione per nome, ricreazione o rimozione. Il testo resta nella revisione privata.

## Per design e sviluppo

- Il convertitore riconosce a capo reali, separatori testuali, strutture numerate e formati JSON ammessi. Una coppia incompleta o duplicata rende visibile il problema. Si mantiene l’intero originale e si esclude la sezione ambigua dalla proiezione automatica. Rimangono fermi i vincoli su prove e citazioni.
- Il componente FAQ della pagina prodotto è condiviso con l’anteprima. La Compacta contiene un vecchio blocco di domande e risposte nel titolo Shopify. Il componente usa l’intestazione breve per titoli anomali oltre 160 caratteri con più domande, preservando il campo storico. Prima di un invio confrontare i due testi.
- Un valore manuale in attesa mantiene la precedenza. In caso di discordanza tra insiemi non vuoti nel catalogo e in Shopify, il sistema evita di proporre la sovrascrittura automatica. La ricevuta include il numero di FAQ e usa la rilettura Shopify esistente.
- La preparazione è ripetibile sulla revisione in uso. Prima di ogni futuro invio rileggere versione, stato, identificativo e contenuto remoto. Se un prodotto è già aggiornato, ometterlo. Non usare il riepilogo come comando di pubblicazione.

**Controlli** — 17 test superati per trasferimento e recupero. Controllo TypeScript sul perimetro scaricato con le sue dipendenze. Chromium a 1220 e 390 px con API simulate per l’Admin, verifica del consenso sulle fonti, della selezione vuota e del messaggio su FAQ incomplete. L’anteprima privata usa il componente React con testi recuperati. Il selettore prodotto e l’etichetta di anteprima sono esterni al sito. Le prove non certificano la sessione personale dell’editor né una nuova scrittura sul negozio.

**Rilascio** — Commit applicativo `d4e311eb6fbf2d479febd17e0d898d51cb74fe17` nel ramo di anteprima `codex/navbar-categorie-footer`. Nove file verificati su Lovable. Nessuna modifica Edge, migrazione, AI o permessi. Per il ritiro annullare il commit applicativo preservando eventuali modifiche successive. La base precedente è `cf99deb`. L’annullamento del frontend non inverte eventuali future scritture Shopify.

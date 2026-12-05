# Percorso guidato Marco e tipografia PDP

Candidato frontend del 5 dicembre 2026. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Percorso operativo

La guida usa la revisione restituita dal server, lo stato della bozza, le proposte aperte, le modifiche locali e le capability dell’operatore. Una bozza salvata è già riapribile. Il trasferimento dei contenuti richiede la revisione pronta. Le informazioni mancanti rimangono nella scheda privata fino alla compilazione.

| Dove si trova Marco | Prossima azione disponibile |
|---|---|
| Proposta in revisione | Leggere o modificare il testo, aprire **Verifica fonti e avvisi**, quindi accettare, rifiutare o rigenerare. |
| Bozza modificata | Salvare nell’Admin. Le proposte ancora aperte richiedono una decisione prima del passaggio guidato. |
| Bozza salvata di un prodotto esistente | **Continua alla scheda prodotto** riapre lo stesso ID. Solo una revisione pronta e trasferibile porta con sé il numero di revisione. |
| Trasferimento disponibile | Confrontare i valori, preparare i campi autorizzati e salvarli nel catalogo. Il servizio rilegge identità, stato e revisione. |
| Valori salvati idonei all’invio | **Controlla e invia X campi a Shopify** apre il confronto. Tutte le caselle Shopify partono vuote. |
| Risultato verificato | La ricevuta riporta i singoli campi. Per una pagina pubblica con handle e identità verificati compare il collegamento al prodotto. |
| Risultato incerto | Il riepilogo identifica il campo da controllare, conserva gli esiti precedenti e blocca un secondo invio dalla stessa conferma. |
| Prodotto nuovo | Compilare e salvare la bozza interna. Creare eventualmente un DRAFT Shopify con l’azione separata autorizzata. Se la bozza ha già un prodotto associato, il percorso di recupero porta al prodotto esistente. |

La guida persistente accompagna la revisione. Island e Toast continuano a comunicare attese ed esiti. Il dettaglio delle segnalazioni è inizialmente chiuso. L’apertura mantiene il testo in modifica, lo stato editoriale e le condizioni di accettazione.

## Checklist UAT per Marco

1. Aprire un prodotto di prova esistente con il proprio account e annotare ID interno e identità Shopify.
2. Nella scheda botanica modificare un testo. Espandere e richiudere le evidenze con la tastiera. Controllare che il testo sia ancora quello in lavorazione.
3. Salvare. Da **Continua alla scheda prodotto** verificare l’ID. Tornare indietro e rileggere il testo della revisione salvata.
4. Segnare la revisione come revisionata e poi pronta. Tornare al prodotto, confrontare un campo disponibile, prepararlo e salvarlo nel catalogo. Verificare che un campo mancante o fuori grant sia escluso dall’invio.
5. Aprire il riepilogo Shopify. Controllare nome, identità, destinazioni e valori. Per un prodotto attivo leggere l’avviso di visibilità. Spuntare un solo campo, quindi chiudere per terminare il collaudo senza scritture. L’invio reale richiede una finestra autorizzata.
6. Per una scheda nuova verificare la distinzione tra salvataggio interno e creazione DRAFT. Un errore di rilettura richiede la verifica della stessa operazione.
7. Aprire le PDP Yucca e Dalia su telefono e desktop. Verificare paragrafi, titoli, liste, link e calendario. La colonna del testo ha un massimo di 72ch e interlinea 1,75.

## Verbale tecnico

Le prove browser utilizzano risposte locali sintetiche e le fixture Shopify delle due specie. Sono coperti ritorno al prodotto e navigazione indietro, trasferimento da revisione pronta, diniego per destinazione, validazione dello slug, avvisi storici, confronto valori, conflitto, esito incerto con un solo comando, DRAFT separato, tastiera, Toast e Island. I test Node e Deno verificano permessi, revisione, policy AI e servizi operativi. Nessuna chiamata a Gemini o scrittura sul negozio.

| Controllo | Esito |
|---|---|
| Typecheck TypeScript e build Vite | Superati. La build continua a segnalare alcuni bundle oltre 500 kB. |
| Node offline | 22 test superati |
| Deno, workspace e servizio operativo con dipendenze simulate | 38 test superati |
| Chromium | 26 test Editor/PDP/notifiche, 4 test sul catalogo guidato e 3 test sul percorso di gestione. |
| Collaudo reale | Da eseguire dopo autorizzazione. Le immagini seguenti documentano il rendering locale delle fixture. |

| Specie | 390 px | 1280 px |
|---|---|---|
| Dalia Glory | [Mobile](workflow-pdp/dalia-390.png) | [Desktop](workflow-pdp/dalia-1280.png) |
| Yucca gloriosa | [Mobile](workflow-pdp/yucca-390.png) | [Desktop](workflow-pdp/yucca-1280.png) |

## Rilascio e ripristino

Baseline pubblica osservata `index-Bz0gXnwG.js`. Revisione Lovable consultata `9e38c1b66499b0bac4d05d9100bb55dbcbd49301`. Il candidato parte dal codice UX V2 `193a140` e conserva il controllo aggiuntivo della release sul tipo dei testi generati. Prima del Publish verificare che la baseline sia ancora corrente e conservare la revisione frontend effettivamente pubblicata.

Dopo autorizzazione, importare soltanto il delta frontend e il CSS della descrizione, costruire con gli stessi flag operativi e collaudare la preview. Pubblicare quella revisione. Fermarsi in caso di identità diversa, approvazione implicita, perdita della revisione o overflow. Per il rollback ripubblicare la revisione frontend precedente e verificare bundle, apertura della scheda e PDP. Questa modifica non richiede distribuzione Edge, migrazioni, ripristini dati o variazioni delle quote.

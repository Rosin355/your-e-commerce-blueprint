# Preflight Gemini C per Hibiscus syriacus ‘Woodbridge’

**Esito aggiornato · CONFIG_UNVERIFIED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Verifica mirata del 14 dicembre 2026, pomeriggio

| Controllo | Evidenza operativa |
| --- | --- |
| Prodotto scelto | L’ID interno `295f278c-e74f-4305-a35b-e3f7aa259146` corrisponde a Hibiscus syriacus ‘Woodbridge’, SKU `OG_124436-02`, prodotto interno attivo. Revisione botanica **2**, stato `incomplete`, ultimo salvataggio alle 12:39:42 CET. Il titolare conferma di aver salvato e riaperto la bozza. [Scheda botanica](https://onlinegarden.it/admin/products/295f278c-e74f-4305-a35b-e3f7aa259146?botanica=1). |
| Riscontro Shopify | Il mapping esatto per SKU e una lettura diretta di Shopify coincidono. GID **`gid://shopify/Product/15357626253652`**, vaso 24 cm, stato Shopify `ACTIVE`, stessa SKU sulla variante. |
| Account | Alle 16:14:20 CET il profilo titolare aveva ruolo Admin e i permessi di generazione sul campo descrizione. Policy V1 attiva, AI disponibile, entrambi i contatori a 0/5 nella finestra di 60 secondi e zero richieste in corso. L’aggiornamento del report nella sessione autenticata è riuscito. |
| Runtime | Lovable Cloud mostra `product-admin-ai` attiva. In Secrets è visibile `MARCO_EDITOR_PROMPT`, creato il 3 dicembre. `ADMIN_AI_MODEL` e `MARCO_C_UAT` sono assenti dall’elenco del progetto. Nel sorgente esaminato ciò seleziona il modello predefinito `google/gemini-3-flash-preview` e il percorso ordinario. La ricevuta botanica del 5 dicembre conferma lo stesso modello. Il valore attuale del selettore B/C resta l’unico impedimento al via libera. |

### Come chiudere la verifica di C in sola lettura

1. Aprire il [progetto Online Garden in Lovable](https://lovable.dev/projects/95cad199-55fd-4870-9d5c-a2653edf88f5). Nella barra del progetto scegliere **Altro → Database → Manage → Edge functions → product-admin-ai**. Verificare che lo stato sia **Active**.
2. In **Altro → Secrets**, controllare i tre nomi indicati nella tabella. Il pannello mostra nome e data di creazione. Anche il titolare non può rileggere il valore dopo il salvataggio. La data da sola non certifica che il valore sia ancora C. [Documentazione Lovable sui Secrets](https://docs.lovable.dev/features/secrets).
3. Per attestare C senza scritture, confrontare il verbale del 3 dicembre con un registro autorizzato delle modifiche che copra il periodo fino a oggi e attesti che quella configurazione è tuttora attiva sul backend di produzione. In alternativa chiedere al gestore del backend un’attestazione puntuale del solo esito di `MARCO_EDITOR_PROMPT === 'C'` sulla funzione operativa. La CLI disponibile non ha i privilegi di lettura dei metadati di questo progetto. Comunicare soltanto progetto, data ed esito sì/no. In assenza di una delle due evidenze resta **CONFIG_UNVERIFIED**.

### Diagnosi del pannello consumi

- Il pannello di produzione ha mostrato «Consumi aggiornati» dopo **Aggiorna**. La lettura SQL indipendente e il browser riportano entrambi sette chiamate mensili. Nei log Cloud si vedono risposte HTTP 200 per la funzione e per la RPC `marco_ai_cost_report`.
- **Stima economica mancante.** Tutte e sette le chiamate inviate nel mese hanno i token di input e output registrati. Per tutte manca almeno una delle tariffe per milione di token utilizzate dalla formula. È quindi corretto visualizzare sette chiamate senza stima. Il dato assente è la tariffa storica utilizzabile per valorizzare queste ricevute.
- **Notifica storica «Lettura consumi non riuscita».** Il frontend conserva la notifica di errore senza scadenza. Un successivo aggiornamento automatico riuscito non la rimuove esplicitamente. Questo spiega come l’avviso possa restare visibile anche con dati caricati. Non è stato possibile attribuire il primo errore a una specifica risposta: le invocazioni visibili tra le 12:40 e le 12:51 CET riportano HTTP 200, senza correlazione certa con il messaggio. Se ricapita, annotare l’ora, il codice HTTP e l’eventuale identificativo della richiesta dopo **Aggiorna** e confrontarli con **Altro → Sviluppatore → Logs → Function edge logs**, filtro `product-admin-ai`. Evitare intestazioni di autenticazione e file HAR completi. [Gestione della notifica](../../../src/adminv2/lib/operationFeedback.tsx).

Questa verifica ha comportato esclusivamente letture dei servizi e l’aggiornamento dei due documenti. Zero richieste Gemini e zero prenotazioni AI.

## Registro storico del controllo delle 12:47–12:51 CET

**14 dicembre 2026 · BLOCKED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

Il controllo riguarda il percorso botanico dell’Admin Online Garden. Sono stati consultati la sessione Admin già aperta sul dominio pubblico, il database operativo tramite sole SELECT, i metadati accessibili e il sorgente applicativo. Il preflight ha effettuato zero prenotazioni e zero invii al gateway AI. Le sole modifiche sono documentali.

| Controllo | Evidenza e risultato |
| --- | --- |
| 1. Prompt del backend | L’ultima attivazione documentata è C, il 3 dicembre. Nel sorgente ordinario C richiede `MARCO_EDITOR_PROMPT=C`, altrimenti viene selezionato B. La presenza di `MARCO_C_UAT` impedisce il percorso sul servizio remoto nel codice esaminato. L’accesso di gestione disponibile non permette di verificare i metadati correnti della Edge su questo progetto. La ricevuta del gateway non distingue B da C. Variante attiva oggi non attestata. |
| 2. Modello | L’ultima ricevuta botanica inviata, del 5 dicembre alle 12:22 CET, ha esito `ok` e riporta `google/gemini-3-flash-preview` sia nella richiesta sia nella risposta. È anche il valore predefinito del sorgente. Il valore effettivo per la prossima richiesta dipende da `ADMIN_AI_MODEL` e resta da confermare sul servizio distribuito. |
| 3. Quote botaniche | Alle 12:47 CET la riga di policy indicava versione 1, AI non sospesa e tetto di uscita di 2.000 token. I valori botanici configurati di 2 chiamate/giorno e 6/mese sono soglie pilota. Nella funzione di prenotazione presente nel database il ramo ordinario V1 non applica tetti giornalieri o mensili. Restano i controlli per operatore su frequenza e concorrenza. |
| 4. Residuo dell’account in uso | Sul dominio pubblico era visibile l’avviso consumi riservato al profilo titolare con ruolo Admin. Il pannello segnalava un errore di lettura. La verifica indipendente sul database alle 12:51:23 CET ha confermato i permessi di generazione sul campo descrizione. Nella finestra mobile di 60 secondi risultavano 0/5 prenotazioni workspace e 0/5 sul contatore condiviso delle richieste confermate e delle riserve prodotto. Nessuna richiesta in corso nella finestra di 2 minuti. Erano quindi disponibili 5 posizioni nei contatori di frequenza, con una sola generazione attiva alla volta. Invii botanici dell’account nelle finestre UTC: 0 oggi e 3 nel mese. Residuo giornaliero/mensile non applicabile in V1. Il saldo economico del gateway non è attestato da questi contatori. |
| 5. Woodbridge e Shopify | La ricerca sul nome della cultivar ha individuato due prodotti interni attivi distinti, entrambi non di tipo variante, con scheda collegata, nome e appunti presenti. Le revisioni osservate sono 1 e 2. La scheda aperta nel browser riguardava Yucca. Occorre identificare il prodotto Woodbridge desiderato prima dell’avvio. Nel sorgente `marco_generate` restituisce una proposta e registra il consumo interno. Il percorso non invoca mutazioni Shopify. La presenza di appunti non attesta la validità dei singoli fatti. |
| 6. Numero di chiamate | Nel percorso esaminato il clic esplicito sulla generazione della scheda crea una chiave di richiesta. Il frontend blocca il doppio avvio durante l’operazione. Il backend verifica la revisione e prenota in modo atomico. L’operazione ammessa effettua un solo POST al gateway per scheda e SEO insieme. Non risultano ritentativi automatici né generazioni per singola sezione concatenate. Un rifiuto prima dell’invio produce zero chiamate. Una rigenerazione manuale è un’altra azione. Verifica del codice, senza prova a consumo. |

## Condizioni per chiudere il preflight

Servono un riscontro autorizzato in sola lettura sulla revisione Edge operativa e sulla sua selezione effettiva di prompt C e modello, la conferma del percorso ordinario senza override UAT e l’individuazione del prodotto e della revisione Woodbridge desiderati. Sono sufficienti il nome del modello e l’esito delle verifiche. La disponibilità temporanea della sessione va rivalutata al momento di un eventuale avvio autorizzato.

## Riferimenti

- [Verbale storico di attivazione del prompt](VERBALE-PREPARAZIONE-COLLAUDO-GEMINI-C.md)
- [Selezione del prompt e prenotazione](../../../supabase/functions/product-admin-ai/marco-workspace.ts), [generazione della scheda](../../../supabase/functions/product-admin-ai/marco-sheet.ts) e [invio al gateway](../../../supabase/functions/product-admin-ai/provider.ts)
- [Comando esplicito nell’editor](../../../src/adminv2/components/MarcoBotanicalEditor.tsx) e [client Admin](../../../src/adminv2/lib/adminApi.ts)
- [Policy V1](../../../drizzle/migrations/0031_marco_ai_policy_v1.sql) e [contatore condiviso](../../../drizzle/migrations/0017_admin_ai_confirmed_context.sql). Le condizioni sono state confrontate con le funzioni installate nel database operativo.

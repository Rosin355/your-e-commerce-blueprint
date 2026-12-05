# Admin Marco ordinario · ordine di rilascio candidato

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il titolare autorizzerà separatamente rilascio e utilizzo reale. Le prove qui descritte usano identità, prodotti, tariffe e risposte sintetiche.

## Punti di ripristino

| Componente | Evidenza della baseline del 4 dicembre 2026 |
| --- | --- |
| Frontend Lovable | Import applicativo `022dc43`, bundle pubblico osservato `index-BNDr6_0B.js`, verbale Git `1131981`. Include il rendering HTML della PDP. |
| Edge AI | Ricevuta di `product-admin-ai` da `4fdb977`, SHA-256 inviato `7c78a7a5fc70d2f152892311c0ce584756205dd33cf6a19b9fb92b2bdaa145db`. Include la gestione motivata degli avvisi. |
| Edge catalogo | Ricevuta di `product-admin-api` da `ee88114`, SHA-256 inviato `4c6f5c1b8b76844def1bc942263349ddc9c0d1db781efc17f4d78cc4b4f48217`. |
| Database | Registro e budget esistenti, prenotazione della release 0030. Leggere la configurazione effettiva nella finestra autorizzata. I valori nella migrazione storica descrivono l'installazione di allora. |

I numeri di versione interni delle Edge richiedono accesso alla console di gestione. I checksum identificano il sorgente consegnato. La consegna precedente documenta Editor, revisione SEO e trasferimento per campo. [Verbale catalogo](../editor-botanico-marco/rilascio-marco-shopify-20261203/VERBALE.md) · [Edge catalogo](../editor-botanico-marco/rilascio-marco-shopify-20261203/DEPLOY-CANALI-20261204.md) · [Edge AI](../avvisi-editoriali/VERBALE-RILASCIO-20261204.md) · [Regressione PDP](../PDP-DESCRIZIONE-SHOPIFY.md)

## Percorso di Marco e contratto Shopify

- **Esistente.** Apri Prodotti e seleziona la scheda. Testi, Botanica, SEO e Calendario mostrano i campi del registro. Dati commerciali permette di consultare SKU e prezzo. Il valore editoriale interno ha precedenza. In assenza della riga interna viene usato il valore Shopify disponibile. L'AI riceve il testo già presente dopo la conferma dei fatti. Si può modificare, rifiutare, rigenerare o accettare la proposta. Salva modifiche registra il campo nell'Admin.
- **Nuovo.** Avvia Nuova scheda botanica, inserisci specie e appunti e scegli compilazione manuale o generazione. Rivedi per campo, anche la SEO, registra le motivazioni degli avvisi, salva e porta la revisione allo stato pronto. Prepara i campi desiderati, completa i dati commerciali e conferma i mesi in Calendario. Il recupero di una bozza già associata riapre il prodotto collegato.
- **Invio.** Aggiungi alla revisione prepara il riepilogo. Verifica valori e destinazioni, quindi scegli Sincronizza con Shopify. Ogni destinazione passa dai servizi esistenti, con approvazione, versione, confronto e rilettura. Il salvataggio diretto permette anche il successivo confronto del singolo campo. Se il valore cambia o la rilettura fallisce, controlla il campo e lo storico prima di riprendere. Creazione DRAFT e pubblicazione conservano le proprie azioni distinte.
- **Dettagli avanzati.** Contengono fonti, dati tecnici e storico. Un campo mancante, un avviso ancora aperto o un conflitto di versione richiedono sempre la verifica dell'operatore.

## Matrice e contabilizzazione

| Identità | Generare con V1 | Leggere consumi e CSV | Sospendere |
| --- | --- | --- | --- |
| Marco nominativo con ruolo Editor e grant AI/edit attivi | Sì, sui campi autorizzati | No | No |
| Titolare nominativo | Sì, con i grant editoriali necessari | Sì, con ruolo Admin | Sì, con ruolo Admin e scritture abilitate |
| Altro Editor, Admin o visitatore | No | No | No |

La funzione di prenotazione serializza sulla riga di policy. La versione 0 mantiene il pilota. La versione 1 rimuove i contatori giornalieri e mensili di chiamate e token, la finestra, il vincolo alla Yucca e i massimali per bozza/sessione. Restano il limite per richiesta, il controllo dei grant, la chiave univoca di richiesta, cinque prenotazioni al minuto per operatore e il controllo delle richieste ancora in corso. Una prenotazione abbandonata resta nello storico e blocca una nuova richiesta concorrente per due minuti. Le versioni del registro distinguono le prenotazioni storiche.

**Guida del titolare.** Apri Bozze salvate → Consumi AI. Seleziona un giorno UTC per consultare i totali giornalieri, il mese e le singole prenotazioni. Esporta mese in CSV scarica tutte le pagine del mese. Ogni riga distingue invio, modello, operazione e token disponibili. Sospendi generazioni impedisce prenotazioni successive alla sospensione. Una richiesta già autorizzata può concludersi. Con la versione 0, Dettagli avanzati permette al titolare di consultare e gestire anche i limiti storici del pilota.

La STIMA usa i token ricevuti e le tariffe EUR per milione salvate al momento della prenotazione. Registrare esclusivamente tariffe documentate e riferite al modello esatto. Senza tariffa, token o corrispondenza di modello, il pannello indica il numero di invii senza stima. Le righe storiche conservano i dati originari. Il costo effettivo per chiamata resta N/D quando la ricevuta non espone euro. Per l'effettivo consultare **Settings → Cloud & AI balance** e la fatturazione del workspace. I crediti per lo sviluppo Lovable hanno rendicontazione separata. [Documentazione Lovable Cloud](https://docs.lovable.dev/features/cloud)

A 40 € di stima mensile compare un avviso al titolare. Da 50 € permane l'avviso di soglia raggiunta o superata. Il registro continua a raccogliere le richieste anche quando il pannello è chiuso. L'avviso si aggiorna ogni minuto nell'Admin aperto del titolare. Con un subtotale parziale la spesa reale può superare la soglia prima dell'avviso. Nessun tetto monetario garantito.

## Unica finestra coordinata Lovable

1. Prima del GO confrontare bundle, sorgenti Edge e stato delle migrazioni con le ricevute. Conservare una copia privata della riga di budget effettiva, identificare il bundle ripristinabile e il riferimento alla Edge precedente. Confermare UUID e indirizzo verificati di Marco tramite il registro già approvato. In caso di divergenza fermarsi.
2. Installare una volta **POLICY-V1.sql** in transazione. La policy attiva resta 0. Verificare che anon e authenticated non abbiano EXECUTE sul report e che registro, impostazioni pregresse e prenotazioni siano presenti.
3. Distribuire esclusivamente `product-admin-ai` con i suoi import dal candidato. Pubblicare il frontend dallo stesso commit sulla base Lovable verificata. Conservare le ricevute. Il catalogo usa la Edge `product-admin-api` già distribuita.
4. Senza generare, aprire un prodotto collegato e una bozza privata come Marco. Verificare i testi correnti, i mesi, la revisione SEO e gli avvisi. Verificare che i consumi siano negati a Marco e leggibili dal titolare e controllare la descrizione HTML della PDP su mobile.
5. Con autorizzazione economica del titolare e tariffa EUR documentata, impostare insieme i tre campi `rate_model`, `input_eur_million`, `output_eur_million` nella riga di budget. Se la tariffa manca, rendere esplicita la copertura incompleta e acquisire l'accettazione del titolare prima dell'uso. Non derivare un cambio dai crediti.
6. Soltanto dopo il GO per l'uso ordinario eseguire **ATTIVA-V1.sql** con psql, passando le variabili `marco_uuid` e `marco_email` dall'identità già verificata. Lo script controlla la corrispondenza esatta, la verifica email, i ruoli e i grant. Non scrivere identità personali nelle ricevute Git. Verificare `ai_policy_version=1`, stato di sospensione e output configurato. La prima generazione reale richiede un operatore autorizzato e revisione dei risultati e della ricevuta.
7. Accettazione cliente dopo prova di generazione e riscrittura su scheda concordata, accettazione/rifiuto per campo, verifica dell'identità Shopify e dei dati commerciali. Un eventuale invio richiede approvazione separata delle destinazioni. Registrare tempo, modello, token e disponibilità del costo senza pubblicare il prodotto.

## Arresto e rollback

Per fermare nuove prenotazioni usare **Sospendi generazioni**, oppure impostare `ai_suspended=true` sulla riga di budget con un amministratore autorizzato. Riconciliare le richieste in corso con le relative ricevute. Un conflitto di identità, una lettura dei costi con un altro account o una scrittura su una destinazione diversa richiedono arresto immediato.

Ripristinare nella stessa finestra frontend `022dc43` (bundle `index-BNDr6_0B.js`) e `product-admin-ai` dalla ricevuta `4fdb977`. Selezionare `ai_policy_version=0` mantenendo la sospensione. Confrontare tutti i limiti e la scadenza del pilota con la copia precedente, quindi riportare la sospensione allo stato autorizzato. Le colonne aggiuntive e le ricevute V1 possono restare installate. Nessuna cancellazione dello storico. Il pilota ricalcola i limiti sul registro conservato, perciò può rifiutare subito ulteriori richieste dopo il rollback.

## Verifiche sul candidato

| Ambiente di verifica | Risultato |
| --- | --- |
| TypeScript frontend, build Vite e controllo dei tipi della Edge AI | Superati |
| Node/tsx, codec, metafield, botanica, dati commerciali e consumi | 108 test superati |
| Deno, servizio operativo, descrizioni e autorizzazioni della Edge | 41 test di esecuzione superati |
| Chromium, suite Marco e PDP, inclusi monitoraggio con due identità e viewport 390/1280 | 16 test superati |
| Chromium, pagina completa del prodotto Shopify collegato con editor abilitato | 1 test superato |
| Chromium, regressioni catalogo e creazione, con flag legacy | 34 test superati. Il test dedicato al flag attivo è eseguito nella riga precedente. |
| PostgreSQL privato su socket Unix | Installazione, attivazione nominativa, ruoli e grant, invii ripetuti oltre i limiti pilota, replay, sospensione, concorrenza 1/8, costo parziale e ritorno alla V0 con 11 righe conservate |

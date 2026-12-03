# GO tecnico 4c96b2c · Esito della finestra

**ROLLBACK/BLOCKED · Arresto al controllo preliminare · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

Il mandato autorizzava la sola 0028, la Edge `product-admin-ai` e il frontend Admin del commit `4c96b2ce42a5f5c23dfe5d2609bdeb49ae8bf7d6`, mantenendo B e tutti i budget chiusi. Il branch remoto del candidato punta allo SHA previsto.

| Controllo in sola lettura | Ricevuta |
|---|---|
| Frontend | La rotta pubblica `/admin/products/new` serve `index-CfPBeTYW.js`, SHA-256 `2c6a761ba02007c739b5fb8d9105aa799dec94ef91e158267013aa157038aac9`. Il progetto Lovable risulta pubblicato con testa sorgente `cf134f8`. Il bundle coincide con quello attribuito nella ricevuta storica ai sorgenti `d31c881` e al Publish `afd71f4`. |
| Edge | OPTIONS HTTP 200, progetto `iekwvvihjwghosqdxrdi`, marker `marco-botanical-e49f512-20261130-zero-budget`. Il marker è comune alla baseline e al candidato. |
| Database e rollback | Ultima migrazione 0027, SHA-256 `db1323b41d9a36b8db88cd07f125a8da1569e5e5f05f83ed159d880e153e3175`. Zero colonne della 0028 presenti. Corpo attivo della RPC di prenotazione MD5 `8325a33079c54b7aa4d40020cdba7bfe`, corrispondente al rollback preparato. I sorgenti frontend ed Edge precedenti sono recuperabili in Git. |
| Quota | Budget condiviso effettivo 0 chiamate/giorno, 0/mese e 2.000 token massimi di output. La quota botanica dedicata non esiste ancora in produzione. |
| Accesso di gestione | La CLI, in lettura su questo progetto, restituisce 403 per privilegi insufficienti. Il connettore Supabase nega il recupero della funzione. Impossibile attestare la versione gestita o garantire il ripristino nominativo della Edge con questo accesso. Il Publish di progetto Lovable da solo non fornisce questa garanzia. |

**Operazioni effettuate in produzione:** sole letture. Nessuna migrazione applicata, nessuna Edge distribuita, nessun Publish o modifica a configurazione, ruoli, prodotti, bozze o Shopify. Zero generazioni. Nessun artefatto nuovo da ripristinare. La lettura della rotta pubblica non costituisce una prova autenticata di apertura bozza o conflitto di revisione. Queste verifiche sulla coppia candidata e il collaudo personale restano pendenti.

Per riprendere la stessa finestra serve un accesso di gestione già abilitato a leggere, distribuire, verificare e ripristinare la singola Edge nel progetto indicato, con un percorso di migrazione registrata che non richieda spesa AI. Ripetere il confronto baseline prima della prima scrittura. [Conferma esecutiva precedente](RILASCIO-REVISIONE-UMANA.md#conferma-esecutiva-prima-dellautorizzazione)

# Rilascio selettivo Editor botanico Marco — 30 novembre 2026

## Perimetro e versioni

- Mandato: candidato PR #83 `e49f512c0a20304925e57db619db9b4de4677e56`, nessun merge globale.
- Base effettivamente servita prima del change: `index-7EG2CTYO.js`, SHA-256 `0810e6a5fc687654ccf21e97c79fb25f12c9023e72e59889560d4fc0572b4784`; sorgenti frontend pubblicati `5cc0374`, successivo commit documentale recuperabile `14944f2`.
- Release applicativa: `d31c881`; Publish richiesto dal commit documentale `afd71f4` e verificato sul sito: **index-CfPBeTYW.js**, SHA-256 `2c6a761ba02007c739b5fb8d9105aa799dec94ef91e158267013aa157038aac9`. Chunk `NewProductPage-ClKJLdmU.js`, `MarcoDraftsPage-CB835zZS.js`; modulo condiviso `admin-operational-core-ZCEX3Yr7.js` contiene Nuova scheda botanica, marco_open e marco_save. Archivio `CustomerArchivePage-BqI1WIeX.js`, sorgente invariata.
- Delta candidato: moduli Editor, Bozze salvate, gate frontend, workspace AI e budget. Confronto source contro `14944f2`: nessuna differenza in storefront, Customer Accounts, archivio/modal, checkout, API catalogo e Edge archivio.
- Distribuita **soltanto product-admin-ai**. Source/settings ricevuto `2f3e2fe8ebeae8a66b87536442b0c622508a6d90735ad2e0c3df570375d84c64`; marker runtime osservato `marco-botanical-e49f512-20261130-zero-budget`. OPTIONS 200; POST marco_list anonimo e token invalido 401. Marker e ricevuta non sono attestazione crittografica del codice runtime completo.
- Prompt candidato `online-garden-marco@1`, modello configurato `google/gemini-3-flash-preview` invariato. Zero generazioni reali, zero retry provider, nessun pilota o batch autorizzato.

## Database e quote

SQL operativa **0026_marco_editor_workspace_budget.sql identica**, SHA-256 `56a4abe746b27e21b82f5701dcc51e5f23eca8f450c22fd3a7f34f847f46b39a`, registrata una volta nel ledger operativo. La prima richiesta con la SQL duplicata è fallita e la transazione è stata annullata interamente; nessun dato/schema parziale. Per applicare il file già in coda senza duplicarlo è stato usato il percorso migrazione Lovable con **0027_receipt_marco_editor_0026.sql soltanto commentato**, senza statements schema/dati. Nessuna migrazione operativa diversa da 0026.

Quattro tabelle private presenti con RLS, accesso diretto anon/authenticated negato e RPC execute esclusivo service-role. Nessun grant DELETE al servizio, nessuna assegnazione/revoca di ruoli o grant staff. L'Edge verifica Auth, ruolo Editor, grant edit/description, scope del prodotto o creatore della bozza. Admin senza grant Editor non è una scorciatoia. La dashboard budget richiede anche Admin. `MARCO_EDITOR_ENABLED=true` è l'unico nuovo valore di configurazione server; frontend usa flag condiviso default-on e override false per il ritiro selettivo.

Quote lette dal DB: **day_calls=0, month_calls=0**. Contabilità: **0 prenotazioni, 0 richieste inoltrate**. La prenotazione SQL rifiuta prima del provider; test offline quota zero verifica che la callback provider non venga eseguita. Nessun comando di generazione inviato all'Edge live durante il collaudo.

## Prove reali, simulate e limiti

| Prova | Esito | Natura |
|---|---|---|
| Titolare autenticato, preview contro Edge/DB operativo | PASS | Sessione autentica, non mock |
| Modifica manuale di tutte le 20 sezioni | PASS | Testi tecnici, non fatti botanici inventati |
| Salva e rileggi dopo reload | PASS | Una bozza privata senza prodotto catalogo |
| Elenco Bozze salvate → riapertura stesso ID | PASS | Reale |
| Storico revisioni 1/2, recupero 1 salvato come revisione 3 | PASS | Reale; niente sovrascrittura storico |
| Mobile 390×844 | PASS | Nessun overflow; screenshot verificati |
| Ruolo Editor UI, quota esaurita preserva testi e salvataggio | PASS | Simulato con sessione Auth titolare e contesto Editor sintetico, non sessione Marco |
| Gate Auth/master/Editor/grant/dashboard budget | PASS | Test handler effettivo con DB/provider chiusi sintetici |
| Contratto botanico Node e valori quota giornaliera/mensile iniziale | 7/7 PASS | Offline, fetch bloccato |
| Workspace Deno | 4/4 PASS | Offline, senza permesso rete |
| Suite handler generale | 39/40 | Un marker API storico atteso `admin-editor-20261125` contro API baseline `admin-editor-v3-20261130`; non modifica API e non blocca il nuovo handler |
| Runner browser JS candidato | Non eseguito | Chromium richiesto dalla versione Node assente; fallback Python Chromium riuscito, descritto sopra |
| Sessione reale di Marco | NON TESTATA | Identità/grant/ruolo reali verificati in aggregato, non login personale |
| Home/catalogo/PDP dopo Publish | PASS | HTTP 200, catalogo e PDP renderizzati, zero errori pagina |
| /admin/clienti-storici dopo Publish | PASS login staff | Pagina riservata raggiungibile, nessuna lettura nominativa |
| Riapertura titolare sul dominio dopo Publish | NON TESTATA | Sessione terminata; rinnovo self non disponibile. Nessun nuovo utente o grant creato. Riapertura reale già provata in preview con Edge/DB operativo |
| Qualità Gemini reale | FAIL/PENDING | Quote zero; test sintetici non certificano il modello |

Verifica aggregata dopo prove: **1 bozza tecnica, 3 revisioni, 20 sezioni memorizzate; 0 usage AI**. Nessun product_id catalogo per il documento tecnico, nessuna creazione/modifica Shopify o prodotto commerciale.

Archivio invariato: **5.450 clienti, 857 acquirenti, 4.593 senza acquisti, 952 acquisti, due grant archivio**. Letture aggregate soltanto, nessun nominativo in ricevute/log, nessun reimport o newsletter.

## Accesso e significato della persistenza

- Nuova scheda: https://onlinegarden.it/admin/products/new → **Scrivi a mano** → **Salva bozza**.
- Riapertura: https://onlinegarden.it/admin/bozze-editoriali.
- Esistente: Admin → Prodotti → scheda; l'UUID catalogo mantiene l'identità.
- Venti sezioni, appunti, SEO e storico persistono nel workspace privato. Non sono automaticamente proiettati in `product_current_values` o Shopify.
- Curiosità è persistita **nel documento privato**, non certificata come metafield Shopify; #78 non attivata da questo mandato.
- Revisionata/Pronta sono stati interni e non invocano sync o pubblicazione. Quote AI modificabili solo dal titolare Admin tramite comando esplicito; nessuna modifica effettuata in questa sessione.

## Rollback selettivo, verificato offline e non applicato

[Manifest e hash](manifest.json). Archivi Git allegati alla ricevuta: sette file frontend baseline e grafo **31 dipendenze** della sola Edge precedente; estrazione verificata byte-per-byte contro `14944f2`.

1. Per sospendere l'interfaccia: ricostruire frontend con override `VITE_MARCO_EDITOR_ENABLED=false`, oppure ripristinare soltanto i sette file frontend dell'archivio e pubblicare. I moduli aggiunti possono restare non raggiungibili; non toccare archivio o storefront.
2. Mantenere l'Edge con contabilità e quote 0/0 se si ritira solo la UI. La base Edge storica non ha questo budget: **non ridistribuirla con provider abilitato**, altrimenti il rollback toglierebbe il blocco spesa. Se indispensabile rollback Edge, prima bloccare le scritture/generazioni AI nella sola funzione con gate fail-closed, poi ripristinare il grafo storico nominativo `product-admin-ai`, senza distribuire API catalogo o archivio. Il ritorno al regime storico di spesa richiede mandato separato.
3. Non eseguire Restore, DROP, DELETE, migrazioni inverse, revoke staff o revert globale. Conservare integralmente bozze, revisioni, originali, ledger e budget.
4. Ricontrollare marker, dinieghi anonimi, quote zero, storico e aggregati; nessun restore operativo eseguito durante questo change.

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%. Rilascio tecnico autorizzato, spesa AI e sync Shopify non autorizzate.**

## Verifica finale produzione

Publish effettivamente osservato attraverso nuovi asset e modulo condiviso. Archivio aggregato finale invariato 5.450/857/4.593/952, due grant; grant catalogo attivi due Editor e un Admin (titolare anche Editor), nessuna modifica. Una bozza tecnica privata con tre revisioni conservata; quote 0/0 e usage 0 confermati dopo Publish. Nessuna AI live, scrittura Shopify, ordine, import, Cloudflare, checkout o funzione non nominata modificati. Scansione backend aggiornata: nessuna criticità, una informativa Storage preesistente; scansione approfondita non rieseguita per evitare ambiti estranei. Il nome Lovable e la visibilità restano modificabili dalle impostazioni di pubblicazione, non cambiati da questo rilascio.

Limiti concreti: sessione personale Marco e riapertura sul dominio del titolare non attestati in questo giro; modello reale e costo non collaudati e non autorizzati. Nessun blocco al salvataggio manuale verificato. Non confondere i test reali di persistenza con un PASS AI.
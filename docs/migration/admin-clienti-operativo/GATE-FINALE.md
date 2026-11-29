# Gate finale · archivio privato WooCommerce

**Preparazione completata. Rilascio bloccato. 0 clienti in produzione. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

| Condizione | Evidenza e decisione |
|---|---|
| Destinazione | Lovable conferma il backend Supabase attivo. PostgreSQL 17.6, progetto `iekwvvihjwghosqdxrdi`. Assenti archivio e ricevute delle vecchie migrazioni. |
| Compatibilità | Tabelle protette nello schema predefinito, Auth tramite API e importatore HTTPS collaudati in isolamento. Gateway Edge del progetto raggiungibile. Il nuovo endpoint risponde 404 prima della distribuzione. |
| Backup | **BACKUP_PRESENT_UI_CONFIRMED.** Il titolare ha verificato gli snapshot del 29 novembre alle 05:31:18 UTC e del 28 novembre alle 05:31:17 UTC. Restano pendenti la recuperabilità e la copertura puntuale di Auth, ruoli e ACL. [Ricevuta del titolare](https://github.com/Rosin355/your-e-commerce-blueprint/commit/390e3e664847716f281da33203df4188857c126a) |
| Privacy e identità | Modulo Word riservato consegnato al titolare fuori da GitHub. Nessuna approvazione privacy ricevuta. Il titolare deve approvare finalità, base e conservazione per entrambe le coorti, modalità di cancellazione, accessi, export e log. Associare privatamente entrambi gli UUID a identità personali confermate e documentare la decisione. |
| Autorizzazione e prova sul progetto | Serve autorizzazione del gestore per la specifica revisione, la migrazione, la singola funzione, il segreto temporaneo, il lotto, i due grant e la pubblicazione. Dopo il GO si effettua il probe con un ticket esclusivamente diagnostico. Il ticket del lotto può essere aperto solo dopo il controllo dei log. |
| Accettazione | UAT reale del titolare e di Marco pendente. Il controllo delle capability catalogo prima e dopo è obbligatorio. Parità amministrativa globale fuori dal rilascio dell’archivio. |

[Procedura applicabile e rollback](RILASCIO-2026-11-29.md) · [Guida operatori](GUIDA-OPERATORI.md) · [Verbali storici fino alla ricevuta del gestore](https://github.com/Rosin355/your-e-commerce-blueprint/blob/df4e462/docs/migration/admin-clienti-operativo/GATE-FINALE.md)

## Handoff operativo unico - verifica ricevuta 7f4d1cc

**Riscontro della PR #84 e consegna Codex del 29/11/2026:** branch `codex/archivio-clienti-admin-operativo`, revisione applicativa/documentale collaudata `7f4d1ccdeaed815cb146569e06330565d3917483` prima del presente verbale. La PR resta **Draft**. **0 clienti storici importati in produzione; schema, Edge Function `woo-customer-archive`, grant nominativi e Publish non applicati**. Fonte privata preflight: 5.450 clienti, 857 acquirenti, 4.593 senza acquisti, 952 acquisti riferiti ai customer. Shopify non modificato e newsletter non inviate.

**Decisioni/attestazioni mancanti, da raccogliere in una sola pratica privata:**

1. **Gestore Lovable Cloud:** attestazione verificabile sul backup visibile del 29/11/2026 05:31:18 UTC (o punto valido successivo) e sulla **ripristinabilita' effettiva** di dati, schema, Auth, ruoli e ACL/RLS, oltre a limiti, metodo di recupero e responsabile. Esistenza dello snapshot in UI non equivale a restore provato. **Non usare Restore sul progetto live per ottenere la prova.**
2. **Titolare + consulente privacy:** scelta esplicita, con base giuridica, informativa, finalita', conservazione e cancellazione, per **857 acquirenti** e separatamente per **4.593 senza acquisti attribuiti**. Se non e' dimostrata la necessita' per i non acquirenti, selezionare nel file riservato gli ID del **solo lotto autorizzato** (l'importatore supporta perimetro ridotto), senza dichiarare autorizzati tutti i 5.450 per il solo interesse newsletter. Nessuna iscrizione newsletter automatica; marketing `unknown` salvo prova.
3. **Titolare + gestore:** due identita' staff verificate privatamente, perimetro/import approvato, codice pratica, versione/rollback e GO distinto per SQL, funzione Edge, secret temporaneo, import, grant e Publish. Nessuna promozione Admin globale di Marco.
4. **Solo dopo GO:** seguire senza variazioni il [runbook di rilascio e rollback](RILASCIO-2026-11-29.md) per probe sintetico, attestazione privacy dei log, import privato, riconciliazione, permessi titolare/Marco, UAT autenticata e Publish. Verificare assenza di scritture Shopify e conservare conteggi aggregati nei report.

**Stato corrente:** `PREPARATO - GATE BACKUP/PRIVACY/AUTORIZZAZIONE APERTI`; `PENDING_CLIENT_ACCEPTANCE`; SAL 57,75%. Il presente aggiornamento e' solo documentale e **non** modifica il runtime o l'esito dei test del candidato.


## Risposta Lovable - verifica backup, 29 novembre 2026

**Ricevuta condivisa dal titolare (Lovable chat, commit indicato `4944501`; non riscontrato come head della PR #84):** "L'autorizzazione è acquisita: la documentazione conferma copertura di dati, schema e account Auth, ma gli strumenti disponibili non attestano ruoli/ACL né il recupero dello snapshot del 29/11; serve quindi una ricevuta verificabile del gestore, senza Restore in produzione". Lovable comunica **nessun import, deploy, Publish o intervento Shopify** e solo documentazione aggiornata nel proprio contesto.

**Valutazione:** il GO del titolare e' stato comunicato a Lovable, ma non sostituisce la ricevuta tecnica che attesta un recovery test, ne una base giuridica/retention verificata per entrambi i gruppi. Non richiedere ripetutamente all'agente Lovable di attestare cio' che non puo' vedere. Una richiesta di supporto al fornitore del servizio puo' fornire una conferma specifica del perimetro recovery o identificare prova isolata consentita. L'esistenza degli snapshot del 29/11 resta verificata da UI ma `restoreVerified=false`.

**Scelta operativa:** non fare import reale in assenza di privacy/perimetro approvato; mantenere 0 import, PR #84 Draft, frontend/Edge/ruoli attivi invariati, Shopify intatto, `PENDING_CLIENT_ACCEPTANCE` e SAL 57,75%. L'eventuale accettazione documentata di un rischio di recuperabilita' non deve essere confusa con una falsa prova di ripristino: qualunque deroga e' una decisione separata del titolare con piano di recupero indipendente e senza richiesta di dati personali in chat. 

## 29 novembre 2026 - grant di archivio effettivamente attivati in produzione

**Esecuzione reale autorizzata esplicitamente dal titolare nella conversazione del 29/11/2026.** Su Lovable Cloud progetto `95cad199-55fd-4870-9d5c-a2653edf88f5` (DB ref `iekwvvihjwghosqdxrdi`) sono stati verificati due e soli due account staff con sessione Auth email confermata: account titolare con ruolo `admin` (anche `editor`) e profilo staff di Marco con ruolo `editor`. La verifica e' stata condotta con query in sola lettura su `public.user_roles`, `public.profiles` e `auth.users`. Non pubblicare UUID/email nel verbale condiviso.

**Scrittura applicata in transazione**, con gate nominativo dei due account, controllo totale staff, controllo record fuori perimetro e `insert ... on conflict do nothing` in `public.woo_archive_page_admins`; riferimento interno `OWNER_APPROVED_20261129`. Riscontro SQL successivo: **`archive_grants=2`, `grant_audits=2`, `existing_role_rows=3`, `both_authorized=true`, `imported_customers=0`**. Nessuna modifica a `user_roles`, permessi catalogo, Shopify, Cloudflare o login pubblico. Protezioni ACL/RLS lato DB rimangono attive. La presenza del grant e la RPC positiva non sostituiscono l'UAT con sessioni browser reali di titolare e Marco; tali prove personali restano pendenti.

**Frontend:** pagina protetta `/admin/clienti-storici` pubblicata da Lovable nel rilascio precedente, asset `index-B2ZGww0w.js`, commit applicativo pubblicato `134f66b`; non e' richiesto un nuovo Publish per applicare grant DB. **Per vedere i clienti reali serve ancora l'importazione del file Woo originale dalla postazione privata**, con lotto compatibile con decisione privacy. Stato customer nel DB **0**. Newsletter 0 invii e marketing non assegnato. Stato accettazione personale `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75% invariato; non indicare l'archivio come popolato.

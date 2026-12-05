# Esecuzione additiva Lovable Cloud — 29 novembre 2026

**INFRASTRUTTURA DISTRIBUITA · 0 CLIENTI IMPORTATI · 0 GRANT ARCHIVIO · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Mandato e base

Il titolare autorizza alle 16:45 UTC schema isolato additivo e frontend archivio, senza sovrascrivere dati esistenti, Restore, nuove identità, permessi globali, Shopify o Cloudflare. Backup presenti in UI: 29/11 05:31:18 UTC e 28/11 05:31:17 UTC; restore non verificato, accettato per questa aggiunta non distruttiva. Questa decisione sostituisce il gate assoluto di attestazione riportato nei verbali precedenti, non prova un ripristino.

Sorgenti archivio PR #84 recuperati tramite connessione GitHub esistente dal branch `codex/archivio-clienti-admin-operativo`, revisione documentale `207da38b6fb6f962a61843086ee1231e98bba1e0`, riferita al candidato collaudato `7f4d1cc` / `f82b99a`.

Base frontend pubblica: asset `index-kMoBF-yp.js` e `index-jst0clO4.css` riletti via HTTPS e coincidenti SHA-256 con il manifest precedente. Sorgente documentato `d25292501a0d65aff5f28a6820f487836683bb78`; non è un’attestazione runtime fornita dalla piattaforma. Solo route, navigazione e hook archivio sono aggiunti a questa base; la schermata collaudata è copiata senza rifacimento. Tipi database rigenerati dal gestore. Le differenze V3 non pubblicate sono conservate in `artifacts/preview-v3-source-preserved.tar.gz`, nel Git precedente e, per i file nuovi, in `candidate-source/`; non vengono distribuite incidentalmente. Nessun altro backend Admin ridistribuito.

## Database

Applicata con successo tramite migration tool la sola migrazione `drizzle/migrations/0024_woo_archive_cloud_additive.sql` sul database esistente. Quattro tabelle `public.woo_archive_*`, vista marketing e RPC archivio. Nessuna scrittura su catalogo, Auth, ruoli o capability.

Adattamenti minimi rispetto al SQL del runbook: transazione gestita dallo strumento, preflight di collisione, privilegi espliciti immediatamente revocati prima della fine della transazione per preservare accesso esclusivamente RPC; confronto temporale `effective_at <= now()` spostato in trigger. Non allargate le letture dirette. Il SQL storico `sync/history/migrations/woo-archive-cloud.sql` non va eseguito nuovamente: installazione già registrata nel ledger Drizzle.

Letture aggregate successive: clienti **0**, grant archivio **0**, eventi marketing **0**, audit **0**, contatti eleggibili **0**. RLS abilitata su tutte e quattro le tabelle; SELECT diretto negato ad anon, authenticated e service_role su tabelle e vista. Nessuna policy permissiva. RPC raggiungibili solo dal service_role previsto, funzioni trigger non eseguibili direttamente. Il canale read-query ha respinto l’esecuzione della RPC `woo_archive_access`: limite atteso, non aggirato con nuovi privilegi.

## Edge e verifiche

Distribuita esclusivamente `woo-customer-archive`; ricevuta finale source/settings SHA-256 `cb7d0861218ceb5e0d417933441ddbff0ad663c791e754849430ddb009763b4a`, non attestazione crittografica runtime. Entrypoint e handler nel proprio percorso; CORS del SDK per il portale, trasferimenti privati senza CORS browser e richieste con Origin respinte.

Verifiche HTTPS reali: OPTIONS **200**, POST anonimo **401**, token invalido **401**, import senza ticket configurato **403**, trasferimento dal browser **403**; risposte di diniego nulle, cache private/no-store. Log Edge consultati: solo avvio, nessun corpo/ticket/PII nei log osservati. Questo non attesta i log di tutti i livelli del provider.

Test rapidi: quattro test handler simulati PASS, tre test proiezione/selezione privata/nessun consenso automatico PASS. Nessuna suite estesa ripetuta. Scansione database del 29/11 alle 16:58:40 UTC: zero critical/warn, una info Storage preesistente; scanner Wiz non configurato. Non equivale a nuovo deep scan del candidato. Avviso storico sul vecchio importatore Shopify distinto: quel percorso non è usato.

## Frontend, accessi e import

Anteprima `/admin/clienti-storici`: login staff, nessun 404, zero errori pagina; controllato desktop e 390×844, nessun overflow mobile. Non è verifica autenticata dell’archivio: `auth-session --self` rifiutata perché l’identità del richiedente non coincide con un account Auth disponibile. Nessun test user creato e nessun account selezionato dal solo ruolo. Accesso reale titolare/Marco **NON TESTATO**, nessun grant personale assegnato finché non verificate entrambe le identità.

Sorgente Woo reale sul dispositivo del titolare, non posseduta dall’agente. Nessun perimetro privacy con ID/retention documentato disponibile. Non è stato inventato un consenso né un lotto autorizzato. `WOO_ARCHIVE_TRANSFER` assente, nessun secret/ticket temporaneo creato; import chiuso. Probe HTTPS positivo a volume del lotto **NON ESEGUITO**: necessita la configurazione privata del ticket sulla postazione del titolare. Marker e ticket simulati verificati nei test, non spacciati per probe produttivo.

**Unica azione esterna per il trasferimento:** dalla postazione privata del titolare eseguire la procedura HTTPS dei punti 4–6 del runbook, sul solo elenco di ID coperto dalla decisione documentata di trattamento e conservazione: creare il ticket probe localmente, salvare il relativo `cloud-secret.json` come `WOO_ARCHIVE_TRANSFER` in Project Settings → Secrets, ottenere `reachable`, poi configurare il ticket import, eseguire `--apply` e rimuovere il secret. Non inviare CSV, ticket o secret nella chat. In assenza della decisione sui record, non eseguire `--apply`; non considerare automaticamente ammessa alcuna coorte.

## Rollback selettivo

Prima del primo import: trasferimento già chiuso, grant e dati vuoti; conservare schema/audit senza eliminare tabelle esistenti. Per ritirare solo la UI ripristinare i quattro percorsi UI archivio dalla base pubblica documentata e rimuovere la nuova pagina, quindi richiedere un Publish frontend separato; non usare un Revert generale che possa includere altri backend. Dopo import: revocare solo grant della pratica, ticket nuovo di rollback e ritiro del medesimo lotto attraverso l’importatore; l’handler rifiuta lotti divergenti e precedenti ticket. Le tabelle e il journal rimangono. Nessun rollback reale eseguito; dinieghi, replay e ticket collaudati soltanto nei test rapidi/storici documentati.

## Pubblicazione

Publish richiesto dopo il salvataggio del commit `134f66b1d4ea4361c97128bab2f90c5c493fd65a`; lo strumento conferma la programmazione, non il completamento né un ID deployment. URL previsto: `https://onlinegarden.it/admin/clienti-storici`. Non dichiarare accessi operativi finché verificati con le identità reali. Shopify e Worker Cloudflare: zero chiamate/scritture da questa esecuzione; zero email e newsletter. Questo aggiornamento documentale successivo non fa parte dello snapshot richiesto per la pubblicazione.

Verifica HTTPS/browser successiva: documento **200**, nuovo asset pubblico `/assets/index-B2ZGww0w.js`, `/admin/clienti-storici` mostra il login staff e non più 404, zero errori pagina. La route è quindi servita pubblicamente dietro accesso, **non è ancora un archivio consultabile dai due operatori**: grant 0 e import 0. Catalogo caricato con 9 collegamenti prodotto e nessun alert; una PDP carica i pulsanti Aggiungi al carrello/Acquista ora. Nessun carrello, checkout o ordine creato: checkout end-to-end non attestato. Scansione database ripetuta alle 17:02:47 UTC: una sola info Storage preesistente, zero critical/warn, Wiz non configurato. Nessun deep scan nuovo eseguito.
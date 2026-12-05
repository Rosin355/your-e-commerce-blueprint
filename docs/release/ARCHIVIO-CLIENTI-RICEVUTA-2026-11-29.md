# Archivio clienti storici — ricevuta operativa del 29 novembre 2026

**ARCHIVIO NON LIVE · BACKUP_NOT_VERIFIED per la recuperabilità · 0 clienti importati da questa esecuzione · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Versioni e verifiche effettive

- Progetto corrente: branch `codex/ai-product-editor-v3-20261127`, base `9cd81b1458a362bdc169c1a7030afea1fa9842c9`, inizialmente pulita. Nessun cambio ramo o merge.
- Revisione archivio indicata: `7f4d1ccdeaed815cb146569e06330565d3917483`, recuperata in lettura tramite la connessione GitHub esistente. Non disponibile come oggetto Git locale.
- Handoff del 29 novembre: assente nella revisione indicata (HTTP 404), presente nel branch archivio alla revisione documentale `207da38b6fb6f962a61843086ee1231e98bba1e0` (HTTP 200). Il runbook della revisione collaudata e il gate finale aggiornato sono stati letti, senza eseguire le loro istruzioni di scrittura.
- Database corrente: nessuna tabella `public` con nome contenente `woo` o `archive`; zero funzioni `public.woo_archive_*`, verificati tramite letture aggregate. Nessuna versione dello schema archivio installata.
- URL pubblico `https://onlinegarden.it/admin/clienti-storici`: documento HTTP 200, ma pagina renderizzata 404; nessuna intestazione «Clienti storici». Il solo HTTP 200 non prova la disponibilità dell’archivio.
- Nessun test locale già superato ripetuto. Nessuna nuova versione frontend o Edge distribuita in questa esecuzione. La disponibilità runtime della nuova Edge Function non è stata sondata in questa esecuzione; il runbook la registra come non distribuita.

## Backup: presenza distinta da ripristinabilità

Il titolare conferma in UI gli snapshot `2026-11-29 05:31:18 UTC` e `2026-11-28 05:31:17 UTC`: **BACKUP_PRESENT_UI_CONFIRMED**. Non è una lettura dell’inventario effettuata dall’agente.

La documentazione disponibile descrive snapshot giornalieri di schema e dati, conservati fino a circa 14 giorni, senza file Storage e senza PITR. Il ripristino documentato agisce sullo stesso progetto, è permanente, perde le modifiche successive allo snapshot, ripristina anche lo schema e rende il database indisponibile per alcuni minuti. Nessun Restore è stato eseguito.

Non è disponibile una ricevuta verificabile del recupero di questo progetto, né un’attestazione puntuale di ruoli e ACL/RLS. La consultazione ufficiale del 29 novembre, dopo la risposta del titolare delle 16:39 UTC, conferma che il ripristino giornaliero riguarda anche gli account utente come dati del database: account e modifiche delle password successivi allo snapshot vengono annullati. Questa copertura documentata di Auth non costituisce una prova di recupero dello specifico snapshot. Non si dichiara un restore riuscito dalla sola presenza dei backup. L’export completo documentato include gli account con hash delle password, ma non costituisce da solo una prova di recupero; non è stato avviato. Non sono stati creati database o ambienti alternativi.

Fonte verificata: [Backup e ripristino Lovable Cloud](https://docs.lovable.dev/features/database-backups). Non risulta documentato né disponibile tra gli strumenti offerti un canale agente per certificare il recupero del singolo snapshot senza Restore. Gli strumenti di stato progetto/database non sono una verifica dei backup e non sono stati usati come surrogato. Il ripristino documentato resta More → Database → Manage → Backups → Restore to this backup → conferma; non è stato avviato.

**Primo requisito essenziale non superato: recuperabilità produttiva attestata.** Il mandato ricevuto vieta di aggirarlo. Il titolare conferma di non possedere una ricevuta e di non dichiarare verificata la ripristinabilità. L’autorizzazione delle 16:39 UTC consente le verifiche e le preparazioni sicure, non sostituisce la prova mancante. Nessuna ulteriore richiesta di autorizzazione generica o di Restore in produzione.

## Altri riscontri da non trasformare in PASS

L’autorizzazione operativa è stata ricevuta e riconfermata dal titolare alle 16:39 UTC, ma è espressamente condizionata ai requisiti indispensabili. Non manca un’autorizzazione generica al rilascio. Il gate della PR continua a registrare come assenti la decisione documentata di trattamento per le due coorti e il riscontro privato delle due identità staff. Il mandato non documenta da solo base giuridica, conservazione e ID ammessi. Nessuna identità è stata dedotta dal solo ruolo Editor. Non sono stati richiesti CSV nominativi nella chat. Nessun lotto può essere considerato autorizzato per la newsletter.

È stato letto anche `sync/history/migrations/woo-archive-cloud.sql` della revisione collaudata: schema `public`, nessuna FK diretta ad Auth, accesso previsto tramite RPC e revoca dei privilegi diretti sulle tabelle. I vecchi impedimenti relativi a schema dedicato e import diretto PostgreSQL non sono riproposti: il candidato ora prevede HTTPS privato.

Il SQL, tuttavia, **non è stato certificato applicabile invariato**: non contiene GRANT sulle nuove tabelle nella sequenza richiesta dalle regole Cloud correnti e contiene `CHECK (... effective_at <= now())`, mentre le regole Cloud impongono un trigger per validazioni dipendenti dal tempo. Non è stato modificato, applicato né indebolito l’isolamento RPC per aggirare questi vincoli. Qualsiasi eventuale adeguamento deve preservare il diniego di lettura diretta e richiede una revisione tecnica esplicita; nessun nuovo sviluppo è stato avviato.

## Esito operativo

| Ambito | Risultato reale |
|---|---|
| Archivio | NON LIVE; pagina pubblica 404 renderizzata |
| Clienti importati | 0 in questa esecuzione; tabelle archivio assenti |
| Fonte | 5.450 clienti, 857 acquirenti, 4.593 senza acquisti, 952 acquisti: conteggi dichiarati nella fonte collaudata, non conteggi importati |
| Database/Edge | Nessuna migrazione o distribuzione eseguita |
| Titolare/Marco | Nessun grant archivio assegnato; ruoli globali e capability invariati da questa esecuzione |
| Shopify | Zero chiamate e zero scritture effettuate da questa esecuzione |
| Newsletter | Zero invii, iscrizioni o sincronizzazioni; requisito `unknown` senza prova conservato |
| Frontend | Nessuna pubblicazione; Admin V2 e codice applicativo non modificati |
| Documentazione | Ricevuta e roadmap aggiornate nel ramo progetto, senza dati personali |

**Unica prossima azione richiesta:** completare e rendere disponibile la pratica privata di rilascio già prevista dal runbook, iniziando dalla ricevuta del gestore sulla recuperabilità del punto di backup; includere le decisioni sul perimetro privacy e le attestazioni delle due identità senza pubblicarle in GitHub. La ricevuta di backup, da sola, non chiude automaticamente gli altri riscontri sopra né autorizza l’applicazione del SQL invariato.

Questa ricevuta non sostituisce i documenti della PR e non modifica i loro esiti di collaudo; distingue la revisione archivio da quella effettivamente presente nel progetto.
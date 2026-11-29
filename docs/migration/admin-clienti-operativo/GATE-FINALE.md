# Gate finale · archivio clienti privato

## Decisione operativa del 29 novembre 2026

**Preparazione tecnica completata. Scritture e pubblicazione sospese. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il database Lovable operativo non contiene lo schema archivio. L’endpoint dei backup risponde 403 e il materiale consultabile non documenta il ripristino della produzione né le scadenze approvate. Il preflight originale e la simulazione in memoria riconciliano 5.450 clienti, 857 acquirenti e 952 acquisti. Il nuovo candidato applica grant nominativi per i due operatori e separa il consenso marketing dalla storia Woo. La parità globale di Marco è un change indipendente.

| Gate | Stato e chiusura |
|---|---|
| Database, schema, sorgente, test isolati | Verificati. Riconciliazione completa e restore eseguiti su fixture. |
| GO produzione | Titolare e gestore registrano nel fascicolo riservato base giuridica, informativa, scadenze, due identità verificate e prova del backup pertinente. Serve una connessione privata del gestore al database del portale per trasferire il CSV direttamente. |
| Rilascio | Il gestore applica le due migrazioni, importa e riconcilia il lotto, assegna solo i due grant archivio e registra la versione del frontend. |
| Accesso e accettazione | Titolare e Marco collaudano separatamente ricerca, scheda ed export, con audit distinto. Accettazione personale pendente. |

[Procedura, rollback e verbale](RILASCIO-2026-11-29.md) · [Guida operatori](GUIDA-OPERATORI.md)

---

## Verbali storici del 27 e 28 novembre

I prospetti sottostanti descrivono le revisioni precedenti. La procedura applicabile al rilascio dell’archivio è quella del 29 novembre.


**Decisione operativa: BLOCKED.** Base della verifica: PR #84, revisione documentale `1d483152`. Il database esistente è stato interrogato soltanto con SELECT. Il browser e PostgreSQL locale hanno lavorato su fixture. Nessuna autorizzazione di fase è stata consumata. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## Identità e matrice dei permessi

Sul progetto Lovable collegato a Online Garden risultano due account staff distinti attivi con email confermata. Il conteggio per ruolo è 1 Admin e 2 Editor perché la persona con Admin ha anche Editor. L'attribuzione usa provvisoriamente l'unico account con Admin come riferimento tecnico e l'altro come candidato nominativo per Marco. Nome nei metadati, ruolo, cinque campi aggiuntivi e opt-in AI non attestano la titolarità. La ricerca mirata nelle fonti accessibili non ha fornito due attestazioni private indipendenti riconducibili allo stesso account. Validare anche che il riferimento Admin corrisponda al responsabile.

| Sezione o potere | Account con Admin | Candidato Marco | Effetto da validare |
|---|---|---|---|
| Ruoli DB attivi | admin + editor | editor | Per replicare i ruoli aggiungere solo admin, mantenendo editor necessario ai controlli catalogo. |
| Dashboard, prodotti, categorie, importazioni, pubblicazioni, impostazioni | Navigazione staff | Navigazione staff | Verificare separatamente menu, dettaglio e azione server per ogni sezione. Alcune voci sono segnaposto nella #84. |
| Catalogo nominativo | Grant abilitato, 8 capability, 17 campi | Grant abilitato, stesse 8 capability, 22 campi | Entrambi hanno edit, sync, drafts, images, categories, prices, publish, ai. Il candidato ha in più tags, product_gallery, product_formats, product_unpublish, product_archive. |
| AI per campi con opt-in | 0 opt-in nominativi | 3: seo_description, seo_title, tags | La sola aggiunta di admin mantiene i tre opt-in; confrontare le autorizzazioni effettive, inclusi eventuali percorsi Admin alternativi. |
| Diagnostica, comandi e letture riservate Admin | Supera il predicato di ruolo | Editor semplice escluso laddove il controllo richiede Admin | La promozione abilita ogni percorso basato su admin, inclusi i controlli RLS applicabili. Restano validi flag, approvazioni e vincoli operativi per singola azione. |
| Clienti storici, ricerca, dettaglio, export | Ammesso dal candidato #84 con sessione valida | Negato dal candidato #84 senza grant | Con admin globale usa la stessa RPC del responsabile. Schema ancora assente in produzione. Il grant limitato proposto nella #84 è superfluo per questa strategia. |
| Strumenti tecnici riservati a tech_admin | Nessun ruolo tech_admin | Nessun ruolo tech_admin | Non assegnarlo. |
| Account e personale | Le policy live di user_roles espongono lettura dei propri ruoli e gestione al service role; profiles limita lettura/modifica al profilo proprio oltre al service role | Stesse policy | Un ruolo applicativo admin non dimostra delega alla gestione di Auth, del progetto Supabase o del personale; verificare separatamente eventuali API privilegiate. |
| Shopify, eliminazione definitiva e pubblicazione | Dipendono anche da staff Shopify, API, feature flag e workflow | Idem | Nessuna assegnazione Shopify. product_delete assente da entrambi i grant; verificare che l'elevazione non apra percorsi distruttivi prima di approvare C. |

Le capability sono state lette da user_roles, admin_catalog_capabilities e admin_draft_ai_field_opt_ins. La matrice distingue le assegnazioni osservate dai comportamenti desunti dalla revisione della PR. La versione Edge pubblicata e la configurazione runtime devono essere confrontate prima di dichiarare parità effettiva.

## C · Change nominativo e rollback

1. Acquisire privatamente due riferimenti staff indipendenti, per esempio invito amministrativo identificato e attestazione del titolare ottenuta su un canale staff verificato. Legare entrambi allo stesso account Auth. Eseguire [la verifica parametrica in sola lettura](verifica-identita.sql) per ciascuna persona. Conservare nel registro riservato data, verificatore, esiti e riferimenti. In PR riportare soltanto esito aggregato.
2. Acquisire nel registro privato baseline di entrambi gli account: righe e relative chiavi in user_roles, grant abilitati, campi, opt-in, eventuali grant archivio, controlli di sessione e revisione runtime. Registrare anche le azioni Admin indirette. Far deliberare al titolare i cinque campi e tre opt-in differenti: conservazione motivata se il comportamento effettivo è già equivalente, oppure rettifica mirata con snapshot e rollback esplicitamente approvati. Fino alla decisione, nessuna attestazione di parità completa.
3. Solo nel change C autorizzato, l'operatore DB apre una transazione, ricontrolla gli identificativi attestati e la baseline, blocca le modifiche concorrenti ai grant interessati e verifica che il responsabile mantenga admin + editor e il candidato soltanto editor. Se la baseline è cambiata interrompe. Inserisce una singola riga user_roles per l'UUID verificato e il ruolo admin; registra privatamente ID della nuova riga, riferimento decisione e operatore. Esige una sola riga nuova. Un grant già esistente richiede riesame della provenienza. Le eventuali rettifiche nominate al punto 2 fanno parte del piano approvato. Nessuna copia cieca di privilegi.
4. Rileggere entrambi gli account e le differenze residue. Eseguire la UAT con due sessioni indipendenti. In caso di anomalia, revocare soltanto la nuova riga identificata dal suo ID, UUID e ruolo; ripristinare dai valori precedenti le sole altre righe modificate dal change. Verificare editor ancora presente, Admin del responsabile intatto e dati/audit preservati. Invalidare o rinnovare le sessioni secondo procedura autorizzata, riprovare pagina, URL diretto ed export. Le copie già esportate richiedono gestione sul dispositivo.

## Archivio, privacy e prova di recupero

Il preflight locale sull'originale con l'importatore di #84 in modalità verifica ha contato **5.453 account, 5.450 customer e 952 acquisti nella coorte**. Output esclusivamente aggregato. Il collegamento preparato usa ID storico univoco, nome, cognome, email e contatore. La destinazione prevista è woo_archive.customers, nel progetto esistente. Il consolidamento degli ID è atomico e il replay identico è idempotente. La selezione per ruolo avviene prima della scrittura dei soli cinque campi. Nessuna password, token, indirizzo, ruolo WordPress, consenso o associazione Shopify nella proiezione.

**Backup produzione: BLOCKED_UNVERIFIED.** La richiesta read-only di elenco backup fisici del progetto ha ricevuto 403 per privilegi insufficienti. Nelle fonti controllate non è emerso un verbale di restore del database pertinente. I backup locali di catalogo e sorgenti di rollback non coprono Auth, ruoli, ACL e database completo. Un punto di ripristino può esistere presso il gestore: disponibilità, copertura e tempi non sono stati attestati.

**Prova locale superata.** Il test crea un dump custom della fixture e lo ripristina in un database vuoto dello stesso PostgreSQL locale. Confronta numero clienti, somma contatori, numero eventi audit, RLS attiva, diniego SELECT sulle anagrafiche ed EXECUTE anonimo. Sul database di prova verifica anche parità delle risposte elenco/dettaglio/export dopo aggiunta del solo admin globale e perdita dell'accesso dopo la sua revoca, mantenendo editor. La fixture riproduce le dipendenze Auth con claim sintetici.

**Evidenza necessaria prima del GO A.** Il gestore autorizzato identifica privatamente progetto, backup e timestamp, ambito (dati, schema, Auth, ruoli/ACL, audit), eventuali elementi gestiti separatamente, finestra PITR, RPO e RTO concordati. Confronta con un verbale di restore recente della stessa catena e perimetro, comprensivo di controlli RLS, ruoli, conteggi ed esito applicativo. Se manca la prova, pianificare a parte il ripristino controllato in un ambiente privato autorizzato, compatibile e isolato, prima di avviare la migrazione. Conservare esito, durata, responsabile e riferimento all'evidenza, senza dati personali. Nessun restore sul progetto attivo in questo intervento.

**Checklist privacy da sottoscrivere prima di B.**

- Il titolare registra finalità, base giuridica e durata di archivio, journal, backup ed export. Le scadenze nel [piano di conservazione](README.md) sono proposte da approvare.
- Il custode identifica fonte/versione in privato, verifica ACL della postazione, cifratura, servizio DB e TLS, accessi minimi e copie di lavoro. Esclude CSV originario, parametri nominativi, corpi RPC e risposte da Git, log, analytics, registrazioni schermo e cache.
- Alla consegna verifica campi ammessi, conteggi, duplicati, permessi e audit. Custodisce gli export solo per la pratica autorizzata. Per rettifica o cancellazione applica la procedura del piano, aggiorna la fonte ammessa e impedisce la reintroduzione al replay o dopo restore.

## Quattro autorizzazioni distinte

| Gate | Condizioni e azione futura | Prova di uscita e rollback |
|---|---|---|
| A · Schema SQL | Backup ripristinabile provato, revisione database/ACL, proprietario e finestra approvati. Applicare solo il DDL di #84 sul progetto confermato. | Verificare tabelle vuote, RLS, ACL RPC, schema privato fuori dalla Data API e accessi negati. In caso di errore ritirare EXECUTE e accesso applicativo; conservare evidenze, rollback DDL solo con piano autorizzato. |
| B · Import privato | A collaudato, privacy e fonte approvate, writer verificato. GO separato per il lotto minimizzato. | Riconciliare 5.450 ID e somma 952 in DB, verificare il journal e il replay controllato. Una divergenza annulla la transazione. Dopo commit sospendere consultazioni e nuovi import; conservare audit e correggere il solo lotto tramite piano approvato. |
| C · Parità globale | Identità e riferimento del responsabile verificati, differenze risolte, prova backup, rollback e consenso nominativo specifico. L'elevazione influenza anche sezioni già in produzione. | Collaudo incrociato delle sezioni e delle azioni; se fallisce, seguire il rollback nominativo sopra. Gate autonomo dal caricamento clienti. |
| D · Distribuzione e Publish | A e B accettati; C accettato per presentare entrambi gli operatori con pari accesso. Verificare revisione runtime, preview autorizzata e privacy del traffico. | Collaudare sessioni reali e download. Annotare versione frontend prima/dopo. In caso di errore ripristinare la versione precedente, fermare download e verificare i dati conservati. Il Publish non autorizza altre fasi. |

## Guida operativa e UAT

Per responsabile e Marco la sequenza prevista è la stessa: autenticarsi con l'account personale, aprire **Admin → Clienti storici**, confrontare il totale Woo, cercare per nome/email/ID, applicare il filtro con o senza acquisti e aprire la scheda per consultare l'email e il contatore storico. Per l'export verificare il totale filtrato, scegliere la motivazione e salvare il CSV nella destinazione privata della pratica. Nessuna transazione ordine è ricostruita dal contatore. Se l'accesso viene negato, registrare data, sezione ed esito senza screenshot nominativi e far verificare il grant.

| Prova | Verificata in isolamento | Accettazione successiva |
|---|---|---|
| Pagina Admin clienti, filtri, pagine, scheda, export | PostgreSQL e 3 prove browser incluse le regressioni del registro. Confermati filtro export, motivo, audit e blocco per errore di audit. | Due sessioni personali, stessa selezione autorizzata e stessi risultati, audit separato per attore; i totali reali si controllano solo dopo B. |
| Anonimo, cliente, Editor semplice, sessione revocata | Diniego via ruoli/claim sintetici; tabelle e journal inaccessibili al client. | Verificare sessione scaduta, revoca, JWT firmato, POST via PostgREST, URL diretto, cache e assenza di PII nei log. Confrontare le risposte di diniego e l'impossibilità di scaricare dati. |
| Parità Admin fuori archivio | Controlli di diagnostica e policy catalogo su fixture. Nessuna scrittura Shopify. | Due sessioni fresche, stessa revisione, feature flag e condizioni: confrontare dashboard, prodotti, bozze, categorie, importazioni, pubblicazioni, impostazioni, diagnostica e strumenti tecnici; distinguere visibilità, lettura e azione autorizzata. Collaudare capacità di scrittura su fixture o simulazione autorizzata e verificare esclusione di product_delete. |
| Gateway e distribuzione | Il browser locale usa mock; PostgreSQL locale usa claim di prova. Il database live è stato solo letto. | Servono schema autorizzato, sessioni staff controllate e autorizzazione al collaudo. Assenza dello schema impedisce la prova reale delle RPC; una lettura dell'archivio scriverebbe il journal. Nessun nuovo progetto Supabase previsto. |

Registrare per ogni caso data, revisione, profilo, esito atteso/osservato, approvatore e riferimento privato. Bloccare l'apertura agli utenti se identità, backup, isolamento, audit o parità effettiva restano incerti.

## Ricevuta del 28 novembre 2026

Il preflight locale sull’originale privato ha riconciliato 5.453 account, 5.450 customer, 857 acquirenti e 952 acquisti della coorte. Il quarto controllo ferma anche snapshot con totale acquisti corretto ma un numero errato di acquirenti. Nessun nominativo è stato copiato in Git. Le 953 transazioni complessive rimangono prive di dettaglio. In produzione, sul progetto Lovable collegato, le tabelle clienti e audit non risultano presenti. La route staff restituisce 404. Clienti realmente importati 0.

Il collaudo PostgreSQL locale ha verificato import ripetuto, divergenza, RLS, audit, dump e restore. Il browser locale ha superato la prova di filtro, dettaglio ed export simulato. La prova del restore di produzione e l’approvazione di finalità e conservazione sono pendenti. L’ultimo controllo documentato dell’elenco backup ha restituito 403. Il titolare può sbloccare l’archivio approvando **un unico verbale privato di messa in esercizio** con ricevuta di ripristinabilità riferita al progetto esistente e finalità e tempi di conservazione sottoscritti. Il GO deve comprendere schema, import e finestra di distribuzione.

### Parità amministrativa di Marco

La lettura aggregata conferma un account Admin+Editor e un secondo account Editor, entrambi con le otto capability di catalogo. Il primo ha 17 campi e zero opt-in AI, il secondo 22 campi e tre opt-in. La [proposta SQL di parità completa](parita-admin.proposta.sql) aggiunge Admin all’Editor nominativamente verificato, mantiene Editor e porta i grant di campo e gli opt-in alla baseline del responsabile. L’esecuzione predefinita termina con rollback. Su PostgreSQL effimero sono stati verificati identità errata, simulazione, applicazione, parità dei campi e rifiuto della ripetizione a baseline cambiata.

Il titolare può sbloccare la parità autorizzando **un unico change nominativo privato** che identifichi entrambi gli account per UUID ed email confermata e accetti espressamente il differenziale. Per il candidato osservato la parità esatta ritirerebbe cinque campi aggiuntivi e tre opt-in AI. La proposta SQL può essere usata con psql -X e le variabili private `owner_id`, `owner_email`, `staff_id`, `staff_email`, `approval_ref`. La modalità `apply_change=on` è riservata al gestore dopo il GO e il salvataggio della baseline con ID delle righe, riferimenti e timestamp di grant e opt-in. Lo script verifica identità, ruoli, differenziale e stato degli account in un’unica transazione. Il rollback revoca la sola riga Admin aggiunta e ripristina i valori e le tre righe conservati nella baseline privata. Non assegnare tech_admin o accessi al personale Shopify. Zero promozioni reali.

**UAT con Marco** — dopo rilascio, aprire due sessioni staff personali, verificare permessi effettivi su dashboard, catalogo, bozze, categorie, pubblicazioni, diagnostica e archivio. Per l’archivio confrontare totali reali, ricerca, filtri, paginazione, dettaglio ed export motivato con due eventi audit distinti. Conservare nella ricevuta soltanto revisione, esito e riferimento al change.

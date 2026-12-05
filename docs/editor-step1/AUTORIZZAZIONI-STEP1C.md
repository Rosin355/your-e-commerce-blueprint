
## Matrice della policy ordinaria candidata

Le generazioni V1 richiedono identità nominativa e grant preesistenti. Marco mantiene il ruolo Editor. La lettura economica e la sospensione richiedono l’identità del titolare e il ruolo Admin verificati sul server. L’installazione lascia selezionata la versione pilota. [Procedura, matrice e rollback](../release/admin-marco-ordinario/RILASCIO.md)

## Chiusura AI della nuova bozza · 24 novembre 2026

Il 24 novembre, dopo il collaudo PostgreSQL, sono stati attivati e verificati tre opt-in per le sole nuove bozze di Marco: seo_title, seo_description e tags. Il registro globale tags.ai_allowed resta falso. Il collaudo reale con il distinto operatore tecnico ha registrato una richiesta con elenco dei campi editoriali aggiuntivi vuoto. I suoi tre metadati hanno usato il fallback. La verifica personale dei tre campi con il grant di Marco resta aperta. [Stato di rilascio e rollback](../release/PR73-CHIUSURA-AI.md)

## Preflight grant B per test AI operatore — 19 novembre 2026

**Stato: PREPARATO DA LOVABLE IN SOLA LETTURA, NON ANCORA AUTORIZZATO / NON ESEGUITO.** Lovable riferisce che il grant B (fingerprint `21ed8fbc`) e' collegato univocamente alla sessione dell'operatore attuale, con ruoli admin+editor, attivo, 7 capability e 14 field_keys, baseline `2026-11-13 11:00:44 UTC`. Il grant A di Marco (fingerprint `437eb03e`) ha gia' 8 capability/17 campi, aggiornato `2026-11-18 20:29 UTC`, e non deve essere modificato.

**Variazione proposta su consenso separato:** sul solo grant B aggiungere `ai` e `key_benefits,key_features,special_bullets`, conservando le liste esistenti in ordine, ruolo, stato attivo e ogni altro campo. Eseguire una UPDATE condizionata alla completa baseline e al riferimento account verificato: esattamente una riga o STOP senza retry. Readback 8/17 su B, A byte-identico e ruoli invariati. Evitare esposizione di email, UUID e segreti nel report.

**Non incluso:** nuova generazione AI (puo' avere costi e scrivere un journal), nuovo Publish, Shopify, salvataggi su prodotti ACTIVE o modifiche a flag. Dopo eventuale PASS G-B, ricaricare Admin e provare soltanto la visibilita' dei controlli AI; un test reale va autorizzato separatamente su DRAFT tecnica e fatti confermati. Per i documenti cliente distinguere sempre il test dell'operatore dal collaudo vero con Marco.

---

## Publish F-P PASS — 18 novembre 2026, release editor AI Marco

**Autorizzazione proprietario F-P consumata; esito PASS secondo report Lovable.** Un solo Publish su `onlinegarden.it` dal checkout `f54bf87`, che differisce da `66ab158` solo per due documenti. Frontend asset `index-CMoOo4zb`, precedente `index-7LGwLIzQ`, etichetta di release SEO invariata e **non diagnostica**. Build PASS, scan sicurezza senza findings gravi; controlli post-publish home/catalogo/PDP/ricerca, carrello, checkout raggiungibile e Admin operatore OK. L'anteprima/caricamento Admin operatore non prova la visibilita' AI nel login Marco; nessun salvataggio, sync Shopify, AI reale, nuova migrazione, grant o Edge deploy autorizzato da F-P.

**Rollback frontend verificabile come percorso, non eseguito:** versione SEO P1 del 12/11 dalla cronologia Lovable, commit `bd9b9d6` (registrazione `76ef108`), asset precedente `index-7LGwLIzQ`. Ripubblicazione su richiesta separata; `ccf72e1` contiene gia' l'editor AI e NON e' la versione rollback. DB e backend non vengono ripristinati da un rollback UI.

**Prossimo gate T/A:** sessione reale dell'account Marco, su DRAFT tecnica autorizzata e identificata, con test senza mutazioni prima di una sola generazione AI reale a budget massimo esplicitamente autorizzato. Nessun altro account deve ricevere `ai`; mai usare Shopify pubblicati per la prova. Solo dopo la verifica del flusso completo il cliente potra' accettare il rilascio. I flag Shopify sync sono attivi, ma l'azione e' manuale; non premere "Aggiorna sul sito" senza gate S distinto.

---

## Step G PASS — 18 novembre 2026; F-P in preparazione

**Step G: COMPLETATO** su unico grant nominativo di Marco. Lovable ha identificato il profilo attraverso nome, riferimento di approvazione e ruolo solo editor, pur senza poter leggere direttamente l'account Auth, e ha effettuato una sola UPDATE compare-and-swap sul grant A, 1 riga interessata; timestamp post-update 18/11/2026 20:29:06 UTC. Grant B dell'operatore tecnico invariato. Lettura indipendente aggregata, senza email/UUID: 2 grant attivi; **esattamente 1 con 8 capability e 17 field_keys incluse `ai,key_benefits,key_features,special_bullets`**, esattamente 1 con 7 capability e 14 campi. Nessuna modifica Auth/ruoli/RLS/Shopify per lo Step G. Login personale Marco e funzionalita' AI reale NON ancora collaudati.

**Rischio pratico pre-Publish:** `PRODUCT_ADMIN_WRITES_ENABLED` deve essere realmente `true` per le operazioni editoriali; `PRODUCT_ADMIN_WRITE_MODE`, scope canary e flag Shopify sync richiedono lettura diagnostica attuale con sessione Admin autorizzata, senza mostrare secret o cambiarli. La presenza dei soli nomi delle variabili e la lettura storica 12/11 non costituiscono PASS. La logica corrente assegna `catalogMode=full` agli editor con grant `edit`/`drafts`, ma altri rami operativi usano i flag e le protezioni canary; verificare comportamento effettivo senza presumere editing di ogni prodotto. Il flag Shopify sync può restare disattivato per un collaudo iniziale su bozza, non promettere la pubblicazione prodotto.

**Prossimo gate F-P:** ricontrollare in sola lettura config effettiva e anteprima dell'Admin, una bozza non commerciale autorizzata come target futuro, compatibilita' sito pubblico e Customer Accounts flag OFF; poi ottenere consenso esplicito Publish della sola UI della PR #56. Dopo Publish T (test Marco, bozza tecnica e salvataggio approvato), A (una proposta AI reale con costo massimo concordato) e S (sync Shopify tecnico DRAFT eventualmente separato). F-P non e' autorizzato da G. Nessuna nuova migration/deploy/grant o scrittura commerciale da questa nota.

---

## Step G — identificazione nominativa preparata, 18 novembre 2026

**G PREDISPOSTA — NON ESEGUITA, nessun consenso live derivante da questa nota.** L'agente Lovable ha completato il preflight in sola lettura. Grant A (impronta anonima nel report owner `437eb03e`) attribuito al solo profilo denominato Marco da tre concordanze: nome, email del profilo e riferimento nominativo d'approvazione; ruolo **solo editor**, con 7 capability e 14 field_keys. Grant B (`21ed8fbc`) appartiene all'operatore tecnico, ruoli admin+editor, e deve rimanere immutato. **Limite**: il ruolo di lettura non ha accesso diretto ad Auth per certificare identita' della sessione; dichiararlo nel postcheck. Le impronte anonime non sono id di database e non devono essere usate come selettori SQL.

La **sola variazione ammissibile** una volta autorizzata nominativamente dal proprietario: al solo Grant A, aggiungere capability `ai` e tre field_keys `key_benefits`, `key_features`, `special_bullets` senza cambiare i 7 e 14 precedenti, l'account/ruolo, enabled, o nessun'altra tabella. Target 8 capability e 17 campi. UPDATE con compare-and-swap sullo stesso `user_id` del profilo collegato, `enabled`, arrays completi e `updated_at` baseline **12/11/2026 09:13:55 UTC**; se non corrispondono esattamente i valori -> **STOP senza retry**. Righe UPDATE attese esattamente 1. Readback riservato verificando Grant A 8/17, Grant B byte-identico, numero grant/ruoli invariato; nessun email/UUID nei log pubblici/Git.

**Flag ancora da leggere in sessione Admin:** Lovable puo' vedere i nomi delle chiavi ma non i valori correnti di modalita' Admin, salvataggio e Shopify sync. Ultima attestazione 12/11 riferisce salvataggio ON, canary, sync OFF: **dato storico, non validazione corrente**. Non modificarli implicitamente e non affermare che Marco possa usare tutte le schede finche' `/admin/settings` non e' verificato da sessione autorizzata. G non autorizza Publish, AI reale/costi, Shopify sync, migrazioni o altri grant.

**Percorso consegna:** dopo PASS G, verifica flags/modalita' effettive -> F-P Publish dedicato -> T collaudo Marco con una DRAFT tecnica e autorizzazione distinta A per una sola proposta AI; verificare funzionamento reale prima di accettazione.

---

## Step B PASS — 18 novembre 2026; Step G nominativo in attesa

**Step B: COMPLETATO, come riportato dall'agente Lovable autorizzato.** Deploy nativo mirato di `product-admin-api` e `product-admin-ai` dal checkout `3be5644`, con entrambi i deploy riusciti e nessun altro servizio coinvolto. Impronte pacchetti inviate: API `b021753c...69628f`, AI `f344e367...87acef`, entrambi gli entrypoint `d04f4eaa...9a21c2` e `ed53a254...19a4d7`, _shared `76953550...b37bdd`. OPTIONS 200, POST non autenticato con azione di lettura 401 su entrambi, Admin autenticato (sessione autorizzata diversa da Marco) dashboard/statistiche 200. Il 422 su POST vuota alla funzione AI precede il controllo Auth ed e' comportamento da preservare/monitorare, non autorizzazione di accesso. **Limitazioni**: non leggibili deployment ID e bundle runtime, log vuoti forse ritardati, valori flag di scrittura/sync non attestati, controllo browser Marco non eseguito. Codice inviato != prova esaustiva del runtime.

**Step G: NON ESEGUITO, consenso distinto richiesto.** Query aggregata read-only sul Cloud esistente ha confermato **2 grant attivi** con gli stessi 7 valori `edit,sync,drafts,images,categories,prices,publish` e gli stessi 14 `field_keys`: `title,description,short_description,optimized_description,seo_title,seo_description,nome_botanico,nome_comune,periodo_di_fioritura,periodo_di_messa_a_dimora,periodo_di_raccolta,periodo_ottimale_di_potatura,difficolta_di_coltivazione,faq`. Definizioni `description,short_description,optimized_description,key_benefits,key_features,special_bullets` confermate visibili/editabili/ai_allowed e non manual_only. Poiche' **entrambi i grant hanno valori identici**, NON e' possibile scegliere quello di Marco dalla sola lista di capability: serve individuazione nominativa privata, verificata con evidenze preesistenti/utente e confronto di ruolo. Non pubblicare email, UUID o credenziali nei log/documenti. Se l'identificazione non e' univoca, STOP senza UPDATE.

**Variazione ammessa soltanto con G autorizzato**: sull'unico grant identificato di Marco, preservare abilitazione, 7 capability e 14 campi esistenti; aggiungere `ai` e `key_benefits,key_features,special_bullets` (8 capability/17 campi), nessun'altra operazione. Eseguire update con condizioni di concorrenza e readback che preservi riga e ownership; verificare l'altro grant byte-identico e nessuna modifica a ruoli/Auth/RLS/default grant/prodotti. Valori dei flag amministrativi da verificare, non cambiare senza autorizzazione separata. G non autorizza Publish o generazioni AI; F-P e A restano separati.

---

## Step B — preflight mirato Lovable, 18 novembre 2026

**B: PREPARATA, NON AUTORIZZATA/DEPLOYATA in questa nota.** Risposta read-only Lovable: checkout al momento della sua lettura `01fa0f1` pulito, merge PR #56 e commit Step M `98ef90a` presenti, codice `product-admin-api`/`product-admin-ai` e dipendenze transitive `_shared` presenti (27 file importati). Ultima revisione del codice server riportata `8ed1454`. `LOVABLE_API_KEY` presente senza esposizione, `ADMIN_AI_MODEL` non impostato (default dichiarato `google/gemini-3-flash-preview`), flag `PRODUCT_ADMIN_*` presenti ma valori non attestati. Il checkout corrente puo' avanzare per commit documentali: registrare **SHA reale e hash dei sorgenti inviati immediatamente prima del deploy**, non bloccare sul solo `01fa0f1` storico.

**Sequenza proposta, subordinata ad autorizzazione B esplicita:** (1) conferma progetto e ambiente, checksum delle due funzioni e dipendenze, percorsi di recupero basati su sorgenti storiche `cb7fc57` per API e `096a435` per AI e compatibilita' delle rispettive dipendenze `_shared`; (2) controllo non mutante minimo dell'Admin pre-deploy; (3) deployment nativo **esclusivamente** delle funzioni `product-admin-api` e `product-admin-ai`; (4) OPTIONS/401-403 e log avvio; (5) controllo **autenticato di sola lettura** della parte Admin precedente con sessione autorizzata, se disponibile, oppure dichiarazione NON PROVATO senza impersonare Marco. Gli HTTP 401/403 e OPTIONS 200 da soli non certificano che la funzione sia avviata o che l'Admin autenticato continui a funzionare. Se deployment parziale/errori/regressioni: STOP, non procedere a G/F-P e presentare piano di recupero prima di qualsiasi ridistribuzione correttiva. Nessun retry cieco. Lo strumento non permette attestazione diretta bundle runtime: impronte provano solo il pacchetto inviato.

**Non autorizzato da B:** nuovi SQL, grant Marco o altri utenti, modifica prezzi/prodotti Shopify, Publish, generazione AI reale o costo, restore; i gate G/F-P/T/A/S rimangono distinti. Un modello preview e chiavi presenti non equivalgono a una generazione AI reale riuscita; questa sara' testata solo nel gate A con budget definito.

---
## Live Step M PASS — 18 novembre 2026

**M — COMPLETATA, verificata.** Autorizzazione owner tramite chat Lovable per un solo batch nativo con pending 0016/0017 + guardia tecnica 0018; tool riferisce una sola transazione conclusa senza retry. Lettura indipendente: 19 registrazioni nel journal Drizzle, id 17/18/19 e hash/when esatti: 0016 `7c8ea0e61251667a9b049083dcada80e91ebf75b3e4111c640f847e7abb0097b`, 0017 `1f00aea53258b114f905d6a343f1057b1ae2d8c89823e78873354de8f9abc1c2`, 0018 `4bf334f311fe358c2dbda4de5a3ed1a2cda67e95be6f396854acfe5332596636` / `1795026931856`. ACL journal controllate in sola lettura: postgres owner; RLS ON; no policy; servizio SELECT/INSERT senza UPDATE/DELETE, client non autorizzati. Il commit 0018 `98ef90a` e' gia' su main; nessun sync manuale da fare.

**Scope della M consumato:** non abilita deploy B, grant G, Publish F-P, collaudo T, AI reale A, sincronizzazione Shopify S o restore. Le precedenti righe NO-GO M sono cronologia superata. **B/G/F-P/T/A/S restano IN ATTESA**. Nuovo editor AI per Marco NON ancora utilizzabile live; non segnare consegna completata. Se Lovable non espone manifest dei bundle Edge, distinguere sempre versione sorgente inviata da runtime effettivamente attestato.

---

## Decisione tecnica successiva: percorso A preferito, non autorizzato (18 novembre 2026)

## Percorso A scelto — preparazione finale 18 novembre 2026

Il proprietario ha fornito il contratto tecnico del tool e scelto **0016/0017 canoniche + futura 0018 tecnica**, non il concatenato. Le precedenti note BLOCKED per contratto mancante sono superate dalla verifica mirata di [ATTIVAZIONE-STEP1C.md](ATTIVAZIONE-STEP1C.md). Snapshot intermedi non richiesti dai percorsi verificati; nessuno artificiale. Conflitto con main risolto nel branch PR, copie/hash preservati e prova offline estesa al batch a tre entry. La review merge potrà essere READY dopo CI finale verde; nessun consenso a esecuzione.

Futura M dovrà includere esplicitamente una sola chiamata nativa e la 0018 tecnica generata, con applicazione atomica 0016→0017→0018, adozione esatta degli artefatti prodotti e postcheck delle tre righe. Non preapprovati nome/when/hash della vera 0018; fixture non utilizzabile in produzione. Nessuna nuova chiamata in caso di dubbio senza rilettura. M/B/G/merge/Publish/AI/sync restano approvazioni distinte. Workflow GitHub senza deploy; hook esterni Lovable NON VERIFICATI, da considerare nella decisione separata di merge. Runtime Edge non attestato e nessuna consegna Marco.

Il proprietario ha ricevuto da Lovable una specifica del tool nativo: file SQL UTF-8 hash SHA-256 completo, `created_at=when` del journal, custom `generate --custom` con nome e timestamp generati al momento, singola transazione SQL+history, replay tramite confronto `when` e **non hash**. In base a questa dichiarazione, **percorso A preferito**: mantenere byte-identiche le due migrazioni 0016/0017 gia' testate e farle applicare tutte insieme dal migratore nel contesto di **una sola chiamata Lovable** che genererebbe anche 0018. La proposta del tool nativo e' un piano, non una prova live; non eseguire 0018 o SQL senza consenso operativo separato.

**Blocco pre-merge:** PR #56 e' ancora draft e GitHub segnala `mergeable=false`; risolvere/confutare i conflitti con main senza perdere codice, quindi ricontrollare hash, transazione offline e CI. La branch include 0016 e 0017 con due voci in `meta/_journal.json`; non sono presenti i rispettivi `0016_snapshot.json` e `0017_snapshot.json`. Dato che si tratta di migrazioni SQL manuali/custom, verificare nella **versione Drizzle installata** se snapshot aggiuntivi sono realmente necessari; non crearne di inventati o vuoti soltanto per soddisfare un piano Lovable. Per A, il marker 0018 deve essere una nuova entry con `when` successivo, generata dal tool e registrata nel repo; non duplicare 0016/0017 ne' inserirle manualmente in history.

**Separazione autorizzazioni:** preparazione Git/CI senza scritture live; autorizzazione specifica merge F-M; autorizzazione specifica M per unica chiamata migratore nativo con tutte le pending (0016/0017/0018), guard ACL attive e postcheck; B per due Edge, G nominativo per Marco, F-P per Publish, T/A per prova reale. Le incertezze M-01 (runner prima dell'esecuzione) e M-02 (bundle Edge attivo) restano rischi residui; il percorso A non li certifica automaticamente. Vietato restore DB come prova e retry non riconciliato.

# Step 1C — registro approvazioni separate

## Pacchetto unico Lovable — BLOCKED, 18 novembre 2026

Confermata la dichiarazione Lovable di singola chiamata atomica/una riga; manca il **contratto di registrazione/replay** che riconcili hash, created_at/when e identificazione con una entry Git. [Evidenze e unico chiarimento da chiedere](ATTIVAZIONE-STEP1C.md). Nessuna equivalenza presunta, nessuna scrittura manuale history: SQL/copie/journal/checksum invariati. Il merge non è autorizzabile da questo esito; nessuna operazione live o contatto Lovable avviato. Test di un pacchetto canonico nuovo non eseguiti perché il prerequisito manca. Nessun READY FOR MERGE REVIEW.

## Preflight M alternativa — nuove evidenze del 18 novembre 2026

**Decisione: NO-GO alla richiesta di autorizzazione M alternativa nella forma attuale. Nessuna scrittura autorizzata o eseguita.** La volontà del proprietario di valutare i controlli fail-closed è registrata: l'assenza delle attestazioni M-01/M-02 non viene trasformata automaticamente in obbligo di attendere il supporto. Resta però da identificare e confermare il percorso operativo che eseguirà davvero il batch Drizzle unico; non basta il nome di un tool di migration. Baseline remoto 6b67169, modifiche precedenti preservate.

| Verifica richiesta | Nuova evidenza | Esito e limite |
| --- | --- | --- |
| Backup DB recuperabile | Nel pannello autenticato del progetto Lovable corretto, Altro → Database → Manage → Backups, osservati 15 backup giornalieri dal 4 al 18 novembre; ultimo **18/11/2026 05:28:12 UTC (06:28:12 Europe/Rome)**, con comando **Restore to this backup** disponibile, come per i precedenti | **PASS disponibilità di un punto di ripristino concreto offerto dalla piattaforma.** Nessun backup creato/scaricato, nessun pulsante restore premuto. Integrità end-to-end, durata e risultato effettivo di un restore NON VERIFICATI; un backup giornaliero non promette recupero delle scritture successive |
| Un solo batch Drizzle ed esecutore | Esecutore tecnico previsto: processo Node, comando versionato `node node_modules/drizzle-kit/bin.cjs migrate --config=drizzle.config.ts`, cartella drizzle/migrations e una sola history. Verificati nel pacchetto installato i percorsi pg/postgres-js verso il migratore ORM e la transazione comune a tutte le pending | **PASS statico della transazione; BLOCCATO percorso operativo live.** Non identificato un operatore/runner già disponibile che possa invocare esattamente quel comando sul Cloud corretto, con checkout congelato ed esclusione di altre catene/deploy automatici. La connessione query non è un migratore e il tool Lovable non è attestato equivalente. Nessuna URL o credenziale letta, nessun runner avviato |
| Pending e checksum | Nuova SELECT history: 16 righe 0000–0015, confronto automatico 16/16 SHA-256/when corrispondenti. Solo 0016/0017 pending; copie Supabase byte-identiche. Journal confirmed/RPC assenti, history Supabase ultima 20261110135043 | **PASS** sullo snapshot letto; ricontrollo obbligatorio immediatamente prima di una futura esecuzione approvata |
| Guardie ACL fail-closed | SQL 0017 immutato: owner reale della tabella creata, membership MEMBER/USAGE/SET, superuser/CREATEROLE, diritti effettivi e MAINTAIN; REVOKE ALL service_role, poi SELECT/INSERT; revoche client/RLS conservate. Riletti i test con owner service_role e membership ereditata/SET-only respinti e rollback di entrambe le pending/history | **PASS codice/prove offline già eseguite.** Riconfermata CI SUCCESS di 4bdf443, PostgreSQL 17 e browser/app. Nessuna nuova suite generale. Efficacia transazionale sul live condizionata al medesimo esecutore/batch, non dimostrata dal tool generico |
| Backend precedente | Letti chiamanti storici di admin_update_product_field e reserve_product_ai_generation; stessi parametri/risposte attese. Confronto automatico: ramo update precedente 0013→0016 byte-identico. Corpi RPC live ancora uguali alle baseline precedenti, come confermato dalle impronte. Nessuna tabella/colonna precedente rimossa, nessuna assegnazione ai | **PASS compatibilità statica dei contratti esaminati. Runtime Edge NON ATTESTATO**, nessuna certezza su quale sorgente o configurazione sia attiva; rischio M-02 rimane da accettare esplicitamente per l'alternativa |
| Versioni applicative recuperabili da Git | Risolti e letti oggetti Git: API cb7fc573e2b8c8d4838bb49cec38b74961d39e78; AI 096a435f0c0f6ba9722c67fbba2d1b8508678bc3; baseline applicativa e3a109e60550fee922e3263d348563d3ed7baf99 con sorgenti e package-lock leggibili. Riferimenti storici già documentati, non identificati come runtime corrente | **PASS recupero dei sorgenti.** Ricostruzione e redeploy possibili come percorso futuro, ma nessuna build/reinstallazione/deploy qui; ambiente, dipendenze/configurazioni server e risultato del recupero non certificati. NON è rollback runtime certificato né backup del DB |

Checksum correnti riconfermati: 0016 `7c8ea0e61251667a9b049083dcada80e91ebf75b3e4111c640f847e7abb0097b`; 0017 `1f00aea53258b114f905d6a343f1057b1ae2d8c89823e78873354de8f9abc1c2`. SQL, journal e runtime invariati. I test dimostrano che un'eccezione ACL nel batch Drizzle annulla 0016, 0017 e nuove history: non promettono un rollback dopo commit, né proteggono da qualunque incompatibilità del backend.

**Evidenza minima per rivalutare la richiesta alternativa, senza un altro audit:** proprietario/operatore già autorizzato identifichi privatamente chi eseguirà M e confermi il processo/ambiente esatto capace di invocare il comando Drizzle versionato sul solo Cloud Online Garden, in una sessione e con un solo batch, nessuna seconda catena Supabase o deploy automatico. Non è richiesta qui una nuova credenziale né nuovamente l'attestazione preventiva del principal PostgreSQL che l'alternativa intende mitigare con le guardie. Se l'unica superficie è il tool migration Lovable con semantica non verificabile, il percorso resta BLOCCATO: non eseguirlo per scoprirne il comportamento.

Con quell'evidenza, si potrà sottoporre una richiesta M alternativa separata che congeli SHA/hash, punto backup e operatore, accetti espressamente runtime non attestato e recupero applicativo da Git non certificato, e disponga STOP su guard fallita/drift/esito ambiguo, postcheck readonly e nessun retry cieco. Il ripristino del backup è un'operazione distruttiva distinta: non incluso automaticamente in M, può perdere modifiche successive e necessita decisione specifica. Disponibilità del comando restore non equivale a prova pratica di ripristino.

Questo preflight non completa M-01/M-02 come attestazioni, non autorizza M/B/G/F/T/A/S, non cambia i grant e non avvia migration, restore, deploy o Publish. Aggiornati soltanto registro e checklist; nessuna comunicazione esterna o modifica alle PR #53–55.

## Step M — decisione corrente 18 novembre 2026

**M NON AUTORIZZABILE: NO-GO.** History ricontrollata: 16/16 hash/when fino a 0015; 0016/0017 non applicate e checksum correnti invariati. M-01: patch pronta offline, principal/owner del runner ancora non attestati; M-02: bundle/revisioni attivi e recupero ancora non attestati, accesso elenco negato. Supporto piattaforma resta owner dell'evidenza mancante; nessuna comunicazione inviata da Codex.

[Review corrente e scheda proprietario](REVIEW-M-0016-0017.md). Il consenso futuro riguarderà solo un batch Drizzle con SHA/hash congelati e postcheck; non include grant, backend, merge, Publish, AI o Shopify. D-BENEFITS completata/verificata il 17/11 secondo evidenza proprietario, senza completare altri gate.

16 novembre 2026. **Stato aggiornato 17/11: D-BENEFITS COMPLETATA E VERIFICATA; M/B/G/F-M/F-P/T/A/S restano IN ATTESA. Nessuna ulteriore scrittura autorizzata.** Il consenso al pacchetto 1C-0 non approva le operazioni. Un sì su una riga non abilita le altre. L’approvazione deve indicare codice voce, revisione/SHA del pacchetto, ambiente, owner, operatore, finestra/scadenza, scope privato e recupero incluso. Risposta generica «procedi» senza scope completo non supera i gate. GitHub conserva solo stato aggregato; principal, target e attestazioni sensibili restano nel registro privato.

| Voce | Oggetto e impatto | Verifica successiva | STOP | Recupero da approvare | Stato |
| --- | --- | --- | --- | --- | --- |
| M | Solo Drizzle 0016/0017 con hash del piano; DDL/RPC/journal, nessun grant utente | History esatta, CHECK/RLS/ACL/RPC, dati/grant invariati | Drift, pending extra, esito ambiguo o history incoerente | Abort transazionale; dopo commit niente down automatica, review correttiva | NO-GO alla sola autorizzazione: M-01/M-02 aperti |
| B | Deploy delle sole API/AI e dipendenze dallo SHA approvato; include percorso rollback | Revisioni/checksum di entrambe e compatibilità DB | Una funzione fallisce o versione/config divergente | Ripristino coppia backend precedente verificata | IN ATTESA |
| G | Una sola riga Marco confermata privatamente: +ai, +tre field_keys; nessun ruolo aggiunto | Diff della sola riga, altri account invariati, AI limitata ai sei campi; tre elenchi editabili ma sync negato | Identità dubbia, perimetro non rappresentabile, riga cambiata | Ripristino dei soli delta approvati con confronto post-stato | IN ATTESA |
| F-M | Merge sola PR #56 verso main, SHA/diff congelati; nessun deploy implicito | SHA risultante e sync Lovable | CI non verde o automazioni inseparabili non approvate | Revert mirato da approvare, nessuna riscrittura storia/merge altrui | IN ATTESA |
| F-P | Build/Publish frontend compatibile, include rollback build | Manifest SHA/hash pubblico, login e percorsi preservati, Customer Accounts OFF | Gate divergenti, regressione login/checkout/SEO o versione incerta | Ripubblicare artefatto precedente approvato e verificare dominio | IN ATTESA |
| T | Salvataggi locali su sola bozza/DRAFT tecnica approvata con dati sintetici; compilazione nuova bozza senza creazione Shopify | Save/readback/cancel/conflitto senza prodotti commerciali | Target non tecnico, dati originali alterati, salvataggio inatteso | Stop, preservare evidenze; eventuale correzione locale separata | IN ATTESA |
| A | Eventuale unica richiesta AI, campo/fatti sintetici/modello e tetto EUR espliciti | Proposta separata, costo e contatore osservati, nessun autosave | Credito/limite ignoti, costo incompatibile, 402/429/timeout, output invalido | Nessun retry; credito speso non rimborsabile automaticamente | IN ATTESA |
| S | Eventuale sync di un campo su una DRAFT Shopify privata identificata e mai pubblicata | Mapping/tipo, hash/versione e readback, altri campi/stato invariati | Collisione/versione/hash cambiati, target commerciale, esito parziale | Rilettura e riconciliazione; compensazione solo autorizzata, niente rollback automatico | IN ATTESA |

Nessuna voce autorizza creazione Shopify di nuove DRAFT, pubblicazione prodotti, variazione prezzi commerciali, cambi login/flag Customer Accounts, tariffe, pagamenti o SEO. Se manca una DRAFT tecnica, non crearla implicitamente: T/S restano bloccate fino a scelta esistente o autorizzazione distinta.

Prerequisiti proprietario: conferma privata identità; approvazione sei campi AI e blocco sync dei nuovi elenchi; revisioni/artefatti backend e frontend recuperabili; attestazione presenza secret, flag, modello/credito/quota e retention; target tecnico e dati/prezzi di prova; tetto EUR e responsabilità del collaudo. Tutte ancora da raccogliere, non simulate.

Journal esecuzione futuro, privato: voce/approvatore/data/scadenza, SHA e checksum, operatore e ambiente, precondizioni, inizio/fine, esito e postcondizioni, eventuale errore depurato, recupero e decisione ripresa. Su GitHub solo evidenze aggregate senza UUID/email/log sensibili. La checklist generale è il punto unico per seguire il gate; [piano](ATTIVAZIONE-STEP1C.md) e [collaudo](COLLAUDO-MARCO-STEP1C.md) ne dettagliano le operazioni.

## Perimetro server precedente — sync superato da Step 1C-1

G non abilita AI su title/SEO/FAQ o altri campi: la allowlist server contiene soltanto description, optimized_description, short_description, key_benefits, key_features, special_bullets. Grant edit+ai nominativo, field_keys, registro ai_allowed e gate restano necessari; non basta la sola allowlist. Nessun cambio live.

S resta soggetta ad approvazione separata e ai gate esistenti; per gli operatori catalogo i tre elenchi sono negati anche con un’approvazione precedente o una conferma esplicita. Non programmare la loro sync con questa versione. Un futuro sblocco richiede un intervento tecnico mirato autorizzato separatamente; questo task non introduce nuovi flag. Sync dei campi preesistenti invariato.

**Stato corrente Step 1C-1:** il diniego totale del sync elenchi descritto nei passaggi storici è superato dal percorso controllato. AI resta sui soli sei campi; edit e sync sono capability separate. Nessun rilascio o grant live effettuato.

## Step 1C-1 — scope della voce S

S può riguardare ora uno dei tre metafield custom.key_benefits/custom.key_features/custom.special_bullets su un unico prodotto DRAFT tecnico identificato privatamente, con una lista/versione approvata. L’approvazione owner non è un grant, non vale per altri campi/prodotti/operatori e non è stata concessa qui. Obbligatoria una nuova conferma applicativa, con revisione server editorial-list-sync-v1: tutte le approvazioni precedenti sono inutilizzabili per questi tre sync, anche se COMPLETE.

Postcondizioni S: solo quel metafield scritto, tipo invariato e lista ordinata identica nel readback, stato DRAFT e altri campi invariati. STOP su mapping/definizione/accesso non verificabili, hash/versione divergenti, CAS fallito, timeout o verifica incompleta. Recupero: lettura e riconciliazione approvate; nessun retry/compensazione automatica. IN_FLIGHT/REVIEW_REQUIRED blocca una nuova approvazione sullo stesso attore/prodotto/campo. Tutte le voci M/B/G/F-M/F-P/T/A/S restano IN ATTESA.

## Scope dopo Step 1C-2

S può essere valutata tecnicamente per key_features/special_bullets soltanto con valore multilinea reversibile e conferma v2 nuova. key_benefits resta BLOCCATO per definizione assente; nessuna autorizzazione S implica creazione della definizione o conversioni di valori. Le attestazioni live, il target tecnico, le revisioni e le approvazioni restano necessari. Nessun consenso raccolto/eseguito in questo step.

## Nuovo gate D-BENEFITS — sola definizione Shopify, 17 novembre 2026

**IN ATTESA, non autorizzato:** creare ESCLUSIVAMENTE la definizione merchant-owned `PRODUCT`, `custom.key_benefits`, tipo `multi_line_text_field`, etichetta `Punti di forza`, accesso Storefront `PUBLIC_READ`, sul negozio Online Garden gia identificato. Nessun valore iniziale, creazione prodotto, aggiornamento valori, conversione, grant Supabase, deploy o Publish. Per la motivazione e i consumer vedi [scheda proposta](SHOPIFY-KEY-BENEFITS-DEFINITION.md).

**Precondizioni D-BENEFITS:** (a) codice query/tipo/PDP e sync multilinea predisposto, CI/review verdi sullo SHA scelto, (b) definizione ancora assente in read-only, (c) snapshot recente assenza di valori, (d) accessi Shopify e sequenza/recupero documentati, (e) autorizzazione owner distinta e registrata privatamente. Se una condizione manca: STOP.

**Postcondizioni D-BENEFITS, se approvata in futuro:** readback univoco di key/type/owner/access, zero valori prodotto scritti; in caso di esito ambiguo non ritentare prima di riconciliare. Non sblocca S, M, B, G, F-M, F-P, T o A; ogni voce necessita autorizzazione separata. L'analisi dei consumer non equivale al loro sviluppo.

## Step M — esito attuale, 17 novembre 2026

**D-BENEFITS COMPLETATA E VERIFICATA**, evidenza fornita dal proprietario: PRODUCT/custom.key_benefits/multi_line_text_field/PUBLIC_READ, Definition ID 778290364756. Le precedenti sezioni IN ATTESA D-BENEFITS sono cronologia, superate da questo stato. Nessuna operazione Shopify svolta in Step M.

**M: NO-GO alla sola autorizzazione**, non eseguita: default ACL live del service_role non normalizzati dalla 0017 (M-01) e compatibilità Edge deployed non dimostrata per accesso negato (M-02). [Review e scheda proprietario](REVIEW-M-0016-0017.md). Correzione minima descritta ma NON applicata; nessuna riscrittura dei due file approvati offline. Tutti gli altri gate restano separati e pendenti.

## M-01 corretto offline, autorizzazione M ancora bloccata

Patch 0017 preparata/testata con guard ownership/membership e ACL SELECT/INSERT sul solo journal. Nuovo hash: 1f00aea53258b114f905d6a343f1057b1ae2d8c89823e78873354de8f9abc1c2; 0016 immutata. **M-01 BLOCCATO live** perché il ruolo del runner non è attestato; i risultati postgres della query Cloud e gli owner esistenti non bastano. Richiesta precisa di attestazione e scenari offline nel [report aggiornato](REVIEW-M-0016-0017.md). Qualunque futura M deve indicare il nuovo hash, non quello della review iniziale, e richiede ancora approvazione separata.

M-02 separatamente BLOCCATO: revisione/bundle/compatibilità e artefatto di recupero delle due Edge da attestare nel pannello Lovable, non disponibili ai connettori. Nessuna operazione live autorizzata o eseguita. D-BENEFITS rimane completata; nessun altro gate completato.

## Evidenze piattaforma pendenti — 18 novembre 2026

La risposta Lovable conferma impossibilita' di attestare M-01/M-02 dal suo agente: runner Drizzle e' un contesto transitorio non leggibile prima della migration, mentre l'agente non puo' interrogare a runtime revisioni/ID/checksum delle due Edge. **Questa non e' un'autorizzazione a procedere.** Il proprietario dovra' chiedere al supporto ufficiale un'attestazione o una procedura equivalente verificabile; in sua assenza M resta NO-GO. Nessuna autorizzazione M/B/G/F-M/F-P/T/A/S derivante dalla risposta.

## Alternativa proposta senza attestazioni piattaforma — 18 novembre 2026

**PROPOSTA DEL PROPRIETARIO: procedere senza attendere Lovable Support. Non equivale ad approvazione M.** La PR #56 contiene gia' nella 0017 controlli ACL/ownership a fail-closed, verificati offline su PostgreSQL 16 e 17. Se il batch Drizzle 0016→0017 e' realmente una singola transazione, l'eventuale eccezione della guard annulla le due migrazioni e la nuova history; un timeout/esito ambiguo va invece riconciliato in sola lettura, mai ritentato automaticamente. Il controllo usa il proprietario reale della tabella creata, percio' puo' valutare il ruolo effettivo del CREATE TABLE durante l'esecuzione, pur senza dimostrare in anticipo current_user/session_user del runner.

**Rischio che resta:** manca un manifest verificabile delle due Edge Functions attive e non esiste rollback runtime attestato. La compatibilita' delle firme e dei vecchi percorsi SQL e' stata controllata nel repository, ma non costituisce prova del backend deployato. Un eventuale GO con questa incertezza e' una decisione consapevole con rischio residuo, non un PASS delle attestazioni M-01/M-02. NON dichiarare M-01/M-02 risolti per assenza di errori offline.

**Sequenza minima da proporre per decisione esplicita, non ancora eseguita:**
1. Attestare identita' del progetto, backup/schema/grant/history e possibilita' di ripristino reale; confermare runner unico e transazione Drizzle, esclusione di altre pending o deploy automatici, baseline SQL e hash 0016/0017 con un checkout SHA congelato e pulito. Se la recuperabilita' non e' dimostrata, STOP.
2. Autorizzazione **M alternativa** specifica: accettare l'incertezza sul runner e sul bundle backend attivo; approvare ESCLUSIVAMENTE una invocazione del batch Drizzle 0016+0017 sul Cloud Online Garden, lasciando operative le guard ACL. Non autorizza G/B/F/T/A/S, non consente SQL manuale, modifiche a ruoli, rollback distruttivo o migration di prova.
3. Dopo il batch: postcheck readonly di history, CHECK, ACL effettive, owner, RPC e grant; smoke test non mutanti delle pagine/operazioni esistenti. Se guard fallisce, history parziale, timeout o regressione: STOP e riconciliazione, senza retry cieco. Se passa, rimane necessario un controllo separato di deploy/recupero Edge prima della voce B.
4. Soltanto con un'ulteriore autorizzazione B, pianificare il deploy mirato delle due Edge da un SHA verificato, con artefatto precedente ricostruibile dal Git e una prova di recupero adeguata; il solo commit storico non attesta il vecchio runtime. G/F-M/F-P/T/A/S restano approvazioni autonome.

**Stato attuale:** valutazione alternativa preparata; M NON AUTORIZZATA, nessuna migrazione o deploy live. Il consenso generico a "andare avanti" non vale come approvazione della scrittura DB: servono scope, runner, backup/recovery e accettazione consapevole del rischio M-02.

## Proposta Lovable: storia Drizzle combinata (18 novembre 2026)

**Non autorizzato:** Lovable propone di fare merge PR #56 su `main` e di eseguire 0016+0017 mediante **una sola chiamata nativa** con **una sola registrazione** Drizzle. Questo cambia il contratto del gate M che oggi richiede **due registrazioni** 0016/0017. Prima di qualsiasi merge o migrazione, serve un delta offline alla stessa PR per adottare una sola entry canonica, verificarne hash/timestamp e compatibilita' col journal veramente scritto dal tool nativo. Non alterare live history manualmente, non eseguire due chiamate separate e non inventare hash/created_at. Il backup visibile e il recupero forward-only non costituiscono una prova di restore completo. Dopo riconciliazione sono comunque richieste approvazioni distinte F-M, M, B, G, F-P, T e A, sul medesimo Cloud esistente.

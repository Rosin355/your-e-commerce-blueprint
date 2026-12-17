## 17 dicembre 2026 · P0 · Prima compilazione delle FAQ

**FAQ_FIRST_FILL_LIVE · FAQ_SHOPIFY_SYNC_READY** · Frontend e `product-admin-api` in produzione su `2461c20`, migrazione `0035` su `e8cf4f8`. Titolare e Marco possono creare il primo valore FAQ con i permessi esistenti. Verificati in produzione il comando di modifica e il riepilogo dell’invio nella sessione del titolare. Nessuna scrittura di contenuti.

La [Gaura OG_111433](https://onlinegarden.it/admin/products/472eb9de-14dc-4163-99f2-068c98397159) conserva le tre coppie nella revisione 7. Rimane da verificare l’avviso botanico sulla terza risposta prima dell’invio. Storefront verificato sull’Hibiscus con quattro FAQ già presenti e in locale sulla Gaura con tre coppie. La verifica pubblica post-invio della Gaura è aperta. [Verbale e ripristino](release/editor-botanico-marco/HOTFIX-FAQ-2026-12-17.md) · **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**.

## 17 dicembre 2026 · P0 · Autonomia Editor e sincronizzazione Shopify

**MARCO_SHOPIFY_SYNC_LIVE** indica la disponibilità operativa del comando per l’Editor. Il titolare conferma che Marco può revisionare e sincronizzare. Verifiche sulla [Gaura Lindheimeri Siskiyou · OG_111433](https://onlinegarden.it/admin/products/472eb9de-14dc-4163-99f2-068c98397159) in produzione e sulle regole applicate ai due profili. Riepilogo con 16 campi idonei nella sessione del titolare, stesso esito del calcolo dei permessi per Marco. Alle 12:04 italiane la revisione 5 era intatta e sei valori manuali risultavano ancora in attesa di invio. Nessuna ricevuta di invio di Marco per queste modifiche a quell’ora.

Nessun difetto persistente riprodotto. Revisione applicativa invariata a `9f3ca62`, nessun intervento su grant, dati o codice. [Verbale P0](release/editor-botanico-marco/HOTFIX-V4-SALVATAGGIO-SYNC-2026-12-15.md) · **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## 16 dicembre 2026 · OG-TODO-01 · Colori della pianta

**MARCO_OPERATIONAL · Rilascio tecnico completato il 16 dicembre 2026.** [Admin V4](https://onlinegarden.it/admin/products) e [filtro Colore](https://onlinegarden.it/collections/all) attivi. Edge `product-admin-api` da `9f6a3a2`, migrazione 0034 e frontend pubblicato [`9f3ca62`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/9f3ca6211e62f1f4195d82caa5cb6f0c27610024). Titolare con 25 chiavi, Marco con 30. Collaudo reale del titolare su Woodbridge da 24 cm con due ricevute Shopify verificate. Consumo agente Lovable di 3,0 crediti. Accettazione formale distinta dal rilascio. [Verbale, verifiche e rollback](release/og-todo-01/README.md).

**COLOR_BACKEND_LIVE · COLOR_PERMISSIONS_LIVE · COLOR_SQL_LIVE · SHOPIFY_COLOR_SYNC_VERIFIED · ADMIN_COLOR_LIVE · STOREFRONT_COLOR_FILTER_LIVE**

[Verbale storico dell’import in attesa di autorizzazione](https://github.com/Rosin355/your-e-commerce-blueprint/blob/f801be92414ecf48097b8cc437b71b9336f14bd7/docs/PROJECT_STATUS.md). Il mandato definitivo del titolare ha superato quel blocco.

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

### Cronologia precedente al nuovo mandato del titolare

**BLOCKED · 16 dicembre 2026, 14:34:50 UTC (15:34:50 a Roma).** Preflight concluso prima dell’import. Lovable Cloud indica la funzione attiva, senza una versione ripristinabile verificabile. L’accesso di gestione Supabase è stato negato (HTTP 403). La produzione resta su `8ca62a1`, la preview su `f0c8298`. Nessun deploy, attivazione SQL, grant, Publish o invio Shopify. [Verbale e condizioni per la ripresa](release/og-todo-01/README.md).

**ADMIN_COLOR_PERMISSIONS_READY · COLOR_BACKEND_READY · COLOR_SQL_READY** · [Candidato e piano di rilascio](release/og-todo-01/README.md) [`648ab48`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/648ab48970cd237fe18bd53b8a480e1a0ec2fbab). I due account autorizzati sono stati identificati. Modifica sul branch dedicato con 7 file Edge, transazione SQL controllata e rollback. I permessi reali e la preview restano invariati. Il deploy selettivo e l’SQL sono autorizzati solo a preflight superato. Prova commerciale e Publish restano esclusi.

135 test Node, 4 HTTP e 6 browser superati. Superati anche il collaudo PostgreSQL isolato con concorrenza e rollback, Deno check, typecheck e build. Restano 4 rilievi Deno lint già presenti. Nessuna generazione AI o scrittura Shopify.

**Priorità operativa prima della revisione massiva.** Lovable ha completato la [preview `f0c8298`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/f0c829891b3a1427d2cbe36697c9a64e1009a0c8). [Catalogo](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/collections/all) · [Admin](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/products) · [Verbale, screenshot e rollback](release/og-todo-01/README.md).

- **ADMIN_COLOR_READY** per la UI e il collaudo con fixture. La modifica reale resta in attesa del rilascio Edge e SQL.
- **SHOPIFY_COLOR_MAPPING_READY** per le due definizioni esistenti, verificate in lettura e con il serializzatore. Nessun invio reale.
- **STOREFRONT_COLOR_FILTER_READY** in preview. 1.347 prodotti visibili, un prodotto con «Bianco». Nessuna riclassificazione automatica.

Typecheck, build, 94 test Node e 41 prove browser superati. Produzione invariata su `8ca62a1`. Nessun Publish, deploy Edge o cambio dei permessi. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**.

## 16 dicembre 2026 · Rifinitura Admin V4 in produzione

Il titolare ha approvato la rifinitura. Lovable ha pubblicato [`8ca62a16807abcba5bc264f2624419d87e9c2b55`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55) su [Online Garden](https://onlinegarden.it/admin/products) il 16 dicembre 2026. La cronologia mostra **Pubblicato** per la revisione approvata e il pannello del dominio indica **Il tuo sito web è aggiornato**. Deployment `1f1e75b2-1442-5bc8-ab48-b4bbd70e0e20`.

**ADMIN_V4_SYNC_PROGRESS_LIVE · ADMIN_V4_VISUAL_STATES_LIVE · ADMIN_V4_AI_PREPARATION_LIVE**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**. L’accettazione operativa finale di Marco resta aperta.

Alle 11:33:31 UTC la homepage e `/admin/products` restituivano HTTP 200 con `index-BN31myH-.js` al posto di `index-Cc9HQR3b.js`. Nel modulo pubblico `admin-operational-core-Cl0_r7Nj.js` sono presenti l’avanzamento Shopify, le fasi di lavoro e la selezione delle informazioni consigliate.

La verifica del rilascio ha riguardato la SHA, lo stato in Lovable e i file distribuiti. I 103 test già superati in anteprima restano il riferimento. Nessuna nuova esecuzione dei test, generazione Gemini, richiesta a pagamento all’agente Lovable o scrittura Shopify. Nessun deploy Edge né modifica a database, autorizzazioni, quote o storefront. Il backend C.2 e il flusso di sincronizzazione restano quelli approvati.

Per il ripristino del frontend fare riferimento alla precedente produzione [`0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0), deployment `9928b4ce-1914-5e83-bd77-715fbfaba106`. Per ritirare solo la rifinitura e conservare l’hotfix di salvataggio, il riferimento è [`d31229e`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/d31229e94f0952c849ac16fdfe4e1fd79a1a6467). Qualsiasi ripristino richiede autorizzazione separata.

## Storico del 16 dicembre · Anteprima della rifinitura

**ADMIN_V4_SYNC_PROGRESS_READY · ADMIN_V4_VISUAL_STATES_READY · ADMIN_V4_AI_PREPARATION_READY**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

[Sorgenti e test `3784f01`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/3784f018e895013f2036d2923ce68bb0295dfc8e) · [Preview `8ca62a1`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55) · [Apri l’Admin in anteprima](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/products)

Il pannello Shopify conta solo i campi con ricevuta e rilettura confermate. La scheda distingue le quattro fasi, lascia facoltativa la generazione e apre le informazioni mancanti. Il riscontro del titolare sui dieci campi resta quello registrato in [`a8ae9bf`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/a8ae9bf7d129a47c996ac0776418f8f96c20719a).

Lovable ha completato la sincronizzazione di `8ca62a16807abcba5bc264f2624419d87e9c2b55`. Il confronto con `d31229e94f0952c849ac16fdfe4e1fd79a1a6467` contiene solo otto file Admin. Typecheck e build superati, 76 test Node e 27 prove Playwright con dati simulati superati. Nessun Publish, deploy Edge, intervento sul backend C.2, generazione Gemini reale o scrittura Shopify.

[Guida Marco](editor-step1/GUIDA-MARCO.md) · [Schermate](release/editor-botanico-marco/ADMIN-V4-AI-PRODUCT-WORKSPACE.md) · [Verifiche e ripristino](release/editor-botanico-marco/HOTFIX-V4-SALVATAGGIO-SYNC-2026-12-15.md)

## 16 dicembre 2026 · Hotfix Admin V4 in preview

**ADMIN_V4_SAVE_FIX_READY · ADMIN_V4_UNIFIED_SHOPIFY_SYNC_READY**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

Il [candidato `892f612`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/892f6121af98dd5c9df7d9b16a02c5a832b7061c) distingue la bozza salvata dalle proposte di sessione. Il riepilogo unico comprende la revisione botanica e le modifiche idonee già salvate nel catalogo, inclusi i mesi manuali. [Preview Lovable](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/products) `d31229e`, sette file Admin rispetto a `0c8c8c9`. Produzione invariata, nessun Publish.

Build e typecheck superati. Fixture locali con 72 test Node, 6 Deno e 50 Playwright superati. Nessuna generazione Gemini reale, scrittura Shopify o modifica dei prodotti del titolare. [Verbale](release/editor-botanico-marco/HOTFIX-V4-SALVATAGGIO-SYNC-2026-12-15.md) · [Guida Marco](editor-step1/GUIDA-MARCO.md)

## 15 dicembre 2026 · Admin Marco V4 in produzione

**ADMIN_V4_LIVE · EDGE_C2_LIVE · READY_FOR_OPERATIONAL_USE**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

Lovable ha pubblicato [`0c8c8c9`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0). Il frontend è identico alla preview approvata `9595698`. Il push ha integrato solo i cinque file Edge di `1216b33`. La cronologia mostra **Pubblicato** e i due domini servono il bundle V4 `index-Cc9HQR3b.js`.

Lovable Cloud ha confermato il rilascio di `product-admin-ai` il 15 dicembre 2026 alle 12:01:38 UTC. La risposta HTTP 200 con `X-Admin-AI-Version: marco-validator-v2-c2-rc1-20261214` chiude il precedente blocco del backend. Il rilascio infrastrutturale è completo. L’accettazione finale di Marco resta aperta. Limite di output invariato a 2.000 token.

Il titolare ha verificato personalmente la sincronizzazione Admin → Shopify → PDP della descrizione breve `custom.short_intro` di Woodbridge, SKU `OG_124436-02`. **PASS** limitato a questo campo. Marco ha apprezzato la soluzione AI esistente.

Il ramo di sviluppo contiene `59160ef` e `2ae24dc`. Lovable ha acquisito `c0b0f43` e la correzione `9595698347000c359208985acb018c9544e3c602`. Otto file sotto `src/adminv2` rispetto alla produzione `59d7096`. Build e typecheck superati anche con il contratto precedente. Test Node 104/104, Deno 7/7 e Playwright 38/38. Woodbridge verificato nella preview autenticata a 390, 768, 1280 e 1440 px con vaso da 24 cm, nove sezioni e zero overflow orizzontale. Nessuna chiamata Gemini, richiesta a pagamento Lovable o scrittura Shopify.

[Verbale V4](release/editor-botanico-marco/ADMIN-V4-AI-PRODUCT-WORKSPACE.md) · [Guida](editor-step1/GUIDA-MARCO.md) · [Matrice](release/editor-botanico-marco/MAPPING-AI-SHOPIFY.md)

## 14 dicembre 2026 · Rilascio pubblico Admin Marco V3

**ADMIN_V3_LIVE · EDGE_C2_DEPLOYED — BLOCKED · READY_FOR_SHOPIFY_UAT — BLOCKED**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

Il titolare ha approvato personalmente layout, menu Bozze salvate, archivio, navigazione tra i campi e organizzazione dell’editor. Accettazione di Marco ancora aperta. Produzione Lovable da `bc4acf18c5a0e06b8dfe4d89d4ff73fcd6259db7` a `59d7096d7ea13cc4195a3e6b2246fc446eb5779e`, deployment `e565535c-5373-5a57-88fc-456a32f6eada` confermato pubblicato. Verificati bundle pubblici, accesso autenticato, archivio, apertura Woodbridge revisione 2, storico e ritorno al prodotto. Nessuna modifica storefront. La protezione preesistente per l’autenticazione degli iframe Lovable è inclusa nella differenza dalla produzione precedente.

Il titolare accetta l’incertezza del ripristino Edge da Git senza ulteriori esportazioni. Candidato `1216b338` integro, fermato prima della scrittura perché il gestore non garantisce di isolare il deploy di `product-admin-ai` dalle ridistribuzioni automatiche. Nessuna nuova versione Edge. Unica richiesta Lovable, 1,3 crediti di sviluppo. Zero generazioni Gemini e zero scritture Shopify. Approvate per la prossima prova manuale le 19 righe del vivaio. Dieci integrazioni bibliografiche in valutazione separata. Il confronto in lettura su `custom.short_intro` è coerente con la PDP. Mancano conferma C.2, prova manuale, proposta approvata e sincronizzazione personale del titolare.

[Verbale e procedura Cloud](release/editor-botanico-marco/ADMIN-UX-AI-V3.md) · [Guida e ricevuta da compilare](editor-step1/GUIDA-MARCO.md)

## Storico · 14 dicembre 2026 · Editor Marco V3 in preview e RC1 Edge

**MARCO_V3_PREVIEW_READY · Edge C.2 BLOCKED · Contesto botanico PARTIAL · UAT_AUTH_PENDING**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

Lovable ha confermato il passaggio da `6c2809c` a `59d7096d7ea13cc4195a3e6b2246fc446eb5779e` con soli quattro file Admin V3. Ripristino selettivo provato su indice temporaneo. Storefront, archivio, auth e backend della preview invariati. Sul branch `codex/ripresa-admin-marco-20261214` restano l’adattamento `159f5a8`, il candidato `1216b338ec00950968b24d63b9c0ca40672edefd` e i test con pacchetti `eb792e8`.

Build e typecheck verdi sulle due composizioni, Node 93/93, Deno 7/7, Playwright 22/22 per ciascun contratto e altri 28/28 controlli mirati. Admin a 390/768/1280 px e regressioni storefront fino a 1440 px in laboratorio. Nessuna nuova generazione, richiesta all’agente Lovable, scrittura Shopify o modifica alla bozza reale. Nessun deploy o Publish.

Le condizioni operative di questa fase sono superate dalla decisione del titolare registrata nel verbale di rilascio. [Verbale, archivi, prove e rollback](release/editor-botanico-marco/ADMIN-UX-AI-V3.md) · [Checklist](editor-step1/GUIDA-MARCO.md).

## 14 dicembre 2026 · Navigazione in preview e candidato Admin V3

**ADMIN_DRAFT_PREVIEW_READY · AI_VALIDATOR_V2_OFFLINE_READY · BOTANICAL_CONTEXT_PARTIAL · MARCO_EDITOR_UX_V3_READY**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75% · UAT_AUTH_PENDING**

Lovable `71bb6f5` → `6c2809c` con i soli quattro file di navigazione di `a4544eb`. Ruoli e grant del titolare compatibili. Il browser ospitato richiede accesso staff. Sulla copia esatta di preview sono passati 16 test simulati. Nessun Publish.

Sul candidato GitHub `948af96` sono verificati validatore V2, prompt C.2, dossier locale e UX a campo singolo. Test superati su 91 casi Node, 7 Deno, 20 browser editor e 39 catalogo, più build, typecheck e controlli storefront. Nessuna nuova generazione Gemini. Per le schede ricche 2.000 token possono non bastare. Restano da autorizzare separatamente rilascio, riuso delle fonti e prova singola. [Verbale V3, immagini e rollback](release/editor-botanico-marco/ADMIN-UX-AI-V3.md).

## 14 dicembre 2026 · Diagnosi Woodbridge e accesso alle bozze

**HIBISCUS_AI_DIAGNOSTIC_READY · ADMIN_DRAFT_NAVIGATION_READY · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il titolare ha eseguito una generazione reale. La ricevuta e la replica offline corroborano il prompt C. Recuperati 24 campi, di cui sette vuoti per carenza di fatti pertinenti. Riprodotti il conflitto vaso/altezza e gli avvisi di polarità. Nessuna nuova generazione. Navigazione pronta sul candidato `a4544eb`, test diagnostici `6fee22e`. La revisione dell’editor, del prompt e del validatore richiede approvazione. [Analisi, screenshot e rollback](release/editor-botanico-marco/DIAGNOSI-HIBISCUS-2026-12-14.md).

## 14 dicembre 2026 · Selezione definitiva di Woodbridge e preflight Gemini C

**CONFIG_UNVERIFIED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Verificati revisione botanica 2, SKU e GID Shopify. Alle 16:14 CET il titolare disponeva dei permessi e dei contatori liberi. Pannello consumi aggiornato correttamente, con tariffe mancanti nelle sette ricevute mensili. In Lovable Cloud il selettore del prompt è presente, senza override modello o UAT visibili. Resta da attestare il solo valore C. [Verbale e procedura per il titolare](release/editor-botanico-marco/PREFLIGHT-GEMINI-C-WOODBRIDGE-2026-12-14.md).

## 14 dicembre 2026 · Preflight Gemini C per Woodbridge

**BLOCKED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** La policy operativa V1 non applica tetti botanici giornalieri o mensili. Alle 12:51 CET il titolare aveva entrambi i contatori di frequenza liberi e nessuna generazione in corso. Ultimo modello attestato dal gateway il 5 dicembre: `google/gemini-3-flash-preview`. Restano da verificare la configurazione corrente della Edge e la scelta tra due prodotti Woodbridge attivi. Zero prenotazioni e zero invii AI durante il controllo. [Verbale del preflight](release/editor-botanico-marco/PREFLIGHT-GEMINI-C-WOODBRIDGE-2026-12-14.md).

## 14 dicembre 2026 · Admin Marco integrato nella preview Lovable

Preview `113d2578` → `71bb6f55`. Undici file Admin identici al candidato, auth preview conservata. Collaudi con fixture e verifica della sessione personale registrati separatamente. **ADMIN_MARCO_PREVIEW_READY · UAT_AUTH_PENDING · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Storefront superato nella sandbox alle quattro larghezze. La suite storica simulata ha 36 esiti negativi e 19 casi non eseguiti. Le prove aggiornate del candidato coprono il workflow richiesto. [Esiti, capability e rollback](release/editor-botanico-marco/RIPRESA-2026-12-14.md#integrazione-in-preview-lovable--14-dicembre-2026).

## 14 dicembre 2026 · Ripresa Admin Marco

**ADMIN_MARCO_AUDIT_READY · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Produzione verificata `bc4acf18`. Candidato Admin `53c608c` sul branch `codex/ripresa-admin-marco-20261214`. Il percorso guidato recupera il prodotto e la revisione e distingue il salvataggio dalla creazione DRAFT. Collaudi sintetici e confronto con la baseline registrati. Sessione personale di Marco e verifica dei grant effettivi ancora aperte. [Matrice, verifiche e rollback](release/editor-botanico-marco/RIPRESA-2026-12-14.md).

## 12 dicembre 2026 · Attivazione frontend delle pagine legali

**LEGAL_FRONTEND_READY · COOKIE_COMPLIANCE_PENDING · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il titolare conferma M.G. PLANT DI GERON MARCO e i testi commerciali del candidato 41742f8. Cinque rotte dirette e link footer verificati nella build, inclusa la Privacy Shopify locale. [Verifiche, limiti e rollback](legal/REVISIONE-2026-12-12.md).

## 12 dicembre 2026 · Storefront e pagine legali in preview

Homepage con impegno del vivaio e sei benefit, PDP con assistenza sotto i pagamenti, tre pagine contrattuali candidate e privacy consultabile. **LEGAL_REVIEW_REQUIRED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Esiti, dati da confermare e rollback](legal/REVISIONE-2026-12-12.md).

## 11 dicembre 2026 · Hotfix homepage e PDP in preview

**HOTFIX_PREVIEW_READY · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Preview applicativa `09d322c20fa7fbbd8d3c8ae2e23a61c456cd1549`, ottenuta applicando il solo hotfix `f20be3c` alla baseline `625e743`. Build, typecheck e quattro viewport superati. Produzione riletta da Lovable a `97bce09`. Il rollback della preview consiste nel revert del commit applicativo. [Esiti e riferimenti completi](release/trust-section-pdp/README.md).

## 11 dicembre 2026 · Mega-menu con sole categorie pertinenti

Candidato frontend su b073b22. Ogni pannello mostra esclusivamente la categoria selezionata oppure le sue sottocategorie dirette. Nessuna categoria estranea viene aggiunta per riempire la griglia. Verificate le 18 destinazioni tramite Storefront. [Schermate, collaudo e import selettivo](release/navbar-footer/README.md#schermate-comparative-locali). **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## 10 dicembre 2026 · Attivazione sottocollezioni Rose sul candidato

Ripristinate le quattro destinazioni canoniche sul candidato Navbar/Footer derivato da 4720ee8. Admin/Storefront: paesaggistiche 20/20, cespuglio 39/38, fiore grande 9/8, rampicanti 30/28, madre 78/75. Le sorgenti espongono selezioni esplicite e condizioni vuote. [Matrice, prove e istruzioni di preview](release/navbar-footer/README.md). **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## 9 dicembre 2026 · Decisioni cliente Navbar/Footer

**CLIENT_DECISIONS_READY · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Candidato preparato sulla sorgente Lovable eea309d, con workflow Marco già incluso. Confermati i cinque asset forniti dal cliente, il fallback delle quattro Rose manuali vuote alla madre e la voce Termini subordinata alla policy Shopify. LEGAL_PAGE_MISSING e Klarna UNKNOWN. Verifiche locali superate. Import in preview e Publish ancora da eseguire. [Registro, test e piano selettivo](release/navbar-footer/README.md)

## 9 dicembre 2026 · Preparazione import Navbar/Footer in preview

Bundle pubblico confermato `index-Bz0gXnwG.js`. Due correzioni editoriali predisposte sul branch dedicato. **PREVIEW_READY.** Verificati 18 collegamenti, sei loghi e tre viewport sulla preview Lovable. Bundle pubblico confermato dopo la prova. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Checklist cliente](release/navbar-footer/CHECKLIST-CLIENTE.md)

## 9 dicembre 2026 · Navigazione categorie e footer

Candidato frontend separato dal workflow Marco. Verificate 18 collezioni Shopify, 15 fotografie Drive e tre immagini già presenti sul sito. Typecheck, build e 24 prove browser superati. Termini di vendita in attesa di una destinazione approvata. Il titolare deve confermare i diritti fotografici prima del Publish. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Matrice, schermate e procedura di rilascio](release/navbar-footer/README.md)

## Dicembre 2026 · Workflow guidato Marco + PDP — rilascio frontend in preparazione

Import selettivo candidato `1b614445fa39ecc9880dc3f760030c81325b5b71` sulla baseline `9e38c1b` / `index-Bz0gXnwG.js`, salvato in `dc7efce`. Percorso sintetico completo, trasferimento delle sole informazioni approvate e confronto senza invio PASS; 24 test botanica/PDP/Toast/Island, 3 confronto Shopify, 1 percorso completo e 1 DRAFT separato PASS. Test mirati Node 14/14 e consumi/ricerca Python 390/1280 PASS. Admin titolare e scheda botanica Yucca verificati solo in lettura; Marco personale da collaudare. Zero AI, scritture Shopify, deploy Edge, SQL o modifiche grant/budget. La suite generale non è integralmente verde: 20 fallimenti preesistenti; l’ulteriore controllo sull’ordine degli attributi della card è aggiornato senza alterare il candidato. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Verbale e rollback](release/editor-botanico-marco/WORKFLOW-GUIDATO.md).

## 5 dicembre 2026 · GO Cloud Admin UX V2 — PARTIAL

Il titolare accetta il rischio residuo del ripristino Edge non esatto: nessun nuovo controllo di gestione. Import selettivo `53c25d3` dal candidato `193a14018b274ca360b9a7a0cf273d30688127a3`, preservata release parità, archivi e AI. Deploy solo `product-admin-api`, SHA sorgente/settings `8aec3fb57be1f2ae523ce09446b38fd3cf60f24faea9aac33df1b6f2e64172fe`; accessi senza token e con token invalido respinti 401. Publish verificato su onlinegarden.it: `index-zrzhSjSU.js` → `index-DPXfc3X1.js`, dettaglio `ProductDetailPage-BT2RrywJ.js`. Test Node 51/51, Deno 7/7, deno check PASS e compilazione automatica OK; fallback browser Python PASS a 390/1280 per primo token, sei sezioni, riepilogo separato, Toast e Island. Suite browser JS non avviabile per browser mancante. Dalia live, catalogo, accesso clienti e carrello verificati; checkout soltanto simulato per evitare cartCreate reale. Yucca gloriosa HTML congelato 32 blocchi/15 titoli PASS, pagina live esatta non acquisita (connessione Shopify scaduta); Yucca generica pubblica distinta e verificata. Account personali/capability live PENDING: nessuna sessione disponibile. Zero AI, zero Shopify/SQL/grant/budget, nessun deploy product-admin-ai. [Verbale e rollback disponibile](release/editor-botanico-marco/ADMIN-UX-V2.md#go-lovable-cloud--rilascio-tecnico-5-dicembre-2026). **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## 5 dicembre 2026 · Sblocco Admin UX V2 — BLOCKED

Verificato il metodo ufficiale di recupero del sorgente distribuito: GET Management API `/v1/projects/{ref}/functions/{function_slug}/body`, autorizzazione `edge_functions:read` / `edge_functions_read`. Richiesta senza credenziali di gestione: HTTP 401, `No access token provided`; token di gestione non disponibile nella sessione. Il deploy selettivo è supportato, ma non fornisce il download. Sorgenti locali di product-admin-api, moduli condivisi e configurazione invariati rispetto a `a91ea42`; il verbale precedente riporta soltanto un digest sorgente abbreviato e non una prova di identità runtime. Pacchetto precedente verificato non acquisibile: gate non superato, candidato non importato. Bundle pubblico ancora `index-zrzhSjSU.js`. Zero deploy/Publish/SQL/AI/scritture Shopify; nessun cambiamento di grant, policy o budget. [Registro e impedimento](release/editor-botanico-marco/ADMIN-UX-V2.md#sblocco-rilascio--verifica-del-5-dicembre-2026). **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## 5 dicembre 2026 · Admin Marco UX V2 — BLOCKED al preflight

Mandato candidato `193a14018b274ca360b9a7a0cf273d30688127a3`. Il sito risponde HTTP 200 e serve ancora `index-zrzhSjSU.js`; checkout locale pulito su `50cf869`, import parità `a91ea42` presente. Gli strumenti accessibili e la documentazione ufficiale non consentono di attestare la versione Edge distribuita recuperabile e il suo ripristino isolato: il prerequisito obbligatorio non è superato. Nessun import candidato, deploy, Publish, SQL, modifica policy/grant/budget, chiamata AI o scrittura Shopify. Test UX/capability e account reali non eseguiti. [Verbale e registro versioni](release/editor-botanico-marco/ADMIN-UX-V2.md). **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## 4 dicembre 2026 · Rilascio parità Dalia (PARTIAL)

Import `a91ea42` da `5ccec7a`, deploy solo product-admin-api, Publish frontend, ATTIVA-PARITA applicato (0032): Marco può modificare a mano le sei sezioni PDP. Collaudo con account reali da eseguire. [Verbale](release/editor-botanico-marco/VERBALE-RILASCIO-PARITA-20261204.md) **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## 4 dicembre 2026 · Parità editoriale Dalia Glory

Il candidato estende la revisione privata, il catalogo Admin e product-admin-api alle sei destinazioni PDP. Predisposti registro per le coppie attributo/valore, creazione controllata del primo valore e grant nominativo reversibile. La policy AI resta V1. Rilascio e UAT reale richiedono autorizzazione. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Matrice, prove e rollback](release/editor-botanico-marco/PARITA-DALIA.md)

## Parità PDP Dalia Glory · precedente candidato 00f26de

Verificati 20 metafield sulla Dalia e 13 sulla Yucca. Preparati trasferimento dei punti speciali, difficoltà esplicita e periodi confermabili per campo. Quattro componenti dedicati restano bloccati per Marco. La produzione resta sulla release V1. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Matrice, prove e rollback](release/editor-botanico-marco/PARITA-DALIA.md)


## Admin Marco ordinario · candidato del 4 dicembre 2026

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Preparati l’editor dei prodotti collegati, la policy AI nominativa V1 e il registro economico riservato al titolare. Test su dati sintetici e database temporaneo. Attivazione, collaudo cliente e rilascio restano da autorizzare. [Procedura, matrice e rollback](release/admin-marco-ordinario/RILASCIO.md)

- 2026-12-04: fix formattazione descrizione PDP pubblicato (import `022dc43`, bundle `index-BNDr6_0B.js`, rollback `index-hCLlImvo.js`); zero Shopify/AI. PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

## 4 dicembre 2026 · Formattazione della descrizione estesa PDP

**Candidato frontend verificato · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Sulla Yucca gloriosa la descrizione testuale Storefront arriva già concatenata su una riga. Il candidato usa l’HTML originale filtrato e mantiene il fallback testuale per le schede legacy. Verificati 32 blocchi e 15 titoli su desktop e mobile, typecheck, build e regressioni PDP. Rilascio da autorizzare. [Nota di regressione e controlli dopo il rilascio](release/PDP-DESCRIZIONE-SHOPIFY.md)

## 4 dicembre 2026 · Avvisi editoriali della scheda botanica

**Fix verificato offline · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Le segnalazioni sulle fonti della generazione distinguono ora le verifiche aperte dalle risoluzioni motivate salvate nella revisione privata. Il salvataggio della sola annotazione conserva lo stato READY. Le bozze storiche senza annotazioni mostrano gli avvisi come aperti. Superati 12 test backend, 5 test browser con API simulate, controlli TypeScript frontend/Edge e build. Nessuna migrazione o distribuzione. [Guida di Marco](editor-step1/GUIDA-MARCO.md#avvisi-sulle-fonti-della-generazione)

## 4 dicembre 2026 · Deploy fix canali — SUCCESS; verifica finale BLOCKED

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Distribuita esclusivamente `product-admin-api` dal fix approvato `ee88114`; checksum source/files/settings inviati `4c6f5c1b8b76844def1bc942263349ddc9c0d1db781efc17f4d78cc4b4f48217`. 11 test offline e controllo Deno PASS. Dopo il 401 della sessione preview, la sessione valida del titolare riceve **400 VALIDATION_ERROR — Azione non autorizzata** sull'anteprima: `canSync:true` ma `lifecycleActions:[]`, controllo invariato prima delle letture Shopify. `get_product` conferma mapping esatto e **DRAFT**; HTTP 200 dell'anteprima e zero pubblicazioni APP **non attestati nuovamente**. Nessun aggiramento dei grant, altro deploy, Publish, migrazione, AI o scrittura Shopify. [Verbale finale, checksum, evidenze e rollback selettivo](release/editor-botanico-marco/rilascio-marco-shopify-20261203/DEPLOY-CANALI-20261204.md).

## 4 dicembre 2026 · Errore lettura canali — FIX READY, non distribuito (stato storico precedente al GO)

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Causa riprodotta: lo snapshot preliminare `DeliveryProduct` richiede `deliveryProfile`, negato da Shopify con HTTP 200 e GraphQL `ACCESS_DENIED`; il client solleva un errore e l'API lo converte in 500. La query originale `resourcePublicationsV2` funziona in versione effettiva `2026-10`: zero pubblicazioni APP attive/programmate e `hasNextPage:false` sul solo GID tecnico `16061305782612`. Patch esclusivamente dell'anteprima, snapshot delle mutazioni preservato; 11 test offline PASS, controllo Deno PASS e percorso locale corretto verificato in sola lettura. **Nessun deploy: l'endpoint live resta da correggere previo nuovo GO per la sola product-admin-api.** Nessun Publish, migrazione, modifica grant/quote o scrittura Shopify. [Diagnosi, delta, evidenze e rollback](release/editor-botanico-marco/rilascio-marco-shopify-20261203/INCIDENTE-CANALI-20261204.md).

## 4 dicembre 2026 · Rilascio Editor Marco e Shopify — PARTIAL

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Candidato `8e61b614` importato selettivamente sulla sua base diretta `46e33bd`; release `4ebc55c`. Distribuite soltanto `product-admin-api` e `product-admin-ai`; frontend pubblico `index-BXGkLwF4.js` verificato. Un solo DRAFT tecnico Shopify `gid://shopify/Product/16061305782612`, breve/estesa/botanica/lista/FAQ/SEO e variante riletti; aggiornato soltanto `seo_title` sullo stesso GID. Valore manuale fornitore preservato. Marco reale, solo Editor: bozza privata propria, quattro revisioni, preparazione per campo e grant sync verificati. Quote botaniche/generiche 0/0, nessuna AI. **Residuo: lettura completa dei canali HTTP 500; assenza da tutti i canali non attestata. Non dichiarata consegna completa.** Nessuna migrazione, modifica permessi o scrittura commerciale. [Verbale dettagliato e rollback](release/editor-botanico-marco/rilascio-marco-shopify-20261203/VERBALE.md).

## 3 dicembre 2026 · Consegna Editor Marco e Shopify

**IMPLEMENTATION READY · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Su base Lovable `46e33bd`, il candidato collega la revisione botanica pronta al DRAFT e al prodotto già associato. Verificati offline rilettura per campo, recupero idempotente, protezione SEO e consumo dei valori PDP. Rilascio, collaudo reale e quota ordinaria da autorizzare. [Matrice, guida Marco e checklist](release/editor-botanico-marco/CONSEGNA-MARCO-SHOPIFY.md)

## 3 dicembre 2026 · Candidato Editor con revisione SEO

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** La generazione completa propone quattro campi SEO oltre alle venti sezioni botaniche. Accettazione per campo e salvataggio esplicito nella bozza. Compatibilità verificata offline; rilascio e collaudo SEO reale da autorizzare. [Contratto, mapping e procedura di rilascio](release/editor-botanico-marco/SEO-REVISIONE-UMANA.md)

## 3 dicembre 2026 · Quota nominativa C aperta

**QUOTA_READY_NO_SEND · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Una generazione botanica per il titolare sulla bozza `bce01e5a…`, scadenza 20:00:29 UTC; generici 0/0; nessun invio.

## 3 dicembre 2026 · Prompt C attivato lato server

**PROMPT_C_ACTIVE · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** `MARCO_EDITOR_PROMPT=C` impostato; quote 0/0, nessuna quota nominativa, nessuna generazione, bozza `bce01e5a…` invariata.

## 3 dicembre 2026 · Bozza Collaudo AI C verificata

**READY_FOR_SINGLE_GENERATION · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Bozza `bce01e5a…` del titolare, privata, 28 fatti originali, 0 generazioni. Quote 0/0 e prompt B invariati; C e quota nominativa non attivati.

## 3 dicembre 2026 · Nuova bozza Collaudo AI C

**IN ATTESA DEL TITOLARE · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Bozza non creata dall'agente, che non ha una sessione reale del titolare. Il testo dei 28 fatti da inserire a mano è pronto. Limiti, quote 0/0, prompt B e permessi invariati.

## 3 dicembre 2026 · Preparazione collaudo Gemini C sulla bozza Yucca

**PREPARATO, NON ATTIVATO · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Bozza privata del titolare identificata, 28 fatti recuperati, appunti e SQL della quota nominativa predisposti ma non applicati. Impedimento: limite di una generazione per bozza già consumato il 30/11. Vedi `docs/release/editor-botanico-marco/VERBALE-PREPARAZIONE-COLLAUDO-GEMINI-C.md`.

## Quota botanica dedicata · Candidato al rilascio controllato

**READY tecnico · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Preparata la 0028 additiva, non applicata, e integrato l’Editor 675b7ff. I suggerimenti Admin restano sul budget ordinario. La quota botanica può aprirsi per una sola prenotazione nominativa e si richiude prima del provider. Produzione invariata. [Gestione quote e costo](release/editor-botanico-marco/GESTIONE-QUOTE-AI.md) · [Ordine operativo](release/editor-botanico-marco/RILASCIO-REVISIONE-UMANA.md)

## 3 dicembre 2026 · Ordine unico di rilascio e collaudo personale

**BLOCKED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il candidato 675b7ff resta tecnicamente pronto. Il budget 0/giorno e 0/mese verificato in produzione è condiviso da generazione botanica, proposte e riscritture Admin. Una quota 1/1 non riserva la chiamata al titolare. Finestra sospesa prima di qualsiasi modifica; baseline B, 0/0 e 2.000 token di output. [Ordine operativo e condizioni di arresto](release/editor-botanico-marco/RILASCIO-REVISIONE-UMANA.md#ordine-operativo-unico--decisione-sulla-quota)

## 3 dicembre 2026 · Preparazione rilascio controllato Editor

**READY tecnico · collaudo con generazione BLOCKED dalle quote 0/giorno e 0/mese · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Confrontati bundle pubblico e marker Edge con la ricevuta della release. Preparati cambio coordinato e rollback verso d31c881 per il candidato 675b7ff. Nessuna attivazione. [Guida developer e rollback](release/editor-botanico-marco/RILASCIO-REVISIONE-UMANA.md) · [Checklist titolare e riscontro UI](release/editor-botanico-marco/COLLAUDO-TITOLARE-REVISIONE-UMANA.md)

## Editor botanico · Revisione umana per campo

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il candidato conserva testo originale e FAQ, evidenzia le affermazioni da verificare e trasferisce nella bozza soltanto i campi accettati. Rilascio coordinato frontend/Edge e attivazione di C in attesa di autorizzazione. [Flusso, limiti e rollback](release/editor-botanico-marco/EDITOR-REVISIONE-UMANA.md)

## 3 dicembre 2026 · Sblocco locale UAT

**BLOCCATO · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Sul Mac Apple silicon non è stato trovato un runtime Docker avviabile. Le porte alternative sono risultate disponibili al controllo. Stack e frontend fermi in attesa del primo avvio manuale di Docker Desktop. [Verifica e intervento richiesto](release/editor-botanico-marco/FASE-6-COLLAUDO-REALE.md#tentativo-di-sblocco-sul-mac-apple-silicon)

## 3 dicembre 2026 · Collaudo reale Yucca, Fase 6

**NO-GO · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** La CLI locale non raggiunge Docker. Admin UAT, autorizzazione, quota residua e massimale economico della singola chiamata restano da attestare. Verificati il dataset di 28 fatti e il solo collegamento TLS della postazione al gateway. Zero generazioni. [Riscontri e checklist operativa](release/editor-botanico-marco/FASE-6-COLLAUDO-REALE.md)

## 3 dicembre 2026 · Prompt C nel percorso Admin di collaudo

B resta il default. Il candidato integra C per una sola bozza Yucca autorizzata e mostra il risultato in anteprima separata. Verificati offline contratto, autorizzazioni e conservazione della SEO. Il collaudo gateway e il giudizio di Marco restano aperti. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Rapporto e rollback della Fase 5](release/editor-botanico-marco/FASE-5-ADMIN-PROMPT-C.md)

## 2 dicembre 2026 · Editor AI botanico

Completata la fase di test offline sulla Yucca filamentosa. Superati 26 test con provider simulato e regressioni locali. Il collaudo con Gemini e la valutazione di Marco restano aperti. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Risultati dei quattro scenari](release/editor-botanico-marco/TEST-QUALITA-AI-EDITOR-2026-12-01.md)


## 30 novembre 2026 · Editor botanico Marco, rilascio tecnico selettivo autorizzato

Base pubblica verificata `5cc0374` / `index-7EG2CTYO.js`, delta `e49f512` integrato senza merge globale. Release applicativa `d31c881`. Applicata la sola SQL operativa 0026 (hash identico al candidato); 0027 è una ricevuta commentata senza statements operativi. Distribuita esclusivamente `product-admin-ai`, marker `marco-botanical-e49f512-20261130-zero-budget`, ricevuta source/settings `2f3e2fe8…5d84c64`. Quote **0/giorno e 0/mese**, ledger AI vuoto. **Verifica reale con titolare in preview collegata al DB operativo:** 20 sezioni modificate manualmente, una bozza tecnica privata, tre revisioni, riapertura da elenco e recupero versione 1 come nuova revisione; nessuna AI o scrittura commerciale. Marco: gate del ruolo Editor e grant esistenti verificati; UI Editor e quota testate in simulazione, non nella sua sessione reale. Publish e asset finali in verifica nella [ricevuta corrente](release/editor-botanico-marco/rilascio-2026-11-30/README.md). Archivio 5.450/857/4.593/952 e due grant invariati; API catalogo, archivio, Shopify e Cloudflare non distribuiti/modificati. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%. UAT AI reale FAIL/PENDING**, non concluso da test sintetici.

**PUBBLICATO VERIFICATO:** `index-CfPBeTYW.js`, `NewProductPage-ClKJLdmU.js`, `MarcoDraftsPage-CB835zZS.js`, da release `d31c881` / Publish `afd71f4`. Home/catalogo/PDP 200 e renderizzati, login archivio funzionante, zero errori pagina. Riapertura titolare sul dominio dopo Publish non testata: sessione terminata e rinnovo self non disponibile; prova reale in preview/DB operativo già PASS. Marco personale e Gemini reale restano pendenti. Quote finali 0/0, usage 0, archivio/grant invariati.

### Candidato precedente al mandato di rilascio

## 30 novembre 2026 · Editor botanico per Marco, candidato della PR #83

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%. Il punto 5 resta aperto.** La V3 pubblicata ha prodotto 155 e 198 parole nei due UAT Yucca, coprendo 2/15 e 4/15 fatti. Il candidato integra il prompt originale a venti sezioni, il salvataggio privato con storico e quote AI preventive. Il collaudo usa risposte simulate e un database PostgreSQL locale. Chiamate AI reali della sessione: zero. Il titolare deve autorizzare il rilascio selettivo. La spesa nel pilota di 12 prodotti richiede consenso specifico. [Consegna, collaudo e rollback](release/editor-botanico-marco/README.md) · [Guida per Marco](editor-step1/GUIDA-MARCO.md)

### Verbali delle versioni precedenti

## 30 novembre 2026 · Fix motore AI V3 dopo UAT reale FAIL

UAT reale Yucca (2/15 fatti, 155 parole) **FAIL**; correzione offline senza chiamate Gemini: citazioni per atomo, validazione per frase, audit grezzo non gonfiato, introduzione/SEO/tag da fonti, banner «Scheda incompleta – NON approvare». Deploy solo `product-admin-ai` (`452405ed…e2d2e2`), Publish solo delta Admin. Test OFFLINE: degradata bloccata, atomica 8/8 (non prova live). **UAT: FAIL/PENDING** fino al prossimo test manuale del titolare. API, archivio 5.450, grant Marco, Shopify, Cloudflare invariati. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Dettagli](release/editor-v3-marco-2026-11-30/README.md#fix-motore-v3--30112026-pomeriggio-dopo-uat-reale-fail)

## 30 novembre 2026 · Product Editor V3 per Marco, rilascio isolato

Backend API/AI distribuiti selettivamente, anteprima V3 integrata sulla base pubblica `365fd39`; **Publish verificato LIVE** dal commit applicativo `d7ed284`, asset `index-DlsnAUKj.js`, chunk `NewProductPage-JO4sPuby.js`: comando V3 e Anteprima cliente presenti. Homepage/catalogo/PDP/carrello/checkout ospite senza ordine e login archivio PASS; sessioni staff reali non disponibili. 102 Node + 36 Deno + 8 browser simulati PASS, preview build OK. Una sola chiamata V3 iniziale, SEO/tag derivati; grant Editor invariati. Curiosità solo anteprima senza grant. Shopify reale non toccato, certificazione metafield remota pendente. Sessioni reali Marco/titolare e UAT Gemini non testate. Archivio 5.450/857/4.593/952 preservato. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Ricevuta e rollback selettivo](release/editor-v3-marco-2026-11-30/README.md).

## 29 novembre 2026 · Archivio clienti, esecuzione additiva autorizzata

**Verifica post-Publish:** `/admin/clienti-storici` HTTP 200 con login staff, non più 404; asset pubblico `index-B2ZGww0w.js`, sorgente Publish `134f66b1d4ea4361c97128bab2f90c5c493fd65a`. Catalogo caricato e PDP con pulsanti acquisto; nessun ordine o checkout creato. **0 clienti e 0 grant: archivio non ancora consultabile**, accessi reali titolare/Marco non testati. Il passo esterno resta il trasferimento privato previsto dal runbook su perimetro privacy documentato, senza CSV in chat.

**INFRASTRUTTURA DISTRIBUITA · 0 CLIENTI · 0 GRANT · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Applicata la sola migrazione `0024_woo_archive_cloud_additive`; distribuita esclusivamente `woo-customer-archive`, source/settings SHA-256 `cb7d0861218ceb5e0d417933441ddbff0ad663c791e754849430ddb009763b4a`. RLS/ACL dirette negate, anonimo/token invalido 401 e import chiuso 403. Quattro test Edge e tre test minimizzazione PASS. Base V2 pubblica verificata per asset; delta UI archivio isolato, V3 non pubblicato conservato. Preview login staff senza 404 e senza errori desktop/mobile. Accesso reale titolare/Marco non testato, fonte reale non disponibile all’agente e trasferimento ancora chiuso. Backup presente/restore non verificato accettato dal titolare per questa sola aggiunta; nessun Restore o cambio Shopify/Cloudflare/newsletter. Publish richiesto dal commit `134f66b1d4ea4361c97128bab2f90c5c493fd65a`, completamento non ancora attestato dallo strumento. [Ricevuta verificabile](migration/admin-clienti-operativo/ESECUZIONE-LOVABLE-2026-11-29.md).

## 28 novembre 2026 · Consegna finale operativa, filoni indipendenti

**NO-GO alla consegna produttiva completa · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Nessun nuovo sviluppo, deploy, Publish, merge, migrazione, chiamata Gemini o dato reale modificato. Candidato #83 `14cd12a` invariato, HEAD iniziale documentale `3c4deda`; frontend pubblicato il 26/11, asset baseline ancora identici. Ultime baseline Edge documentate API `f32989d` / AI `874f2d3`, non revisioni runtime attestate. Checksum dei cinque archivi intatti; rollback operativo ancora da attestare, Revert generale può distribuire anche altre Edge e non va usato come rollback solo-frontend.

Preview Admin autenticata: controlli V3 visibili, quattro letture 200, zero AI e scritture. 924 test simulati precedenti conservati, non ripetuti. Home/catalogo/PDP pubblici 200; 60 GET redirect e 16 PDP renderizzate con canonical atteso PASS, **0 redirect legacy→PDP osservati**. Nessuna sessione Cloudflare autenticata: consegnati CSV e pacchetti già implementati, non attivati; CSV da solo perde UTM sulle query. Archivio #84 assente, **0 clienti importati**: backup/trattamento/fonte e compatibilità DDL/canale import Cloud restano prerequisiti. Grant Marco invariati (8 capability, 17/22 campi, 0/3 opt-in); vecchia proposta che revoca extra esclusa, preparata soltanto elevazione additiva nominativa. **Gemini 3 Flash Preview mantenuto; nessun A/B.** [Tabella unica, azioni esatte, versioni e checklist](release/CONSEGNA-FINALE-2026-11-28.md).

## 28 novembre 2026 · Consegna controllata Admin V2

**NO-GO al rilascio attuale · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Candidato esatto `14cd12a82192e54156815100ce7e5689e03a8654`, branch Lovable `codex/ai-product-editor-v3-20261127`. Verificati 737 Node, 141 Deno e 46 browser con servizi simulati; preview autenticata in sola lettura. Archivi frontend pubblico e due baseline Edge/candidati conservati in Git, estrazione byte-per-byte e controllo tipi dei quattro pacchetti PASS. Versioni runtime attive e rollback operativo non attestabili dagli strumenti: acquisire la corrispondenza gestionale fra revisioni attive e artefatti ripristinabili prima del rilascio. Curiosità manuale implementata, ma zero grant reali: nessun cambio permessi. Predisposto soltanto il piano della singola DRAFT tecnica. **Gemini 3 Flash Preview mantenuto; ulteriori A/B esclusi dalla consegna corrente**; note A/B sotto sono cronologia superata dalla decisione del titolare. Nessun Publish, deploy, merge, migration, AI o dato reale modificato. [Verbale unico, artefatti e checklist](release/admin-v2-consegna-2026-11-28/README.md).

## 28 novembre 2026 · Chiusura tecnica dei tre filoni

**PENDING_CLIENT_ACCEPTANCE · SAL ufficiale 57,75%.** Il candidato applicativo riunisce la genealogia di #79, #80, #83 e la correzione #78. Curiosità dispone di un percorso manuale con doppia rilettura collaudata in isolamento. Il registro live espone zero grant nominativi per il campo. A/B bloccato prima di ogni chiamata, costo incrementale 0 crediti. Nessuna distribuzione dell’editor integrato. [Matrice campi, UAT, guida e rollback](release/ai-editor-v3/README.md#candidato-integrato-e-uat-del-28-novembre-2026)

- **Redirect, PR #82.** 16 identità e 16 PDP verificate, 272 risposte HTTP. Zero redirect legacy diretti attivati. Configurazioni pilota e completa verificate in isolamento. [Ricevute e change Cloudflare](https://github.com/Rosin355/your-e-commerce-blueprint/blob/6257b67/docs/seo/recupero-2026-11-27/README.md)
- **Archivio e Marco, PR #84.** Originale riconciliato a 5.450 clienti, 857 acquirenti e 952 acquisti. Zero clienti importati, zero promozioni. Prova locale di restore, parità completa e autorizzazioni. Backup ripristinabile in produzione, conservazione e identità nominativa attendono attestazione. [Ricevuta, autorizzazioni e rollback](https://github.com/Rosin355/your-e-commerce-blueprint/blob/ce9514f/docs/migration/admin-clienti-operativo/GATE-FINALE.md)
- **Sito attivo.** Homepage, catalogo, dashboard staff, login anonimo e checkout Shopify con riepilogo verificati. Zero ordini. Il nuovo editor integrato e la pagina clienti storici attendono il rilascio.

## 28/11/2026 — Pilota A/B Yucca bloccato prima della prima chiamata

**BLOCKED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il controllo offline sul candidato `d64abfb` è passato. La credenziale gateway dedicata è assente nell’ambiente del banco. Nessuno dei due modelli è stato invocato: 0 chiamate e 0 crediti Lovable consumati per il pilota. La scelta del modello resta aperta. [Verbale del pilota](release/ai-editor-v3/README.md#pilota-ab-del-28-novembre-2026)

## 27/11/2026 — Validatore V3 e confronto modelli predisposto

**READY_FOR_CONTROLLED_TEST · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Sulla fixture mirata il candidato passa da 3/14 a 4/14 fatti distinti (da 4/15 a 5/15 nel conteggio storico). La fonte supporta il portamento verticale. La cura inventata e il giudizio estetico sui fiori sono scartati. Il retest storico resta a 165 parole e 9/15. Preparata una coppia Gemini/GPT-5.4 Mini con identificativi verificati nel gateway. Eseguite solo prove sintetiche. [Verbale e gate](release/ai-editor-v3/README.md#candidato-semantico-e-pilota-da-una-coppia)

## 27/11/2026 — Retest reale AI Product Editor V3 su Yucca filamentosa

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il retest successivo al deploy ha prodotto 165 parole, con 9/15 fatti coperti e quattro problemi di sezione. Il registro Lovable conferma Gemini 3 Flash Preview nella finestra della prova. I motivi dei singoli scarti e la lunghezza grezza richiedono evidenze assenti nel registro. La decisione sul modello resta aperta. [Diagnosi e verbale UAT](release/ai-editor-v3/README.md#diagnosi-del-retest-da-165-parole)

## 27/11/2026 — Deploy correttivo isolato product-admin-ai V3

**DEPLOY SUCCESS · READY_FOR_REAL_GEMINI_TEST · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Distribuita esclusivamente `product-admin-ai` dal sorgente autorizzato `874f2d398bdb4c635955243ac2a3e1fc5546a254`; 31 file verificati byte per byte, manifest `d6c02bbc…e9ccf41`. Ricevuta sorgenti/settings `14af6f9a…7fc332`, non SHA runtime. OPTIONS 200, senza token/token invalido 401; controlli autenticati non generativi 422 attesi prima di prenotazione/provider, log post-deploy coerenti senza errore tecnico, 43 regressioni offline PASS. Anteprima Admin autenticata visibile e sito pubblico HTTP 200. Zero chiamate Gemini: il titolare eseguirà una sola generazione. Nessun’altra funzione, Publish, merge, migration, permesso, secret, configurazione o dato commerciale modificato. Rollback a `fa2a079` conservato e autorizzato solo per regressione tecnica confermata, non eseguito. Runtime crittografico non attestabile; `sectionAudit` da verificare nella futura risposta valida, qualità reale ancora da accettare. [Ricevuta, controlli e rollback](release/DEPLOY-CORRETTIVO-PRODUCT-ADMIN-AI-V3-874f2d3-2026-11-27.md).

## 27/11/2026 — Correzione Product Editor V3 dopo il collaudo Yucca

**READY_FOR_RETEST · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** La regressione ricostruisce il 5/15 su 137 parole. Sul medesimo testo la copertura corretta è 8/15; con tre sezioni derivate localmente arriva a 10/15 e 163 parole. I cinque fatti residui bloccano l’approvazione. Nel browser la revisione manuale raggiunge 15/15 e 292 parole senza ulteriori richieste AI. Verificati SEO deterministica e salvataggio simulato degli otto campi supportati. Curiosità autonome in sola anteprima. [Verbale, matrice e guida al retest](release/ai-editor-v3/README.md#correzione-post-uat--candidata-al-retest)

## 27/11/2026 — Product Editor V3 pronto per UAT isolato

Il candidato V3 deriva dalla head della Draft #80, `bcb431e`, che registra anche la prova reale e il deploy selettivo di `product-admin-ai` con prompt @2 dal commit `da55301`. La V3 introduce anteprima cliente, revisione contestuale, copertura dei fatti e approvazione della bozza interna. Il collaudo simulato su Yucca copre 15 fatti utilizzabili su 15 e tiene separati quattro conflitti e una formulazione ambigua. L’AI reale V3, la distribuzione e l’accettazione cliente sono aperte. **READY_FOR_UAT isolato · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Verbale V3, mapping e anteprima](release/ai-editor-v3/README.md)

## 27/11/2026 — AI Product Editor V2 in collaudo

Candidato sviluppato sul branch `codex/ai-product-editor-v2-20261127` da `1da7ee1` della Draft #79. Il contratto `online-garden-editoriale-it@2` introduce rendiconto dei fatti, gestione di negazioni e conflitti, avvisi editoriali e revisione per sezione. I test usano il testo originale della Yucca filamentosa e un provider simulato. **READY_FOR_UAT** in ambiente isolato. Prova con AI reale, collaudo personale di Marco e rilascio restano da autorizzare o completare. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** [Verbale, matrice dei campi e checklist](release/ADMIN-V2-AI-PRODUCT-EDITOR-2026-11-27.md)

## 26/11/2026 — Candidato metafield preparato dopo approvazione, NON distribuito

- 27/11/2026: candidato AI Product Editor (Admin V2) READY_FOR_UAT in preview; vedi docs/release/ADMIN-V2-AI-PRODUCT-EDITOR-2026-11-27.md. Nessun deploy/Publish.

Candidato `e612b24` (base `66f2599`): nuova DRAFT include tutti i metafield richiesti/consentiti, definizioni Shopify paginate, tipo/accesso verificati, conferma botanica individuale, rilettura dei campi locali dopo salvataggio e read-back remoto prima di completare. Errori parziali e timeout non autorizzano una nuova create; recupero mantiene l’approvazione specifica senza esigere un nuovo grant sync. Riepilogo Admin distingue valori locali da metafield verificati; modifica di un dato annulla la sua conferma. **128 Node + 34 Deno PASS**, check dipendenze API PASS, build automatica preview OK, anteprima autenticata con scritture bloccate PASS. Nessun deploy, Publish, migration, grant o scrittura Shopify/DB/AI. Letture production Edge dall'anteprima e strumenti Shopify confermano identità esatta, **ACTIVE**, assenza sul canale Lovable, stock aggregato **0** su unica variante, **0 foto**, botanica/FAQ/caratteristiche assenti nella lettura Admin, PDP esatta pubblica “Prodotto non trovato”. Rilette **26 definizioni PRODUCT**: `promo_text` single-line (registro multilinea), `long_description` rich-text Shopify (non owner della descrizione Admin), due metafield taxonomy Shopify a riferimenti metaobject esclusi. Online Store/mercati/accesso definizioni e valori dei campi non mappati non interamente esposti dagli endpoint disponibili: **NO-GO deploy/Publish finché completati e autorizzati**, candidato pronto alla revisione. Backend originale preservato; **PENDING_CLIENT_ACCEPTANCE**, SAL **57,75%**. [Report corrente](release/ADMIN-V2-RILASCIO-PRODUCT-ADMIN-API-2026-11-26.md).

## 26/11/2026 — Verbale iniziale audit, prima del piano approvato

Identificata tramite mapping canonico la Yucca di collaudo: Product `16026906460500`, Variant `58634556997972`, SKU `OG-NP-146C68CF06-A15884233C`; operazione `VERIFIED_DRAFT` alle 17:42:47 UTC. Il percorso di creazione invia soltanto il metafield tecnico e l'eventuale `custom.short_intro`, omettendo i dati botanici salvati; 13 valori Admin, zero verifiche remote per campo, tutti ancora `publish_blocked=true`. Il successo della creazione non certifica la sincronizzazione dell'intera scheda. La pubblicazione esplicita esiste ma riguarda soltanto Headless, non Online Store né Lovable. Stato ACTIVE, assenza pubblicazioni e inventario 0 sono evidenze riferite dal collaudo, NON riletti: lo strumento Shopify ha rifiutato l'accesso per autenticazione scaduta. Definizioni Shopify, mercati, foto e visibilità del prodotto esatto restano da attestare. **Alle 18:05 UTC il cliente conferma la selezione manuale dei mesi: nessuna prova di generazione AI dei periodi.** Il supporto botanico rispetto al testo rimane da verificare, senza cambiare i valori. Letti anche percorsi Admin di invio singolo/revisione multipla/creazione combinata/recupero e RPC live bozza/sync: il gap è nella create, non una mancanza generale di read-back nel field sync. **110 test Node + 28 Deno PASS**, provider simulati; nessuna AI o scrittura commerciale. Solo documentazione/piano aggiornati, zero modifiche applicative, migration, permessi, deploy o Publish. **NO-GO accettazione/rilascio; PENDING_CLIENT_ACCEPTANCE**, SAL invariata **57,75%**. [Diagnosi, mapping e piano](release/ADMIN-V2-RILASCIO-PRODUCT-ADMIN-API-2026-11-26.md).

## 26/11/2026 — Correzione AI editor: rilascio coordinato completato

Commit applicativo `d252925`: prompt editoriale coerente con schema/fatti indicizzati; sezioni valide conservate, avvisi per sezioni escluse, errore senza fallback e retry aggiornato nell’editor. **272 test Node + 27 Deno PASS**, handler finale 64 PASS (riesecuzione), preview compilata; browser autenticato pre-rilascio e retry sintetico mobile PASS, zero scritture. Distribuita **solo `product-admin-ai`**, runtime `verified-editorial-20261126-r2`, OPTIONS 200/no-auth 401. Publish frontend completato dopo una sola richiesta: asset pubblico `index-kMoBF-yp.js`; home/catalogo/login Admin HTTP 200, zero errori pagina. Avvisi e retry del bundle LIVE verificati con provider/Editor sintetici isolati, non una sessione reale post-rilascio. Nessun deploy `product-admin-api`, cambio DB/permessi/secret/flag/Shopify/negozio pubblico. Test Gemini sui due input originali e sessione Marco ancora aperti: **PENDING_CLIENT_ACCEPTANCE**, SAL **57,75%**. [Report unico](release/ADMIN-V2-RILASCIO-PRODUCT-ADMIN-API-2026-11-26.md).

## 26/11/2026 — Bug collaudo Admin V2: candidato correttivo, rilascio bloccato

Accertata la causa AI (prompt di copia/indici e fallback), preparati contratto editoriale, errori espliciti e rendering sanitizzato; letture asset separate dallo snapshot commerciale e paginate con grant invariati. Suite Admin 265 PASS e Deno 31 PASS; preview con AI mock applicata alla sola bozza in memoria. Due prove AI reali senza Shopify: prima rielaborata ma con giudizi non attestati, seconda rifiutata per claim non confermato. **NO-GO deploy/Publish**, nessuna operazione di produzione in questo intervento. Mancano causa HTTP asset dalla sessione Editor equivalente e validazione AI sui testi reali del collaudo. **PENDING_CLIENT_ACCEPTANCE**, SAL invariata **57,75%**. [Report unico e retest Marco](release/ADMIN-V2-RILASCIO-PRODUCT-ADMIN-API-2026-11-26.md).

## 26/11/2026 — Admin V2 Marco: SQL e cinque grant verificati, release ancora bloccata

Nel progetto Lovable Cloud esistente sono stati applicati registro, journal e lifecycle della PR #76 e concessi al solo account Editor nominale di Marco i cinque field keys `tags`, `product_gallery`, `product_formats`, `product_unpublish` e `product_archive`. Lettura indipendente successiva: esattamente una riga `admin_catalog_capabilities` contiene tutte le cinque chiavi; nessun account possiede `product_delete`; mapping `short_description` → `custom.short_intro`; journal `admin_catalog_approvals` con otto righe e zero `IN_FLIGHT`/`REVIEW_REQUIRED`. Le RPC risultano aggiornate rispetto agli hash iniziali; il verbale di esecuzione e gli script sono registrati in [MARCO-SQL-PERMESSI-2026-11-26.md](release/MARCO-SQL-PERMESSI-2026-11-26.md).

Snapshot privato completo dichiarato e controllato, **senza restore drill eseguito**. Il report PR #73 documenta `product-admin-ai` già DEPLOYED e funzionante sul percorso precedente; prima di proporne un nuovo deploy occorre dimostrare differenze effettive richieste dal candidato #76. Rimangono **NO-GO** per deploy `product-admin-api`, nuovo Publish, scritture Shopify e accettazione cliente fino ai rispettivi GO e test. L'HEAD del ramo Lovable isolato dopo le migrazioni è `9a88b993632282d1e1bfca53a9542ff9bb09ebcc` prima dei soli aggiornamenti documentali. SAL ufficiale **57,75%**.

## Candidato unico Admin V2 · decisione del 25 novembre 2026

Base isolata `ddc27ef` comprensiva delle PR #73–75. Il candidato applicativo `97797af` copre revisione editoriale, creazione DRAFT, aggiornamenti selettivi e ciclo di vendita con journal. Il dominio serve `index-BcqOotvz.js`. Preparazione tecnica verificata. SQL, grant, Edge, Publish e collaudo commerciale attendono decisioni distinte. Aperte Safari, sessione di Marco, IA autentica e modifiche strutturali delle varianti esistenti. SAL **57,75%**. [Verbale operativo corrente](release/ADMIN-V2-CONSEGNA-MARCO-2026-11-25.md)

## Admin V2 operativo per Marco · 25 novembre 2026

PR #74 integrata sul ramo Lovable isolato a `f5b7ae0`. Editor sincronizzato, produzione a `index-BcqOotvz.js`. Il registro e il journal sono pronti per la decisione SQL. Restano aperti la scelta dei tre grant personali, il recupero verificabile della Edge attiva e il collaudo autenticato di Marco. Deploy Edge e Publish in NO-GO. SAL ufficiale **57,75%**. [Verbale, decisioni e rollback](release/MARCO-EDITOR-SHOPIFY-2026-11-25.md)

## Chiusura AI della nuova bozza · 24 novembre 2026


La PR #73 è integrata sul ramo isolato e la Edge product-admin-ai è distribuita. Il database ha tre abilitazioni per la sola nuova bozza di Marco. Il frontend è pubblicato su onlinegarden.it. Una generazione reale sulla descrizione e la riapertura della bozza di collaudo sono verificate. La prova SEO e tag con l’account di Marco rimane aperta. La SAL resta 57,75%. [Stato di rilascio e rollback](release/PR73-CHIUSURA-AI.md)

## Aggiornamento corrente — 21 novembre 2026, ore 13:29 CET: security release verificata (report Lovable)

## Admin V2 · intervento del 21 novembre 2026

Il candidato completa i filtri globali, gli stati di pubblicazione per canale, il tipo commerciale, il controllo dei formati Shopify e dei conflitti. La lettura di produzione conferma una bozza locale e una distinta bozza tecnica presente in Shopify fuori vendita. Per gli esiti correnti di merge, deploy e Publish consultare il [registro di rilascio](admin-v2/RELEASE-REPORT.md). Per Marco resta la [prova personale](admin-v2/FINAL-ACCEPTANCE.md).

**Fonte:** report del rilascio e scansione approfondita comunicato da Lovable; dati del codice controllati su GitHub. Questa nota registra le verifiche riferite senza attestare direttamente l'esecuzione dei test sul server.

- `shopify-admin-proxy` ridistribuita con allowlist `sanitizeProductUpdatePayload`; SHA del codice inviato `8d86d25264f78f6faa2cecf2345ace7e627ce3620d45dbba2d26895836d26ee0`. Deployment ID non esposto; impossibile rileggere la revisione binaria in runtime. Secondo il report: chiave pubblica rifiutata 401, senza login rifiuto 500 senza dati (risposta anomala preesistente), sessione Admin legge catalogo, ID cliente/prodotto non valido respinto senza scritture.
- Frontend pubblicato e verificato da Lovable su `onlinegarden.it`, asset `index-DQT9047V.js`: homepage, catalogo, accesso Shopify Customer Accounts e login Admin caricati; checkout Shopify raggiunto con prezzo/prodotto attesi e nessun pagamento/ordine eseguito.
- Scansione quick: **0 Critical, 0 Warning, 1 Info** immagini prodotto pubbliche (comportamento intenzionale). Deep scan post-rilascio **0 Critical**; warning prodotto non più presente. Rimane avviso su email nei log, riferito a righe 69/189/237 di un precedente file: `sync/customers-sync-shopify.mjs` nella versione corrente ha **4 righe** e richiama `sync/lib/customer-preflight-cli.mjs` che espone solo percorso offline, report e codici d'errore sanitizzati. La prova sintetica `sync/tests/customer-log-redaction.test.mjs` controlla l'assenza di indirizzi email in stdout/stderr, anche sui casi di errore. **Triage: falso positivo storico rispetto al sorgente attuale; non afferma nulla sul contenuto dei log esistenti, che non è stato ispezionato.**
- Scelta raccomandata: chiudere l'avviso stale come `false positive / outdated evidence`, mantenendo traccia di finding, commit, file e test; NON cancellare/alterare log, né nascondere finding nuovi. Conservare l'Info Storage come decisione accettata e motivata.
- **Ancora da collaudare**: sessione personale di Marco nell'Admin V2 e una modifica controllata a un prodotto; eventuale verifica cross-account e logout cliente. Checkout è stato verificato fino all'apertura Shopify, **non** acquisto/pagamento reale.
- Migrazione legacy: 0/857 clienti storici associati o creati e **0/953 ordini WooCommerce** importati. Stato `BLOCKED_SOURCE_UNAVAILABLE`.
- **SAL 58%** rimane la stima gestionale del perimetro originale e non significa che il lavoro tecnico di sicurezza non sia chiuso. Una nuova baseline sulla consegna operativa senza storico non recuperabile potrà essere definita separatamente e approvata dal cliente.

**Prossima fase:** Admin V2 — checklist finale su permessi di Marco, creazione/modifica DRAFT, immagini, varianti, AI, sincronizzazione Shopify, pubblicazione autorizzata, rollback e handoff, con test circoscritti e senza modificare il catalogo live senza consenso.

## Aggiornamento 21 novembre 2026 — collaudo cliente autenticato e rilascio

- Il proprietario ha fornito schermate dell'account Shopify autenticato che mostrano un ordine Shopify esistente, il suo dettaglio, articoli e totale: **visibilità ordine proprio verificata visivamente**. Non sono stati acquisiti né pubblicati recapiti, indirizzi o dati di pagamento.
- La prova non certifica automaticamente il logout né l'isolamento verso un secondo profilo, né il recupero password staff. Questi controlli restano distinti.
- **PR #61 MERGED** su `main`, merge commit `e74d584163cd35dbd84a00362f8cd60912466b2b` (documentazione soltanto).
- Publish Lovable avviato per il progetto Online Garden, deployment ID `e75abdfd-a72e-4a23-a76b-1fbb2c657195`, risposta iniziale `pending`. Il connettore mostra il progetto pubblicato e pronto, ma **non conferma il completamento di questo deployment specifico né il bundle servito da onlinegarden.it**. Verifica HTTP da questa sessione non disponibile (risoluzione DNS nel runtime). Non dichiarare LIVE finché il bundle e le route non sono verificati.
- Nessun deploy della funzione legacy `get-customer-orders` è stato eseguito in questo intervento. La continuità dell'API per eventuali vecchie sessioni resta da verificare.
- Migrazione WooCommerce: stato invariato `BLOCKED_SOURCE_UNAVAILABLE`, zero clienti storici creati o associati e **0/953 ordini trasferiti**. Gli ordini Shopify visibili sono **ordini nativi del nuovo negozio**, non ordini Woo migrati.
- SAL gestionale invariata **58%** fino alla verifica effettiva del Publish e ai gate Admin/commerciali/DNS.

**Follow-up minimo:** verificare `/auth` e `/account` sul dominio live dopo la propagazione, login staff `/admin`, recupero staff e logout cliente su identità controllate; confermare asset e deployment, registrare il post-publish. Preservare credenziali/codici/indirizzi solo nelle interfacce originali.

## Area clienti e SAL del 21 novembre 2026

**Decisione di rilascio: Publish sospeso.** La [PR #60](https://github.com/Rosin355/your-e-commerce-blueprint/pull/60) è integrata in `main` al merge `054f85c`. Lovable indica `ba257cb` come commit della preview. Sulla candidata passano build, navigazione, carrello ospite e apertura del checkout. Entrambi gli ingressi clienti raggiungono Shopify. Il collaudo OTP e il recupero staff autenticato richiedono identità controllate. Il dominio pubblico serve ancora il modulo con password e il bundle account che richiama la funzione ordini precedente. Nessun nuovo deployment frontend o Edge.

**Chiusura storica del ciclo: `BLOCKED_SOURCE_UNAVAILABLE`.** Dai due CSV privati risultano 857 acquirenti con ruolo customer. Nessun cliente creato o associato e **0/953 ordini trasferiti**. Restano 848 candidati, 8 quarantene e una corrispondenza email da verificare. **SAL gestionale 58%**. [Evidenze di rilascio](release/SAL-2026-11-21.md) · [Riconciliazione](migration/woocommerce-history-2026-11-20.md).

## Gate tecnico · 20 novembre 2026

## Migrazione clienti e storico · 20 novembre 2026

Shopify osservato con 14 profili e 7 ordini del nuovo canale. Le 857 anagrafiche di acquirenti customer si ripartiscono in 848 da revisionare, 8 quarantene e 1 match email. Identità definitivamente riconciliate per import: 0. Transazioni storiche importate e riconciliate: **0/953**. [Risultati, export e procedura operativa](migration/woocommerce-history-2026-11-20.md).

Backup strutturalmente troncato, zero contenuti WordPress recuperati dal frammento. Su 1.274 percorsi storici, 16 candidati sono verificati e proponibili, 1.258 restano esclusi. Controlli HTTP, rendering, identità prodotto e simulazione dell’adattatore completati. GO alla revisione del titolare, NO-GO al cambio infrastrutturale. Nessun intervento sull’editor o sui servizi in produzione. [Pacchetto operativo](seo/REDIRECT-301-RELEASE-GATE-2026-11-20.md)

---

## Rilascio SEO P1 pubblicato — 12 novembre 2026

**Primo rilascio SEO concluso e verificato live il 12 novembre 2026.** [PR #49](https://github.com/Rosin355/your-e-commerce-blueprint/pull/49) MERGED, HEAD validato `91c26c11a47951b0bf822a644fd42428e8c9ae18`, main applicativo `2d1cee558ff1e292f5d8f34e9d0f86b87b5ce6fb`. [CI Storefront/PostgreSQL 17 e GitGuardian](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/43261015209) SUCCESS sul candidato; nessuna CI push main configurata. Publish Lovable `539ca523-c5ec-4fd0-b5de-3792c605d28d`, versione realmente servita su `onlinegarden.it`: **`seo-p1-20261112-r1`**, asset `/assets/index-7LGwLIzQ.js`. Il merge GitHub e il Publish sono stati verificati separatamente.

**Admin operativo preservato:** modulo live `readOnlyRelease-DRvoVRBm.js` HTTP 200, byte identici alla build validata, `readOnly=false`, marker `admin-delivery-20261110-r1`. Nessun cambiamento a sorgenti Admin/backend, configurazione operativa, grant, flag, migration o prodotti. Ruolo editor e sette capability nominative di Marco restano quelli già assegnati; accesso personale già confermato, senza ripetere login o canary. Questa verifica di continuità non certifica nuove operazioni dalla sessione cliente.

**Postcondizione server dopo il Publish, 12/11 ore 18:17:47 CET:** un solo account corrispondente, email verificata, solo ruolo `editor`, grant attivo con le sette capability e 14 campi; zero altri grant attivi. RLS sulle tre tabelle catalogo attiva e zero privilegi client. Lettura aggregata tramite connettore Lovable sul progetto corretto, senza email/UUID personali nell’output o nel repository; nessuna assegnazione ripetuta. Non è una nuova sessione cliente né una prova di scrittura.

**Sitemap e robots:** `/sitemap.xml` HTTP 200, XML valido con **1.349 URL (1.346 prodotti pubblici + 3 pagine)**, DRAFT tecnica esclusa. `/robots.txt` HTTP 200 con direttiva sitemap apex. Canonical renderizzati autoriferiti su catalogo/PDP/contatti; ricerca `noindex,follow`, PDP pubblica `index,follow`. Fotografia generata il 12/11 alle 16:27:20 UTC. Non è una garanzia di indicizzazione/ranking o una nuova URL Inspection Google.

**Verifica finale:** home, catalogo (1.346 prodotti), ricerca, PDP Rosa Jasmina, canonical/indexazione, offerte JSON-LD reali, breadcrumb/correlati con href, carrello e apertura checkout PASS. Desktop 1280×720 e mobile reale 390×844 senza overflow; override ripristinato. Preventivo standard Roma: €18,50 + €8,90 = €27,40, senza ordine/addebito o dati di contatto; carrello svuotato. Contatti e link Privacy presenti. Safari/iOS non verificati: il controllo Safari non ha risposto. Nessuna nuova prova di pagamento, consegna email o pubblicazione commerciale.

**Consegna complessiva PARZIALE:** accettazione su prodotti reali ancora da concordare; redirect 16 proposti/0 approvati/0 pubblicati; tariffa isole minori, testi societari/policy e ricezione notifiche da chiudere. Backup Drive verificato troncato: nessun database/testo/permalink recuperato. Le fonti GSC/export prodotto restano utilizzabili. `restoreVerified=false`. Stato e dipendenze nella [checklist unica](release/PROJECT-CLOSEOUT-CHECKLIST.md), prove in [release sanitizzata](seo/evidence/release-2026-11-12.json). I paragrafi datati sotto conservano la cronologia.

---

## Abilitazione account cliente — 12 novembre 2026

**Abilitazione account conclusa; accesso personale e permesso di modifica confermati dal proprietario. Collaudo operativo cliente non eseguito.** Lookup esatto ripetuto nel backend Lovable: un solo account e email verificata. Alle **10:13:55 CET**, transazione unica con ruolo minimo `editor` e grant catalogo nominativo attivo: `edit`, `sync`, `drafts`, `images`, `categories`, `prices`, `publish`; editing limitato ai 14 campi consentiti dal server. Nessun `admin` o `tech_admin`, nessuna variazione agli altri account.

Postcondizioni server delle **10:15:05 CET**: ruolo/grant effettivi confermati, zero grant attivi per altri utenti, RLS attiva, zero privilegi client sulle tabelle di capability e nessun EXECUTE client sulla RPC di approvazione. È una verifica delle autorizzazioni persistite e delle ACL/RPC, non una richiesta HTTP autenticata come cliente. Nessuna impersonificazione o credenziale richiesta.

**Configurazione aggiornata dal proprietario:** confermato il salvataggio di `PRODUCT_ADMIN_DRAFTS_ENABLED=true`, `PRODUCT_ADMIN_DRAFT_SHOPIFY_ENABLED=true`, `PRODUCT_ADMIN_SHOPIFY_SYNC_ENABLED=true`, `PRODUCT_ADMIN_CATEGORIES_ENABLED=true`, `PRODUCT_ADMIN_CANARY_SCOPE=null` e `PRODUCT_ADMIN_OPERATIONAL_APPROVAL=null`, senza cambiare il master o il modo globale. Il connettore nativo non aggiorna nomi esistenti; nessun trasporto alternativo o scrittura flag da parte dell'agent. I sei salvataggi sono un'attestazione esplicita del proprietario, non una lettura indipendente dei sei valori.

**Runtime riletto alle 10:55:56 CET** su `onlinegarden.it/admin/settings`: **master true / modalità globale canary / sync true**, marker frontend **`admin-delivery-20261110-r1`**. La stessa sessione tecnica continua a mostrare modifica campi non abilitata e accesso alle scritture negato. Il delta sync false → true è verificato live rispetto alle 10:09:13; gli altri valori specifici non sono esposti da questa schermata. Non si deducono i valori dalla sola presenza dei nomi. Alle **10:56:10 CET**, nuova query server conferma un solo account con email verificata, solo ruolo editor, grant invariato con sette capability/14 campi, zero altri grant attivi e RLS/assenza privilegi client preservate. Questa query conferma la configurazione server e resta distinta dalla successiva conferma di accesso personale.

**Conferma della sessione personale, 12 novembre 2026:** il proprietario ha risposto alla verifica in sola lettura confermando accesso personale riuscito e permesso di modifica abilitato in Admin/Impostazioni. Fonte: conferma esplicita in chat; sessione cliente non osservata direttamente dall’agent e nessuna impersonificazione. Non sono stati richiesti password, token o codici. La conferma chiude il passaggio di accesso dell’abilitazione account, non certifica salvataggio, sync, immagini, bozze, categorie o pubblicazione eseguiti da Marco. Queste operazioni non sono state collaudate durante l’abilitazione; nessun prodotto commerciale o tecnico scritto/pubblicato.

Codice funzioni e Admin identico tra main di partenza `6578dcdf5334b4d7fc33ac2e51f5a1d777f222b0` e sorgente dell'ultimo deploy `cb7fc573e2b8c8d4838bb49cec38b74961d39e78`. Nessun deploy/Publish, migration, nuovo canary o test applicativo ripetuto. Nessun prodotto tecnico o commerciale modificato/pubblicato; nessuna operazione su ordini, pagamenti o spedizioni. Versione frontend già pubblicata `admin-delivery-20261110-r1`, marker riletto nel DOM; nessuna nuova attestazione del bytecode backend. `restoreVerified=false` resta invariato.

[Registro attivazione sanitizzato](admin-v2-evidence/2026-11-12/client-account-activation.json) e [registro screenshot cliente già presente su main](admin-v2-evidence/2026-11-12/client-access-confirmation.json). Il secondo descrive lo screenshot fornito dal proprietario; l’immagine originale non è stata ispezionata in questa chat e non certifica operazioni di scrittura. Le sezioni successive conservano la cronologia e non descrivono lo stato corrente dell'account.

---

## Cronologia del 10 novembre — guard Admin #52 integrato e distribuito; abilitazione cliente allora pendente

**10 novembre 2026: rilascio del guard completato, consegna operativa a Marco ancora NON conclusa.** PR [#52](https://github.com/Rosin355/your-e-commerce-blueprint/pull/52) MERGED con commit di integrazione **`cb7fc573e2b8c8d4838bb49cec38b74961d39e78`** il 10/11 alle **19:24:21 CET**, dopo autorizzazione puntuale del proprietario. CI applicativa, PostgreSQL 17 e GitGuardian **SUCCESS** sul candidato **`e54d4d98ee09afac7bf79d3116074706370af11f`** ([run](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/42874590567)); sorgenti funzioni identici nel merge, nessun bypass. I commit documentali successivi non cambiano il codice distribuito; il workflow non esegue CI push su main.

**Deploy effettivo del solo `product-admin-api`:** Lovable ha verificato checkout pulito sul merge e SHA-256 del modulo `admin-v2-shopify-field-sync.ts` **`5f994970abfe1c032686df1e2a14e156ce3605d0e305e3d7f445904c3753faa6`**, entrypoint **`b15a7175bb89e6a5a0f20281ea4b678aa1778b7e7b48ebaf439e1e8913c14a9d`**. Pacchetto inviato **`8db90d7a67caacc580397e37db41f005605a08990adb4a2b624d55421224c91e`**; sono impronte dei sorgenti inviati, non un export del bytecode runtime. Nessun’altra funzione, migration, flag, ruolo, dato Shopify o Publish frontend modificato durante questo deploy. Il canary è rimasto chiuso e non è stato eseguito un altro test di scrittura live.

**Protezione SEO rilasciata:** snapshot live completo della coppia, conservazione dell’attributo adiacente, verifica post-write di entrambi e rifiuto degli snapshot incompleti. Titolo predefinito letto con lo stesso fallback al nome prodotto già usato dal sito. **7 nuovi test mirati PASS**, 2 regressioni pertinenti PASS, check Deno modulo/API e lint modulo PASS, oltre alla CI finale. La preservazione di un titolo SEO personalizzato è coperta dai test automatici, non da un nuovo canary live. Il valore raw nullo osservato sul titolo tecnico coincidente con il nome non prova una perdita del titolo effettivo: l’ipotesi di normalizzazione resta distinta dalle prove. La precedente richiesta circoscritta di ripristino è stata accettata dall’API senza cambiare il valore raw; non è registrata come ripristino raw riuscito.

**Percorso tecnico già eseguito, sempre sulla stessa DRAFT:** upload da computer/media READY; salvataggio e rilettura della bozza interna alle 17:22; replay RPC con stessi ID e senza duplicati (non un secondo salvataggio HTTP); una sola creazione Shopify dopo OK manuale del popup alle 17:51; fix Fornitore PR #51 con CI positiva e deploy API; recovery senza ricreare alle **18:08:46**, stato **VERIFIED_DRAFT**; modifica di `seo_description` versione **1 → 2** alle **18:16:17**, poi sync esplicito e rilettura identica alle **18:16:56**, errore nullo. Il `publish_state=published` del campo indica sincronizzazione, non pubblicazione del prodotto. Valori precedenti, versione e journal dei soli dati tecnici coinvolti conservati in archivio locale protetto, fuori Git; nessun export account/credenziali/clienti.

**Verifica finale in sola lettura:** 1 prodotto interno, 1 operazione, 1 mapping, 0 grant ordinari; GID **`gid://shopify/Product/15963458797908`**, variante `gid://shopify/ProductVariant/58250808787284`, SKU **`OG-ADMIN-CHECK-20261110-63B3FD`**, titolo **“TEST ADMIN — NON PUBBLICARE”**. Shopify resta **DRAFT**, media READY, una variante e `publishedOnPublication=false` sul canale Headless reale; descrizione SEO aggiornata presente. Il percorso pubblico aveva mostrato “Prodotto non trovato”. Nessuna pubblicazione o modifica commerciale, inventario, checkout, tariffe A/B, Sendcloud, SEO/redirect/GSC. Associazione logistica fallback A e profilo General soltanto osservati; nessun comando di modifica lanciato. Categorie editoriali vuote, zero mapping storici approvati.

**Capability effettive chiuse:** sync e nuove create OFF, approvazione operazione e scope null. Master true/canary come autorizzato; dopo chiusura la sessione tecnica mostrava modifiche non autorizzate, e la verifica SQL finale conferma zero grant ordinari. La registrazione del cliente è stata rinviata dal proprietario: nessuna identità cliente abilitata, nessun ruolo assegnato ad altri, nessuna sessione Marco collaudata. Il codice per il normale catalogo è presente, ma non viene dichiarato consegnato al cliente sulla sola prova tecnica.

**Versioni e limiti:** frontend live già verificato **`admin-delivery-20261110-r1`**, deployment `885640f0-b94e-4220-989c-dff4677b8125`, invariato dagli ultimi due rilasci backend. Migration originale/delta già applicati atomicamente, nessun SQL aggiuntivo. Smoke pubblico desktop/mobile precedente riutilizzato. Il successivo tentativo Admin mobile non ha applicato il viewport 390 e non è PASS; override ripristinato, Safari/iOS non attestati. Controllo aggiuntivo browser infine disconnesso, senza riaprire lo scope; non presentato come nuova diagnostica runtime. **restoreVerified=false**, rischio senza restore distruttivo già accettato. Nessuna nuova PR, attivazione o lavoro in background promessi; le sezioni successive conservano la cronologia.

---

## Stato live dopo il Publish — 10 novembre 2026, canary non ancora eseguito

**Migration e backend distribuiti; frontend pubblicato. Consegna operativa al cliente NON conclusa.** PR [#50](https://github.com/Rosin355/your-e-commerce-blueprint/pull/50) MERGED con commit di integrazione `096a435f0c0f6ba9722c67fbba2d1b8508678bc3`. CI applicativa, PostgreSQL 17.6 e GitGuardian SUCCESS sul candidato `5fbab624c60e81f7f90e72cbe3a740e3d97c662f` ([run](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/42837086444)). Non esiste CI push su main: non attribuire al merge un check non eseguito.

- **Migration PASS:** originale e delta applicati in una sola transazione nativa Lovable, dopo consenso puntuale del proprietario. Le due history Supabase contengono gli SHA-256 esatti `ce63ea211dd7b5f08e222f7b462afc5719a276782a80bca52c1b69abd29cf328` e `793fdc18a9c34e8575af3f9d74daac5ce0d04e666efccdaf733a3af202ba5d7c`. Sette tabelle RLS attiva/zero policy client, sei RPC service-only/search_path vuoto, nessun EXECUTE anon/authenticated. Nessun DELETE/TRUNCATE service_role sui nuovi journal. Il vecchio SECURITY DEFINER della sola RPC sync è preservato con ACL ristrette; nessun nuovo bypass RLS client.
- **File generati dal provider:** `drizzle/migrations/0015_admin_catalog_atomic_delivery.sql`, snapshot/journal Drizzle e tipi Supabase, integrati automaticamente sopra il merge, ultimo riferimento osservato `d9ad4902afeaae954bef56d1da0281cd2f17da57`. Il corpo applicato coincide con la proposta approvata salvo l’a capo finale; SHA file nativo `ee58531550b7e27c4003be80b5c9c43bbca7f689bc24f07d7f881669fceaa2b6`. Mantenerli come storico già applicato, non rieseguire il pacchetto. I sorgenti pending restano invariati.
- **Backend:** deploy mirato `product-admin-api` e guard `product-admin-ai` completato dal provider; codice funzioni identico alla revisione approvata. Impronte dei pacchetti inviati: API `b5b28ad35801dbf53de92d78997e157a5e26a36386635a11f18acb83727ed352`, AI `a52a2ac830a5e108421b4926b7a3bf4cfd93fb9b9055094bb89f7f78a24c73b0`. Non sono hash del bytecode riletto dal runtime. Prova live negativa dell’API: singola richiesta senza sessione rifiutata con `401 UNAUTHENTICATED / Token mancante`, prima dell’azione. Nessuna scrittura eseguita dalla prova. Il guard AI autenticato non è ancora collaudato live.
- **Frontend:** Publish Lovable `885640f0-b94e-4220-989c-dff4677b8125`; `onlinegarden.it/admin/settings` serve il marker DOM **`admin-delivery-20261110-r1`**. Diagnostica autenticata **16:07:40 CET: false / canary / false, READ-ONLY**. Dopo i soli file generati, typecheck/build PASS e tutti i 68 asset locali identici alla build del codice revisionato. Il tentativo opzionale di confrontare un asset con un client HTTP esterno al browser è stato rifiutato 403: non è usato come prova del contenuto live; vale il marker letto nel browser autenticato.
- **Configurazione canary parziale:** creati tramite strumento nativo i sei flag preparatori, inclusi scope esatto a scadenza, DRAFT interno ON richiesto, Shopify create/sync e categorie OFF, approvazione operazione nulla. Valori salvati write-only: non dedotti dall’inventario dei nomi. Il master esistente non è aggiornabile dal connettore; il suo passaggio a true è predisposto in UI e attende consenso al momento dell’azione. Ultimo runtime verificato master/sync OFF. Nessun prodotto o file caricato, nessun grant ordinario assegnato.
- **Account cliente:** assente in Auth al lookup esatto; registrazione rinviata dal proprietario. Nessun ruolo, account, password o capability attribuiti ad altri. Lo scope tecnico non è una sessione Marco. Unico DRAFT tecnico previsto, ancora non creato; nessuna pubblicazione commerciale provata o eseguita.
- **Recovery:** snapshot gestito `2026-11-10T05:26:11Z`, sorgente precedente archiviato, journal conservati. Rischio senza restore distruttivo accettato esplicitamente; **restoreVerified=false**. Nessun restore generale, export account o modifica a checkout/pagamenti, A/B, Sendcloud, inventario commerciale, SEO/redirect/GSC, clienti/ordini.

Le sezioni successive conservano la cronologia e non annullano questo stato più recente. Il salvataggio del master e il percorso DRAFT non sono attestati finché non vengono osservati.

---

## Consegna operativa Admin V2 — esecuzione 10 novembre 2026

PR di completamento [#50](https://github.com/Rosin355/your-e-commerce-blueprint/pull/50) **MERGED** il 10/11/2026 alle 14:46:08 UTC, main `096a435f0c0f6ba9722c67fbba2d1b8508678bc3`. [CI applicativa/PostgreSQL 17.6](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/42837086444) e GitGuardian SUCCESS su HEAD `5fbab624c60e81f7f90e72cbe3a740e3d97c662f`; codice integrato identico. Nessun bypass; repository senza branch protection/ruleset applicati al momento della verifica. Il workflow non esegue CI push/deploy su main: nessun PASS CI del merge dedotto. Operatività live ancora non dichiarata.

**Stato corrente: codice di completamento implementato; rilascio produttivo e accettazione NON conclusi.** Questo mandato autorizza migration additiva, backend, build operativa, un solo DRAFT tecnico e capability catalogo minime; supera i precedenti vincoli “solo preparazione” nel solo perimetro dichiarato. Le sezioni successive sono cronologia, salvo evidenze più recenti registrate esplicitamente.

- Partenza dal main effettivo `1324f0536eef3ff33ce43b8d74d84ba5307244a7`; PR #42/#46/#47 già integrate. Una sola PR di completamento; SEO #49 separata.
- Runtime live autenticato riletto il **10/11/2026 alle 15:18:56 CET**, origine `https://onlinegarden.it`: **false / canary / false**, stato **READ-ONLY**. Sessione tecnica, non sessione Marco. Nessuna attivazione deriva da questa lettura.
- L’account cliente indicato privatamente non esiste in Auth. Il proprietario ha rinviato registrazione/verifica: nessun account creato, nessuna password/codice richiesti, nessuna capability attribuita ad altri utenti. L’abilitazione cliente resta da eseguire sull’identità verificata.
- Implementati conferma UI + approvazione server persistita, actor/action/hash/versione/scadenza, claim singolo/audit, immagini da computer e READY, prezzi per variante, categorie editoriali manuali con identità verificata, pubblicazione separata sul canale Headless con controllo A/B. Salvataggio/invio iniziale sempre DRAFT; prodotto tecnico escluso dalla pubblicazione.
- Nessuna migration applicata, nessun deploy/Publish o flag produttivo modificato, nessun prodotto tecnico/commerciale scritto in questa fase. Il flag Vite nel codice prepara la futura build operativa; il default del codice resta fail-closed se manca l’esatto valore `true`. Merge, editor e sito pubblicato sono verifiche separate.
- Snapshot gestito osservato **2026-11-10T05:26:11Z**. Il proprietario accetta il rischio senza restore distruttivo di prova; **restoreVerified=false**. Sorgente backend precedente nota conservata e frontend precedente recuperabile; non è disponibile uno SHA attestabile del bundle backend attualmente in esecuzione.

## TODO SEO prioritario — 10 novembre 2026

**P1 — recupero visibilità organica dopo migrazione WooCommerce → Lovable/Shopify.** Il cliente segnala prodotti non più indicizzati e link storici in 404. È un problema da diagnosticare e correggere separatamente da Admin V2: non dedurre lo stato HTTP dal solo report Search Console.

- Fonte collegata: Google Search Console per `sc-domain:onlinegarden.it` tramite Windsor.ai. Prima settimana ottobre 2026: 299 clic e 25.353 impressioni; prima settimana novembre 2026: 155 clic e 10.704 impressioni (dati recenti suscettibili di consolidamento); il confronto segnala un calo, non ne identifica da solo la causa.
- Esempi di URL storici comparsi in GSC: `/prodotto/piante-da-interno/piante-da-appartamento/tradescantia-nanouk/`, `/prodotto/rose/rosa-jasmina-rampicante/`, `/prodotto/piante-da-esterno/alberi/ginkgo-biloba-mariken/`. Verificare risposte HTTP reali di host `www` e apex.
- Fonti di recupero: export Search Console (pagine, query, clic/impressioni), analytics Lovable, backlink, sitemap vecchie, e backup database WooCommerce già segnalato dal proprietario su Drive. Leggere solo quanto necessario; nessun import di clienti o dati personali per il lavoro SEO.
- Preparare matrice `old_url → current_url | restored_product | genuine_410/404`, con SKU/slug/prodotto realmente corrispondenti. Priorità agli URL con clic/impressioni/link in ingresso. Evitare redirect generici alla homepage, soft 404 e associazioni basate sul solo titolo.
- Verificare `robots.txt`, sitemap XML, `noindex`, canonical, host `www`/apex, linking interno e Product JSON-LD; per vecchi prodotti equivalenti usare 301/308 server-side diretti alla nuova scheda canonica, solo dopo QA HTTP. Per prodotti rimossi valutare alternative realmente equivalenti, altrimenti 404/410 appropriato.
- Dopo la pubblicazione autorizzata: inviare sitemap aggiornata a GSC, usare URL Inspection per pagine prioritarie, monitorare 404, clic, impressioni, copertura e posizioni per 4-8 settimane; i ranking non sono garantiti né immediati.
- **Stato: TODO PRIORITARIO / nessun redirect ancora autorizzato o pubblicato.** Mantenere Admin V2 Livello B, migration, scritture e sync Shopify OFF e separati; preservare tariffe A/B, checkout e Sendcloud.

## Integrazione sicura PR #47 — attestazione proprietario del 9 novembre 2026

Il proprietario attesta uno screenshot autenticato di `https://onlinegarden.it/admin/settings`, letto il **09/11/2026 alle 19:16:37 CET**: `writesEnabled=false`, `writeMode=canary`, `shopifySyncEnabled=false`, stato **READ-ONLY**. Fonte: dichiarazione esplicita del proprietario in chat; immagine non allegata a questo registro né ispezionata dall’agent. Nessuna email o credenziale registrata. Questa attestazione aggiornata sostituisce il blocco dovuto alla precedente impossibilità di rileggere Chrome; non dimostra una cronologia completa dei secret.

È autorizzata l’integrazione del solo codice tramite [PR #47](https://github.com/Rosin355/your-e-commerce-blueprint/pull/47), senza pubblicazione. **Stato MERGED e commit main effettivo fanno fede nel registro GitHub della PR**; prima del merge questa nota è preparatoria. Il nuovo commit documentale non modifica codice, configurazioni o migration. CI/GitGuardian devono essere verdi sull’HEAD effettivamente integrato.

Dopo l’integrazione, Livello B presente nel codice ma disabilitato; Livello A resta la versione pubblicata `admin-readonly-20261106-r1`. Frontend operativo solo con build esplicita e valore esatto `true`; default read-only, nessuna preferenza locale lo abilita. Migration `20261031184521` invariata e fuori dal percorso automatico; nessun nuovo SQL nel percorso migrations. Workflow GitHub limitato ai check pull_request, senza job deploy. La sincronizzazione del codice Lovable non equivale a pubblicazione, deploy Edge o applicazione SQL; nessuna di queste azioni è autorizzata o eseguita da questa integrazione.

L’ultima lettura attestata mantiene scritture e sync **OFF**. Recovery produttivo **non dimostrato**, identità/ruolo Marco **non verificati**, zero mapping categorie approvati; nessun canary autorizzato. L’attivazione operativa resta BLOCKED dal change operativo e dai suoi prerequisiti; il merge non li chiude. Payments, checkout, spedizioni A/B, Sendcloud, inventario, prodotti e SEO invariati.

## Gate finali Admin V2 — 9 novembre 2026

PR #47: codice compatibile con Livello A e candidabile al merge solo con CI/GitGuardian finali verdi; **merge non eseguito**, deploy operativo separatamente **BLOCKED**. Corretta soltanto la verifica del Product GID nel recovery e il rifiuto di una nuova create con GID già fissato; due test nuovi mirati, senza ripetere manualmente le suite precedenti. Nessuna altra PR.

Snapshot Lovable riconfermato: 9/11 05:25:16 UTC, ma **RECOVERY NON DIMOSTRATO**; restore in-place non eseguito. Identità e ruolo Marco NON VERIFICATI; letti esclusivamente metadati dello schema. Canary senza SKU/attore/operationId autorizzati, 22 decisioni categorie residue. Runtime 9/11 16:19:57 CET: false/canary/false. Nessuna migration, autorizzazione DDL, assegnazione ruolo, flag ON, sync o distribuzione; pagamenti/checkout/A+B/Sendcloud/inventario invariati. GSC/404/301 restano TODO successivi.

[Change definitivo, metodo autenticato Marco, recovery e STOP](ADMIN-V2-ACTIVATION-RUNBOOK.md). Unico riscontro del titolare: prova recovery pertinente già riuscita e conferma privata di account Marco/SKU/attore/operazioni; niente nuovi audit generali.

# Stato Admin V2 — aggiornamento 9 novembre 2026

**Livello A live in sola lettura; Livello B pronto nel codice di una PR dedicata, non attivato.** Base main `8854204`; nessuna modifica a main, dati, ruoli o flag produttivi. Nuovo collegamento endpoint/query operative, protezione server canary per SKU/attore/operazione con verifica DRAFT, accesso al form bozze e categorie senza mapping visibili. Build operativa opzionale, default ancora read-only.

[Runbook vigente e change unico](ADMIN-V2-ACTIVATION-RUNBOOK.md) · [Manifest](release/ADMIN-V2-ACTIVATION-MANIFEST.json). SQL originale invariato, quattro tabelle/RPC/history ancora assenti. Ultimo snapshot Lovable osservato 9/11 05:25:16 UTC; recovery effettivo non dimostrato. Diagnostica live 9/11 14:57:44 CET: false/canary/false. Account/ruolo Marco non verificati, zero privilegi assegnati. Categorie: 22 decisioni residue, nessun mapping approvato/applicato.

Attivazione live BLOCKED fino a recovery dimostrato e scheda change specifica approvata con identità/canary; nessun nuovo audit o ambiente richiesto. CI/GitGuardian e SHA conclusivi fanno riferimento all'HEAD della nuova PR, non ai check storici delle #42/#46. GSC, analisi 404 e redirect 301 restano TODO successivi; checkout, pagamenti, spedizioni A/B e Sendcloud invariati.

---

## Archivio precedente al completamento tecnico del 9 novembre

Le sezioni sottostanti conservano le evidenze storiche. Per stato, sequenza e autorizzazioni vigenti prevale la sezione del 9 novembre sopra. I riferimenti a staging aggiuntivo, export completo o applicazione della patch differita non sono istruzioni attuali.

## Chiusura definitiva della preparazione — 6 novembre 2026

**Ciclo tecnico/documentale CHIUSO. Livello A CONSEGNATO; Livello B BLOCKED.** La chiusura non equivale ad attivazione completa. Nessun nuovo audit, ambiente, strumento, servizio o test applicativo manuale; nessuna migration, export, modifica di dati/flag/permessi o pubblicazione eseguita in questa chiusura.

| Livello | Stato verificabile e consegna |
|---|---|
| A — consultazione | Già pubblicato: dashboard, catalogo, ricerca nome/SKU, tipo prodotto, filtro valori da verificare, paginazione, navigazione e dettaglio. Consultabile dagli account autorizzati; accesso personale Marco non ancora attestato. Filtri avanzati categoria/completezza/sincronizzazione/non classificati disabilitati, non consegnati come funzionanti. |
| B — operatività | SQL e codice differito preparati e testati nelle fasi precedenti; migration/nuove tabelle/RPC non attivate, editing e bozze/recovery/categorie/sync non operativi. Nessuna capability accesa. |

**Versione live attestata:** `admin-readonly-20261106-r1`, contenuto `1ad6182`, deployment `00a243b8-240f-48bf-8507-202d352fc4f4`; riferimento alla verifica live del 6 novembre ore 18:00:09 CET, con `writesEnabled=false / writeMode=canary / shopifySyncEnabled=false`. Non è un nuovo smoke: le evidenze già PASS sono riutilizzate, nessun codice live cambiato.

**Coerenza finale:** base PR #46 `3296a7669216ff1082ff74f5c52cec396af27acf`, ripresa da `f369ca5`; migration invariata con SHA-256 `ce63ea211dd7b5f08e222f7b462afc5719a276782a80bca52c1b69abd29cf328`. L'HEAD conclusivo/check/merge effettivi sono registrati nella descrizione della PR per evitare un riferimento circolare al commit documentale. È autorizzato soltanto il merge documentale dopo CI/GitGuardian PASS; nessun deploy Lovable incluso.

**Tre limiti operativi residui, senza nuovi filoni:** (1) recovery produttivo completo non dimostrato e specifica approvazione migration assente; (2) account/ruolo Marco non collegabili univocamente alle fonti accessibili, senza un identificativo confermato dal proprietario; non inferire dal nome o dal conteggio admin; (3) decisioni commerciali categorie e attivazione controllata delle capability/canary DRAFT non approvati. La tabella delle 22 decisioni è finalizzata, zero mapping applicati. WebKit resta non certificato secondo il limite già registrato, senza nuovi tentativi.

**Indicazione conclusiva al proprietario:** consegnare il Livello A come versione di consultazione, usando la guida Marco; il Livello B rimane separatamente bloccato, senza richieste di audit/test ripetitivi o consenso all'export completo. Shopify/Payments/checkout/A+B/Sendcloud/inventario invariati. SEO, GSC già collegata e redirect 301 rimangono TODO successivi, non eseguiti. Le sezioni sottostanti sono cronologia o procedure condizionate, non attività promesse dopo questa sessione.

## Recovery minimizzato — decisione vigente successiva a `40f5ba9`

**Export completo ritirato e non autorizzato.** Nessun account, hash password, token, secret o dato personale va esportato. La proposta precedente di download completo non è più il percorso da seguire. Nessuna nuova risorsa o modifica produttiva eseguita.

Il recupero gestito Lovable è disponibile ma sostituisce lo stesso DB; non è stato provato sul progetto. Il solo DDL della migration crea quattro tabelle/quattro RPC senza modificare righe preesistenti: prova e rollback limitati a quel delta sono preparabili con fixture sintetiche. Questo **non** equivale al recupero completo di dati/Auth/Storage e non chiude automaticamente il gate migration o scritture.

[Piano aggiornato: scope, snapshot, comando opzionale schema-only di otto tabelle, dipendenze, procedura PG17](release/ADMIN-V2-OPERATIONAL-ACTIVATION.md) · [Manifest](release/ADMIN-V2-ACTIVATION-MANIFEST.json). Export reale non eseguito e non autorizzato; nessuna prova applicativa ripetuta. L'eventuale archivio deve avere copie persistenti protette, non la sola `/private/tmp`. Il codice/migration originali, main, frontend live, flag e permessi restano invariati.

## Preparazione attivazione operativa — 6 novembre 2026, non eseguita

Main e versione live restano stabili: frontend `1ad6182` / `admin-readonly-20261106-r1`, scritture e sync OFF secondo l'ultima diagnostica live verificata. Questa nuova PR prepara soltanto l'attivazione; non pubblica codice o dati.

Migration unica già testata `20261031184521`, hash `ce63ea21…d29cf328`, invariata e ancora fuori dal percorso automatico. Verifica SELECT finale: prerequisiti presenti, migration/nuove RPC/tabelle assenti, 22 categorie e 0 mapping, una sola assegnazione admin aggregata; identità Marco non verificata.

**Backup NON VERIFICATO:** disponibili punti giornalieri (ultimo 6/11 05:25:08 UTC), ma nessun export/restore dimostrato. La revisione automatica ha bloccato l'avvio dell'export completo perché richiede consenso esplicito per dati account/hash password. Serve prima il consenso all'export e alla prova locale protetta; non è ancora il momento di approvare l'applicazione della migration. Database server 17.6, pg_restore locale 16.15: non dichiarare compatibilità o restore PASS.

[Piano unico con target, checksum, recupero, transazione, permessi, capability e rollback](release/ADMIN-V2-OPERATIONAL-ACTIVATION.md) · [Manifest](release/ADMIN-V2-ACTIVATION-MANIFEST.json). Nessun nuovo progetto/staging/abbonamento; nessun SQL di modifica, flag, ruolo o dato Shopify modificato. Test già PASS riutilizzati, nessuna suite manuale ripetuta. Il canary esistente limita ruoli/campi, non impone uno SKU singolo: questa limitazione è esplicita nel piano.

## Rilascio effettivo verificato — 6 novembre 2026, Admin in sola lettura

**PUBBLICATO, solo consultazione.** PR #42 integrata con merge `1ad61826c01ade2821f6c1577a3bd1555d0ab899`, HEAD revisionato `c35c53ba004bd425c371c369621938bd2f607ffe`; [CI Storefront SUCCESS](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/42256971612) e GitGuardian SUCCESS prima del merge ordinario. Nessuna modifica alla PR #45 o ai servizi shipping.

**Deployment Lovable** `00a243b8-240f-48bf-8507-202d352fc4f4`, contenuto `1ad6182`. Lovable conferma “Il tuo sito web è stato aggiornato”; il dominio `onlinegarden.it/admin/settings` serve il marker DOM **`admin-readonly-20261106-r1`**. Commit editor verificato prima e dopo la pubblicazione: `1ad6182`. Il successivo commit di sola documentazione non va confuso con un nuovo deploy. [Registro sanificato](admin-v2-evidence/2026-11-06-readonly/deployment.json).

**Controllo minimo live:** dashboard caricata (2706 righe interne), catalogo (25 risultati), navigazione, scheda OG_113165 aperta con Modifica disabilitato, categorie isolate con spiegazione; nessuna regressione evidente nel perimetro controllato. Diagnostica autenticata **6 novembre 18:00:09 CET**: `writesEnabled=false`, `writeMode=canary`, `shopifySyncEnabled=false`, valori reali senza override frontend. Nessuna scrittura di prova. Non è una nuova certificazione completa Safari/QA o un'accettazione di Marco.

**Disponibile:** consultazione dashboard, ricerca/paginazione e dettaglio tramite backend esistente. **Non operativo:** editing/salvataggio, sync, AI, nuove bozze/recovery, assegnazione categorie e filtri avanzati che richiedono il nuovo backend. Migration fuori dal percorso automatico, endpoint attivo preservato, nessuna migration o attivazione server eseguita. Il codice differito e le relative prove non sono backend distribuito. Account/ruolo Marco non verificati da questa sessione di altro Admin, nessun permesso aggiunto.

**Rollback:** nessun rollback eseguito. Conservare deployment ID e commit di contenuto; per eventuale ripristino frontend usare snapshot precedente verificato o revert mirato/pubblicazione. Base main precedente nota `8ad26ba` non attestata come precedente SHA servito: non dedurlo. Nessun DROP/down-migration, reset o force-push. Scritture e sync devono restare OFF anche dopo un ripristino.

**Limite per l'Admin modificabile:** attivazione operativa separatamente autorizzata (backup/rollback verificato, migration, ACL/RLS, backend compatibile, categorie/identità approvate, ruolo Marco e canary DRAFT concordato), con rimozione revisionata del vincolo frontend. Procedura futura conservata; nessun nuovo progetto, staging aggiuntivo o ciclo di test richiesto adesso. Le sezioni sottostanti sono cronologia/preparazione e non annullano lo stato pubblicato di sola consultazione.

## Decisione operativa vigente — rilascio Admin in sola lettura, 6 novembre 2026

Il proprietario autorizza merge della PR #42 e pubblicazione del **solo frontend compatibile**, senza staging aggiuntivi, migrazioni, prodotti nuovi o scritture. Questa decisione sostituisce i precedenti blocchi di rilascio riferiti all'Admin completamente modificabile; le funzioni operative future restano disabilitate. Non richiedere nuovi progetti o staging per consegnare questa versione.

| Funzione | Perimetro di questa versione |
|---|---|
| Dashboard, ricerca nome/SKU, tipo, paginazione | Disponibili tramite azioni già supportate dal backend attuale; limiti di ricerca/volumi del servizio attuale conservati, non dichiarati risolti dal solo frontend. |
| Scheda prodotto, valori e storico editoriale esistente | Consultazione, senza editor/sync/AI operativi. Gli stati di sincronizzazione non certificano la pubblicazione Shopify. |
| Categorie, nuove bozze e storico nuove operazioni | Isolati: nessuna chiamata a catalog_categories/get_product_operations o RPC nuove; pagina esplicativa sulle route dirette. |
| Filtri categoria/completezza/sincronizzazione/non classificati | Disabilitati con motivazione: il backend attuale non li supporta. Nessun filtro locale sui soli 25 risultati presentato come globale. |
| Legacy tecnico | Collegamenti nascosti e route legacy reindirizzate alle impostazioni protette nel frontend; autorizzazioni backend legacy non cambiate. |
| Permessi | Login e ruolo server esistenti; nessun nuovo ruolo a Marco. Identità personale Marco non certificata da una sessione di altro amministratore. |

**Confine fail-closed:** `ADMIN_READ_ONLY_RELEASE=true` è un vincolo nel codice, non una preferenza locale. Il canale Admin ammette soltanto le letture note e blocca le altre azioni prima del trasporto; canale AI bloccato, nessuna generazione. Capability dei campi disabilitate. Diagnostica continua a mostrare i flag reali del server senza forzarli a false. Lettura pre-release autenticata: `writesEnabled=false / writeMode=canary / shopifySyncEnabled=false`, ore 17:48:30 CET. Nessun secret o flag modificato.

**Separazione del backend:** entrypoint product-admin-api identico a main precedente; query attive con sole annotazioni TypeScript, nessuna nuova lettura di tabelle. Query future conservate in `admin-v2-queries-deferred.ts`, non importate dal percorso attivo; endpoint futuro nella patch `docs/release/ADMIN-V2-DEFERRED-ENDPOINT.patch`. Migration spostata in `docs/release/pending/20261031184521_admin_operational_drafts.sql`, fuori dal percorso di migration automatiche. I test offline conservano i controlli sul materiale differito. Nessun SQL applicato, nessun deploy Edge esplicitamente eseguito.

CI/GitGuardian e SHA effettivi sono registrati nella PR #42. Lo stato del deployment sarà attestato solo dalla risposta Lovable e dalla verifica della versione servita; merge e commit editor non equivalgono a pubblicazione. [Registro](https://github.com/Rosin355/your-e-commerce-blueprint/pull/42) · [Preflight](admin-v2-evidence/2026-11-06-readonly/preflight.json).

## 6 novembre 2026 — chiusura residui Admin V2, nessuna attivazione

- **Backend PARTIAL:** nessuna nuova incompatibilità nei metadata/grant mirati rispetto alla baseline; database operativo 25 tabelle, nuove RPC/migration ancora da attivare secondo gate. Non è uno staging. Un solo ruolo admin assegnato nell'aggregato letto: ruolo personale Marco **NON VERIFICATO**.
- **Staging NON DISPONIBILE negli accessi identificati/autorizzati.** Preview/bozze non isolano il database; fonte ufficiale e identità nel runbook. Non creato alcun progetto. Procedura locale temporanea documentata, SQL e prove PASS precedenti conservati senza ripetizioni.
- **UI/UX PARTIAL:** spiegazioni per invio/recupero disabilitati e linguaggio cliente; quattro nuovi casi Chromium PASS a 320/1440 px, typecheck/lint/build PASS. Un solo tentativo WebKit, ancora crash 139 prima della prova; Safari e accettazione Marco/designer aperti.
- Matrice categorie trasformata in tabella decisionale per Marco: 13 tecniche univoche, 3 plausibili, 2 ambigue e 4 assenti; zero mapping applicati. Le 194 famiglie non sono automaticamente prodotti Shopify mancanti.
- Percorso unico preparato: codice, backup provato, migration controllata, ACL/RLS, backend, frontend, capability limitate, canary DRAFT, account Marco, rollback. Pubblicazione **BLOCKED** finché non superati i gate e autorizzata la produzione. CI/GitGuardian e SHA finali nella PR #42, mantenuta Draft.
- PR #45, Shopify live, A/B, Sendcloud, checkout e pagamenti invariati; niente merge, deploy, migration o flag produttivi. GSC già collegata tramite Windsor.ai; 404/URL WooCommerce/mapping/301/monitoraggio restano TODO successivi, non eseguiti.

[Runbook](ADMIN-V2-ACTIVATION-RUNBOOK.md) · [Guida cliente](ADMIN-V2-CLIENT-GUIDE.md) · [QA](ADMIN-V2-QA-REPORT.md).

## 6 novembre 2026 — Admin V2 completamento mirato, rilascio BLOCKED

**Aggiornamento 6 novembre 2026 — PR #42; questa sezione prevale sugli stati storici sottostanti.**

- Runtime autenticato live **PASS**: scritture OFF, modo canary, sync Shopify OFF; dashboard/ricerca SKU/dettaglio letti senza write.
- Correzioni PR #42: filtri sul catalogo prima della paginazione, nessun troncamento silenzioso, stato sync non confuso con pubblicazione, focus visibile e responsive. Typecheck/lint/build, 370 Node e 103 Deno PASS; SQL locale/rollback PASS; Chromium simulato 11 scenari PASS.
- **UI/UX PARTIAL:** WebKit crash tecnico, Safari/device e accettazione Marco/designer non conclusi. **Sicurezza operativa BLOCKED:** ruoli reali Marco e RLS gestita post-migration non collaudati, legacy separati.
- SELECT backend Lovable conferma migration non applicata, 22 categorie e zero mapping/assegnazioni. **Staging NON ESEGUITA**. Nessun canary commerciale o write live.
- PR #42 Draft; risoluzione conflitti con main sul branch, nessun merge in main/deploy. SHA, CI e GitGuardian dell'HEAD finale nella PR. PR #45, tariffe A/B, Sendcloud e checkout indipendenti e invariati.
- **Progresso indicativo per gate, non misura del codice:** consultazione 75% (3/4: lettura live, filtri locali, UI; manca accettazione Marco); modifica/bozze 60% (3/5: server, SQL locale, UI; mancano staging e canary); categorie 50% (2/4: codice e QA locale; mancano mapping approvati e canary); UI 67% (4/6: responsive, tastiera/focus, conferme, stati; mancano Safari e accettazione); rilascio 25% (2/8: codice/CI e runtime; restanti gate nel runbook). Non è pronto all'uso completo del cliente.
- Prossima azione unica: ambiente staging Supabase isolato autorizzato e accessibile, prima di ogni decisione produttiva. [Guida Marco](ADMIN-V2-CLIENT-GUIDE.md), [runbook](ADMIN-V2-ACTIVATION-RUNBOOK.md), [QA](ADMIN-V2-QA-REPORT.md).

**TODO SEO post-rilascio, non eseguito:** Google Search Console **già collegata tramite Windsor.ai**; analisi 404, recupero URL WordPress/WooCommerce, mapping vecchio URL → pagina nuova, redirect permanenti HTTP 301 e monitoraggio indicizzazione. Le vecchie note “collegare GSC” sono superate. Nessun redirect o credenziale Google modificati.

## 5 novembre 2026 — Priorità: completare Admin V2 e UI/UX prima di SEO/redirect

**Decisione del proprietario:** concentrare il lavoro corrente sulla consegna di un Admin V2 utilizzabile dal cliente Marco e sulla chiusura dei controlli UI/UX dello storefront. **Google Search Console, inventario URL legacy WooCommerce, mappatura redirect HTTP 301 e monitoraggio 404 sono rinviati a TODO POST-ADMIN/UIUX.** Non avviare ora configurazioni Search Console, redirect o deploy SEO; l'attività futura dovrà identificare l'hosting che termina la richiesta HTTP, creare mapping URL vecchio→nuovo canonico e verificare HTTP 301 reali, senza redirect indiscriminati alla homepage. Valutare Search Console per priorità errori 404 e indicizzazione.

**Stato verificato da GitHub:** storefront pubblico già pubblicato, con homepage, catalogo, PDP, header, footer, Privacy, Contatti e carrello verificati nei rilasci #43/#44; Shopify checkout e spedizioni A/B LIVE risultano collaudati separatamente nella PR #45 (Draft). **Non dichiarare tutta la UI/UX completa:** mancano un'accettazione finale del cliente su desktop/mobile/Safari e revisione mirata di edge case, accessibilità e messaggi carrello/checkout. Nessun nuovo redesign autorizzato; conservare il design Header Only approvato.

**Admin V2:** PR #42 Draft, non integrata o pubblicata. Funzioni categorie e nuove bozze preparate e testate localmente; migrazione Supabase della PR #42 non applicata; 22 categorie interne non riconciliate con le collezioni Shopify, 194 famiglie interne senza GID nel mapping storico. Il secret Lovable `PRODUCT_ADMIN_WRITES_ENABLED` è stato salvato come `false` il 2 novembre, ma manca la lettura runtime autenticata dopo il cambio di `writesEnabled`, `writeMode`, `shopifySyncEnabled` su `https://onlinegarden.it/admin/settings` (e Preview se utile). **Nessun merge/deploy, attivazione di scritture, migrazione o sync Shopify implicito.** Passi successivi: attestazione runtime con un admin autorizzato; review e CI correnti PR #42; pianificare staging/migration e riconciliazione; canary DRAFT e QA reale con Marco su desktop/mobile/Safari prima della consegna. Le limitazioni di UI rispetto alle capacità backend vanno esplicitate al cliente.

**Prossima azione minima:** far leggere la diagnostica Admin V2 a un account admin già autorizzato su `onlinegarden.it/admin/settings`, riportando solo i tre stati, senza password né DevTools. Se non verificabile, non abilitare scritture e registrare BLOCKED. Nessuna modifica alla produzione in questo aggiornamento documentale.

## 2 novembre 2026 — master Admin V2 impostato a false; runtime non attestato

Con autorizzazione esplicita del proprietario, nel progetto Lovable Online Garden è stato sostituito soltanto `PRODUCT_ADMIN_WRITES_ENABLED` con `false`. Lovable ha confermato il salvataggio e la riga del secret mostra la data 2 novembre 2026; il valore è write-only e non è stato letto indietro. Nessun altro flag, secret, codice, Edge o migration è stato cambiato; nessun dato Shopify o Supabase è stato mutato. La homepage di `onlinegarden.it` resta navigabile e serve il frontend `e26d6f4`. Le sessioni browser disponibili in Preview e produzione mostrano il login Admin, quindi manca la risposta autenticata post-cambio di `get_admin_context`. **Stato runtime post-cambio: NON VERIFICATO; PR #42: BLOCKED.** La precedente misura Preview `true/canary/false` era antecedente alla sostituzione. [Dettagli e gate](ADMIN-V2-ACTIVATION-RUNBOOK.md). La sezione seguente conserva il preflight prima del cambio.

## 2 novembre 2026 — master Admin V2 ON in Preview; cambio OFF preparato

Lettura autenticata comunicata dal proprietario alle 18:58 Europe/Rome su Lovable Preview del progetto `95cad199-55fd-4870-9d5c-a2653edf88f5`: `writesEnabled=true`, `writeMode=canary`, `shopifySyncEnabled=false`, stato UI **SCRITTURE ABILITATE**. La PR #44 è pubblicata; PR #42 resta Draft e non integrata. Configurazione del client e secret Lovable sono di progetto e indicano backend condiviso con `onlinegarden.it`; nessuna lettura Admin autenticata sul dominio produzione è ancora disponibile. Il master `PRODUCT_ADMIN_WRITES_ENABLED` è presente e può essere sostituito esplicitamente con `false` nel Project secrets; il modulo è stato chiuso senza salvare. La modifica richiede autorizzazione specifica perché interessa Preview e produzione e bloccherebbe le scritture Admin V2 prodotto/AI. La sync Shopify a campo singolo e gli strumenti legacy hanno gate separati. **Gate produzione e PR #42: BLOCKED.** Nessun flag, dato, codice o deploy modificato. [Impatto e procedura](ADMIN-V2-ACTIVATION-RUNBOOK.md). La sezione seguente descrive lo stato precedente a questa lettura.

## 2 novembre 2026 — PR #42, diagnostica sicura dei flag Admin V2

La sezione `/admin/settings` mostra a `admin` e `tech_admin` autorizzati i soli tre campi già restituiti da `get_admin_context`: `writesEnabled`, `writeMode`, `shopifySyncEnabled`. Lo stato **READ-ONLY** richiede una risposta completa con entrambi gli interruttori di scrittura a `false`; se uno è `true`, **SCRITTURE ABILITATE**. In caso di errore, lettura in corso o dato mancante: **NON VERIFICATO**, senza interpretare un secret assente/sconosciuto come OFF. Il pulsante aggiorna soltanto la lettura. Nessun endpoint, mutation, secret o controllo di modifica è stato aggiunto. La cache del contesto è distinta per utente; la nuova diagnostica esegue una lettura fresca e non presenta un vecchio `false` dopo un refresh fallito.

QA locale PASS: typecheck, lint mirato, build, 365 test Node e 103 Deno; nove scenari browser con API simulate e rete esterna bloccata, inclusi esclusione `editor`/`publisher`, `tech_admin` mobile, risposta incompleta, errore iniziale e refresh fallito. Nessun test ha letto flag o credenziali live. **Il gate runtime produzione resta BLOCCATO:** il pannello nel branch non è evidenza dell'ambiente pubblicato; serve lettura autenticata nell'ambiente corretto dopo rilascio autorizzato, con valori registrati senza credenziali. CI/GitGuardian sull'HEAD finale della PR #42 vanno verificati separatamente. La PR resta Draft; nessun merge, migration, deploy o modifica live. [Procedura](ADMIN-V2-ACTIVATION-RUNBOOK.md).

## 1 novembre 2026 — PR #42 riallineata al footer pubblicato; gate runtime aperto

`main@04ae6d4` include la PR #43 e il report del footer già online. Il branch Admin V2 ha integrato `main` con merge locale conservativo `a00a800`: Contatti, Privacy Policy, footer, header e workflow CI sono preservati; nessun file Admin è stato sovrascritto e nessun redesign della #40 è stato importato. Il diff finale della PR richiede i check del nuovo HEAD dopo la pubblicazione del branch.

QA locale dell'albero integrato: typecheck, lint mirato, build, **361 Node** e **103 Deno** PASS; entrypoint `product-admin-api` compilato con Deno e import npm consentiti. Browser locale a 1440/390 px: homepage, catalogo con dati Storefront read-only, PDP reale, Contatti e footer navigabili senza overflow; Privacy Policy conduce alla policy Shopify verificata; `/admin` non autenticato mostra il login. QA Admin con API simulate PASS a sei larghezze 320–1440 px, zero page error e 23 richieste esterne bloccate ([JSON](admin-v2-evidence/2026-11-01-post-footer/browser-qa.json)). Checkout verificato dai test di contratto simulati, senza ordine. La CTA di recupero nella nuova pagina prodotto, rimasta visibile dopo errore anche con scritture OFF, ora richiede la capability Admin; test di regressione aggiunto. Browser Admin con account reale, Marco e Safari/iOS non provati in questo passaggio.

**Gate runtime BLOCCATO:** l'inventario Lovable precedente mostra `PRODUCT_ADMIN_WRITES_ENABLED` e `PRODUCT_ADMIN_WRITE_MODE` presenti ma con valori write-only; nessuna sessione Admin propria autorizzata è disponibile per attestare `writesEnabled`, `writeMode` e `shopifySyncEnabled`. Le cinque variabili operative assenti hanno default fail-closed nel codice, ma la loro assenza non attesta lo stato dei due secret presenti. L'utente conferma che i tre campi runtime sono NON VERIFICATI. PR Draft; nessun merge/deploy/migration/flag o scrittura live. [Procedura di attestazione](ADMIN-V2-ACTIVATION-RUNBOOK.md).

## 1 novembre 2026 — review finale PR #42 e piano di riconciliazione

HEAD iniziale `7b92a5e`, remoto allineato dopo fetch; CI e GitGuardian SUCCESS, PR Draft senza review formali. La review ha corretto R42-6 nel commit `c9329ca`: il recupero di una bozza incerta poteva scrivere il mapping Supabase con master write OFF. Ora backend e CTA richiedono `PRODUCT_ADMIN_WRITES_ENABLED=true`; nessuna seconda mutation Shopify viene introdotta. QA locale dopo fix: 360 Node, 103 Deno, typecheck, lint mirato, Deno check e build PASS; warning build noti. Sul commit `c9329ca`, [CI applicativa SUCCESS](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/41321729729) e GitGuardian PASS; il successivo HEAD documentale ha check propri.

Audit read-only: 22 categorie Supabase, 55 collezioni Shopify (tutte le 23 canoniche presenti), zero mapping approvato. [Matrice candidati](ADMIN-V2-CATEGORY-RECONCILIATION-PLAN.md): 13 handle identici, 3 plausibili, 2 ambigui, 4 senza match; nessuna assegnazione automatica. Le 194 famiglie senza Product GID legacy sono 112 simple e 82 variable WooCommerce; non equivalgono automaticamente agli 82 storici NEEDS_REVIEW. [Runbook a sette gate](ADMIN-V2-ACTIVATION-RUNBOOK.md) per merge con scritture OFF, staging migration, approvazione/applicazione mapping, canary DRAFT, QA Marco/Safari e decisione capability. Nessuna migration, deploy, mutation Shopify o modifica a dati/flag live.

## 1 novembre 2026 — gate Supabase live PR #42

Il database Supabase collegato al progetto Lovable Online Garden è stato interrogato **solo in lettura**. Reference configurato `iekwvvihjwghosqdxrdi`, coerente fra repository, URL frontend, Edge Functions e progetto Lovable (`b5cbe57`); Management API diretto ancora non autorizzato. Struttura reale di sette tabelle, vincoli, trigger, RLS, grant, registro campi e mapping legacy esaminati. Migration `20261031184521_admin_operational_drafts.sql` **compatibile strutturalmente**, non applicata: i quattro nuovi journal e le RPC sono assenti live come previsto. `products.sku_norm` è generato e UNIQUE. Review mirata delle correzioni `829eeb0..d9f0d39` senza nuovo blocco; [CI su `d9f0d39` SUCCESS](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/41236633321). Il commit che aggiunge questo report deve avere una run propria prima del verdetto finale.

Il catalogo letto ha 1.518 famiglie interne, di cui 1.324 con Product GID nel mapping legacy e 194 senza. Le 22 categorie interne attive non hanno ancora mapping Shopify né assegnazioni approvate: il flusso categorie è **non attivabile** finché tassonomia e collezioni non sono riconciliate con autorizzazione. Nessuna migration/deploy, modifica dati, flag o mutation Shopify. Il codice resta separato dal gate di staging/produzione. [Report completo](ADMIN-V2-LIVE-SUPABASE-COMPATIBILITY.md) · [QA PR #42](ADMIN-V2-QA-REPORT.md).

## 31 ottobre 2026 — review indipendente sicurezza e integrità PR #42

Draft PR #42 verificata sulla base `main@b5cbe57`, HEAD iniziale `829eeb0`. Il diff tocca Admin V2, API Admin, migration, test, CI e documentazione; storefront/checkout non sono stati modificati. La review ha individuato cinque difetti nelle autorizzazioni operative e nella coerenza delle categorie/SKU; corretti sul branch della PR con regressioni Node, Deno e PostgreSQL locale. In particolare l’approvazione è ora legata a una sola bozza o all’hash esatto di una proposta categorie, scade entro 24 ore e il flag generale OFF prevale sulle nuove scritture. Drift Shopify/Supabase blocca le mutation; rimozioni Shopify asincrone richiedono job completato e rilettura prima della finalizzazione interna.

QA locale dopo le correzioni: typecheck frontend+Edge, lint mirato, build PASS; 360 Node e 102 Deno PASS; PostgreSQL 16 locale PASS. Warning bundle Vite già noto. Il Supabase effettivo non è accessibile con la connessione corrente: compatibilità con schema/registro reali e migrazione live non sono attestati. Nessuna scrittura Shopify/Supabase o attivazione flag. La CI e GitGuardian precedenti riguardano `829eeb0`; nuovo HEAD da verificare separatamente. **CHANGES REQUIRED fino alla verifica remota delle correzioni e review del nuovo diff; staging e produzione restano bloccati da gate autonomi.** [Finding, scenari e prove](ADMIN-V2-QA-REPORT.md) · [Contratto di approvazione aggiornato](ADMIN-V2-NEW-PRODUCT-PLAN.md).

Aggiornamento GitHub: il commit di review `d6a89bb` ha [CI applicativa SUCCESS](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/41236000206) e GitGuardian SUCCESS. Il nuovo commit documentale che registra questa prova richiede un check separato. La PR è ancora Draft, priva di review approvata; il gate schema reale e il canary restano aperti.

Smoke browser finale con sole API simulate: sei viewport 320–1440 px, percorsi Admin V2 e stati vuoto/errore PASS, senza page error; [evidenza](admin-v2-evidence/2026-10-31/browser-qa-review.json). Nessuna connessione a servizi live.

---

## 2 novembre 2026 — secret master Admin aggiornato, gate runtime ancora aperto

Il proprietario ha autorizzato la sostituzione del solo `PRODUCT_ADMIN_WRITES_ENABLED` con `false` nei Project secrets Lovable di Online Garden. Lovable ha confermato il salvataggio e la riga del secret mostra la data 2 novembre; il valore non è rileggibile dal pannello. La precedente lettura Admin autenticata in **Preview** alle 18:58 Europe/Rome era `writesEnabled=true`, `writeMode=canary`, `shopifySyncEnabled=false` e precede il cambio. Dopo il cambio, le sessioni disponibili sia in Preview sia su `onlinegarden.it/admin/settings` mostrano il login: nessuna risposta autenticata `get_admin_context` post-cambio è stata acquisita. **Runtime Preview/produzione NON VERIFICATO; PR #42 BLOCKED.** Nessun altro flag, deploy o dato Shopify/Supabase modificato; homepage pubblica ancora disponibile sul frontend `e26d6f4`. [Runbook aggiornato nel branch Draft #42](https://github.com/Rosin355/your-e-commerce-blueprint/blob/c05f58775e3fa9fb2299311cfc4dd520e8a26027/docs/ADMIN-V2-ACTIVATION-RUNBOOK.md). La sezione seguente registra il precedente rilascio UI della PR #44.

## 2 novembre 2026 — PR #44 pubblicata, gate runtime Admin V2 ancora bloccato

PR #44 `6804447d18c16255e2714c5e5677e5dbed54b23f` integrata con merge normale `e26d6f4d453ab3d959b9f9f670f9d707fda57202` dopo CI e GitGuardian SUCCESS e mergeability clean. Deploy Lovable del solo frontend `251548b2-46c2-4842-85a7-16f9c1cdfa6f`; [onlinegarden.it](https://onlinegarden.it/) serve il merge SHA verificato nel DOM. Smoke live PASS per homepage, catalogo, PDP, footer, carrello vuoto e login anonimo `/admin/settings`; nessun checkout, ordine o mutation. Nessun deploy Edge, migration, secret o flag modificati. La sessione disponibile non è Admin autenticata: `writesEnabled`, `writeMode`, `shopifySyncEnabled` **NON VERIFICATI** e PR #42 **BLOCKED**. [Evidenze e rollback](ADMIN-RUNTIME-DIAGNOSTICS-ONLY.md). La sezione seguente conserva il preflight anteriore al rilascio.

## 2 novembre 2026 — diagnostica Admin V2 isolata dalla PR #42

Branch da `main@04ae6d4`: sola vista read-only in `/admin/settings`, con test di ruoli/stati e nessuna modifica backend, migration, Shopify, checkout o flag. Il registro Lovable attesta la distribuzione di `product-admin-api` da `main@4f5bdef` il 10 ottobre; il file della funzione è identico a quello di `main@04ae6d4` e restituisce i tre campi richiesti tramite `get_admin_context`. Il connettore Supabase non autorizza il progetto Online Garden: il bundle Edge in esecuzione e i valori runtime **non sono stati letti direttamente**. La nuova UI fallisce in **NON VERIFICATO** se il contratto non corrisponde. La PR #42 resta invariata e il suo gate runtime resta **BLOCCATO** finché un Admin autorizzato non legge la vista sull'ambiente corretto dopo un'eventuale pubblicazione separatamente autorizzata. [Ambito, evidenze, piano e rollback](ADMIN-RUNTIME-DIAGNOSTICS-ONLY.md).

QA locale: `npm ci --offline`, typecheck, lint mirato, build, **343 Node + 92 Deno PASS**; dieci scenari browser con API simulate e rete esterna bloccata PASS a 1440/390 px. Sul commit implementativo `ef87ee8`, [CI applicativa](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/41460497600) e [GitGuardian](https://github.com/Rosin355/your-e-commerce-blueprint/runs/125328292812) SUCCESS. Draft [PR #44](https://github.com/Rosin355/your-e-commerce-blueprint/pull/44) senza conflitti; il preflight pubblico ha rilevato il frontend `04ae6d4`, login Admin anonimo, homepage/catalogo/PDP/footer e carrello vuoto navigabili. Nessuna lettura autenticata dei flag; review, autorizzazione di merge e pubblicazione restano aperte. Ogni nuovo HEAD richiede check propri.

## 30 ottobre 2026 — CI minima reale, preservando la base #39

Introdotto workflow pull_request verso main e codex/storefront-main-integration con runtime e Action fissati, npm ci senza lifecycle script, typecheck, lint pertinente, build e test Node/Deno con lock frozen. Solo contents:read, nessun segreto applicativo o permesso di scrittura, nessun sync/import/backup/deploy; test Node con blocco rete e Deno senza permessi runtime rete/run/write. Codice dello storefront e test esistenti invariati.

Scelta esplicita dell’utente: aggiornare soltanto la #41 e validare nel suo job technical-base anche l’HEAD esatto #39 aa7e6ae, senza muovere la base. I check sono collegati alla #41; non si dichiarano check diretti nuovi sulla #39. QA locale: #41 339 Node + 92 Deno, #39 336 Node + 92 Deno; typecheck/lint/build positivi. [Run GitHub 41072668699](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/41072668699) SUCCESS su 6957184: entrambi gli SHA verificati con gli stessi conteggi, typecheck/lint/build e lock positivi; GitGuardian SUCCESS. Nessuna modifica alle protezioni branch. La #39 non ha un nuovo check applicativo direttamente collegato; il suo codice è validato dal job technical-base della #41. Il successivo commit delle evidenze genera una nuova run da controllare sull’HEAD finale. Review adeguate e staging/commerciale restano gate aperti: nessun READY FOR MERGE.

[Implementazione CI e bootstrap](CI-INTEGRATION.md) · [Release readiness corrente](release/FINAL-RELEASE-READINESS.md). I paragrafi successivi conservano lo stato precedente; i loro riferimenti a CI assente descrivono la situazione prima di questo intervento.

---

## 30 ottobre 2026 — integrazione finale Header Only, nuova Draft PR separata

La decisione cliente sostituisce UX 2.0 completa: homepage, catalogo e PDP con grafica precedente, soltanto navbar recente. Branch `codex/customer-experience-header-final` creato direttamente da #39 `aa7e6ae`, selezionando dieci file applicativi e il test monetario da `99fb008`; src identico al risultato approvato, nessuna ancestry/serie di commit importata dalla #40. HomepageV3 e HomeHero identici alla base.

QA locale positiva: typecheck/lint/build, 339 Node + 92 Deno, checkout di contratto simulato con fetch stub e browser desktop/mobile a sei larghezze. Mega-menu, ricerca, account non autenticato e carrello vuoto verificati; nessun checkout o ordine reale. 14 screenshot essenziali, senza duplicare l’archivio UX 2.0. GitGuardian #39/#40 risultava positivo alla verifica iniziale, ma restano mancanti CI applicativa e review adeguate: **BLOCKED al merge**. Staging/produzione e validazione commerciale separati.

Pubblicato soltanto il nuovo branch senza force push e aperta la **[Draft PR #41](https://github.com/Rosin355/your-e-commerce-blueprint/pull/41)** verso `codex/storefront-main-integration`, collegata a #39 e #40. GitGuardian #41 SUCCESS sul primo HEAD pubblicato `f4164ed`, mergeability clean e diff conforme al manifest; zero workflow applicativi e review: **BLOCKED al merge**. I check finali vanno confermati sul relativo HEAD. PR esistenti (inclusa #40 aperta) e worktree preservati. Nessun merge, deploy o cambiamento live. [Report corrente e gate](HEADER-ONLY-FINAL-INTEGRATION.md) · [Confronti essenziali](header-only-integration-evidence/2026-10-30/comparison.html). Le sezioni sotto sono storico della base.

---

## Safe storefront integration — 28 ottobre 2026

**READY FOR PR locale, non rilascio.** Nuovo worktree/branch `codex/storefront-main-integration` da `origin/main` esatto `0d1bf639d7fb0c8cd5c47b2dc222ea86c5b1bab3`; port selettivo dei tre commit storefront, senza vecchio Admin/backend. Contratti main per discovery/home/correlati/date e filtro prodotti test conservati. Catalogo senza cap 1.000, varianti complete, errori/checkout protetti, payload adattato, a11y e SEO/JSON-LD DOM.

QA: typecheck/build/lint mirato, **336 test Node + 92 Deno**, 15 scenari UX, 6 scala/SEO production, 4 safe production e 3 integrazione production; checker Edge main PASS. Lo script npm principale include file Deno incompatibili con Node già nella baseline: runner separato fornito, tutti i test eseguiti nel runtime corretto. Fixture 10k complete, JSON per prodotto circa −60,2% rispetto a main, senza equivalenza della latenza sul main troncato a 1k. Nessuna prova live o di indicizzazione.

Admin/auth/RLS/Supabase/Edge/sync/package e lockfile invariati; mutation cartCreate identica. Tutti i 39 file dirty/untracked originali e i 18 protetti verificati via SHA-256. Nessun push/merge/PR/deploy. [Report, matrice e gate](STOREFRONT-MAIN-INTEGRATION.md). La cronologia main seguente è preservata.

---

# Online Garden — stato consolidato del progetto

## 1 novembre 2026 — stato corrente del rilascio footer PR #43

**Footer pubblicato e verificato su https://onlinegarden.it.** PR [#43](https://github.com/Rosin355/your-e-commerce-blueprint/pull/43) unita senza bypass. HEAD sorgente `e617c05ad9afcaf2c22ad5faac0da06e8bd9ad1d`; merge e commit effettivamente servito in produzione `8d2a160917895735658e34a37d6b337733a32649`. Deploy Lovable esplicito `0ae71161-a4cc-407e-ae36-b2202f381981`, confermato dal DOM del footer e dal `data-commit-sha` dell'HTML pubblico, non dal solo merge.

Footer senza placeholder/social/newsletter inattivi; cinque destinazioni catalogo reali, `/contatti` con `mailto:info@onlinegarden.it`, privacy collegata al documento Shopify ufficiale italiano. Le quattro policy assenti non sono pubblicate: fallback 404 UI/noindex client-side, HTTP 200 SPA ancora da migliorare. Nessun dato societario storico riutilizzato.

Preflight: main senza review/protezioni obbligatorie, CI e GitGuardian SUCCESS sull'HEAD sorgente, review tecnica COMMENT registrata; main → Lovable → dominio primario confermati. Nessuna parte delle PR #40/#42 integrata. Typecheck/lint mirato/build ripetuti PASS; precedente CI 339 Node + 92 Deno e QA offline preservata, codice applicativo del merge identico all'HEAD validato. Post-deploy: **16 controlli browser PASS**, categorie/Contatti/PDP desktop-mobile, tastiera/focus e carrello vuoto; 16 URL HTTP e 5 risorse iniziali verificati. Zero errori console inattesi; warning Radix della descrizione del drawer mobile preesistente, non bloccante. Nessun cartCreate o ordine live.

**Rilascio tecnico footer: ONLINE. Abilitazione commerciale/conformità privacy: NON approvate né certificate.** Mancano Cookie Policy, termini, spedizioni/resi e dati societari approvati. Visitor analytics Lovable ancora ON, script hosting invariati; disattivazione disponibile nelle impostazioni ma non autorizzata/eseguita. Safari/iOS reale, checkout completo e strategia HTTP/SEO restano da verificare.

Rollback disponibile a `b5cbe57`: revert del merge tramite processo di review, sincronizzazione e ripubblicazione; nessun force push o rollback dati. Nessuna modifica Shopify/Supabase/DNS, Admin V2 o flag. Le note footer sono collocate in questa sezione autonoma per non sovrapporsi agli aggiornamenti di apertura/chiusura documenti della PR #42, che resta separata.

[Report corrente](legal/FOOTER-AND-POLICY-INTEGRATION.md) · [QA e screenshot reali](legal/release-evidence/2026-11-01/README.md) · [Checklist approvazioni](legal/CLIENT-LEGAL-PUBLICATION-CHECKLIST.md).

### Storico precedente alla pubblicazione del footer

## FINAL MOBILE STOREFRONT QA — 10 ottobre 2026

`CODEX VERIFIED / OFFLINE TESTED ONLY`: completato il pass finale sullo
storefront senza modificare dati Shopify, Admin V2, schema Supabase, checkout o
configurazione live.

- Mobile: announcement compatto con copia breve dedicata, header ridotto ma con
  ricerca sempre visibile, breadcrumb PDP contenuto, gallery con altezza massima
  e `object-contain`, calendario con scroll interno isolato, contenuti lunghi
  wrappabili e sticky add-to-cart ancorata al fondo con safe-area.
- Ricerca: ranking deterministico per titolo, tassonomia canonica di
  `src/config/categories.ts`, product type/tag/vendor e descrizione; supportati
  accenti e variazioni singolare/plurale conservative.
- Homepage: una sola lettura Storefront ordinata per creazione e tre selezioni
  stabili (novità, outdoor, botanica), massimo quattro prodotti ciascuna e zero
  duplicati tra sezioni.
- PDP: prodotti suggeriti prima dalla stessa collezione canonica, poi da
  collezioni sibling della stessa categoria e infine dal catalogo pubblico;
  prodotto corrente, duplicati e record senza immagine sono esclusi.
- Breakpoint verificati: 320x568, 375x812, 390x844, 430x932, 768px e 1440px.

Non bloccante: le selezioni editoriali dipendono dalla copertura immagini e
dalle associazioni alle collezioni già pubblicate nello Storefront API; in caso
di set idoneo ridotto, la UI mostra meno prodotti senza introdurre duplicati.

## Aggiornamento 10 ottobre 2026 — Admin → Shopify sync canary chiuso

`LOVABLE REPORTED / LIVE CANARY PASS`: il flusso Admin V2 → Shopify a campo singolo è stato validato end-to-end su `OG_111899`.

- Migration una tantum `0014_one_time_shopify_id_safe_backfill` applicata una sola volta: 1.833 `SAFE_BACKFILL` compilati, ID Shopify presenti da 421 a 2.254 su 2.706 righe; 452 `UNMATCHED` invariati; 0 overwrite di ID esistenti.
- `OG_111899` risolve a `gid://shopify/Product/15836694249812`.
- `periodo_di_fioritura` interno = Marzo, Aprile, Maggio; sync Shopify PASS come `single_line_text_field` con valore `Marzo, Aprile, Maggio`.
- Verifica post-write Admin PASS: stato `SYNCED`, una sola operazione, nessun altro prodotto/campo sincronizzato.
- `PRODUCT_ADMIN_SHOPIFY_SYNC_ENABLED` è stato rimosso al termine del canary e verificato OFF.
- Admin V2 client-safe sync: **READY PER IL CLIENTE** per i campi supportati e solo tramite azione esplicita.

Nota di evidenza: il valore Shopify è stato riletto dall'Admin immediatamente dopo la mutation; la verifica diretta nell'account Shopify non è stata ripetuta perché la sessione del connettore era scaduta.

## Aggiornamento 7 ottobre 2026 — riconciliazione ID prodotto Shopify

`CODEX VERIFIED / OFFLINE TESTED ONLY`: è disponibile il controlled script
`scripts/admin-shopify-id-backfill.sql` per riconciliare in modo deterministico
gli ID prodotto Shopify mancanti nel catalogo operativo Admin. La sorgente
runtime canonica resta `product_sync_csv_products.shopify_product_id`; il
ledger storico 3B.2/3B.4 viene letto esclusivamente durante la riconciliazione
come evidenza privata e non è mai consultato come fallback da Admin V2.

Il dry-run è obbligatorio e produce `TOTAL_MISSING`, `SAFE_BACKFILL`,
`CONFLICT`, `UNMATCHED`, l'elenco esatto delle righe target e le anomalie. Una
riga è `SAFE_BACKFILL` solo con SKU esatto, Product GID valido, prova verificata
univoca e struttura parent/variation coerente. Per una variation sono richieste
sia la prova `CREATE_VARIANT` sia la prova del parent sul medesimo Product GID.
Gli ID Admin non null non vengono mai sovrascritti.

Il percorso `execute` è esplicito, transazionale e idempotente. Prima e dopo
confronta numero righe e hash di `product_current_values`, history e colonne
catalogo non autorizzate; `updated_at` è l'unica colonna tecnica aggiuntiva
aggiornata dal trigger storico della tabella. La seconda esecuzione deve avere
zero write. Il gate finale richiede inoltre che `OG_111899` risolva esattamente
`gid://shopify/Product/15836694249812`.

`NOT EXECUTED LIVE`: Codex non ha eseguito né dry-run SQL privilegiato né
execute sul database effettivo. Il project reference pubblico presente nel
checkout non espone i dati operativi e il connettore disponibile non è
autorizzato sul progetto; i conteggi reali restano pertanto da acquisire con il
dry-run tramite un accesso DB approvato. Nessun deploy, write DB live o write
Shopify è stato eseguito.

## Aggiornamento 6 ottobre 2026 — creazione controllata valori mancanti

`CODEX VERIFIED / OFFLINE TESTED ONLY`: l’Admin V2 può creare il primo valore
soltanto per `periodo_di_fioritura`, `periodo_di_messa_a_dimora`,
`periodo_di_raccolta`, `periodo_ottimale_di_potatura` e
`difficolta_di_coltivazione`, oltre al percorso `manual_only` già esistente.
La policy è server-side, usa `expectedVersion=0`, validazione tipizzata e RPC
atomica; il risultato è versione 1 con history 0→1. Per campi pubblicabili con
mapping supportato lo stato interno diventa `PENDING_SYNC`, senza chiamate
Shopify automatiche.

Se un campo stagionale è vuoto, puoi compilarlo normalmente. Non devi
conoscere o inserire il formato tecnico Shopify.

`NOT EXECUTED LIVE`: nessuna migration, deploy, scrittura DB live o scrittura
Shopify è stata eseguita per questo follow-up.

## Aggiornamento 6 ottobre 2026 — Admin client-safe + field sync

`CODEX VERIFIED / OFFLINE TESTED ONLY`: è stata preparata l’integrazione Admin
V2 per editor stagionali vincolati, enum difficoltà, stati di sincronizzazione,
confronto con valori Shopify live e sync esplicita a campo singolo. Il target
Shopify è derivato dal registro server-side; permessi, `expectedVersion`, SKU
esatto, idempotenza, drift e verifica post-write sono obbligatori.

`NOT EXECUTED LIVE`: migration, deploy frontend/Edge, attivazione
`PRODUCT_ADMIN_SHOPIFY_SYNC_ENABLED`, chiamate di scrittura Shopify e merge.
La feature flag resta disabilitata per default. Prima del lancio servono review,
applicazione migration, deploy coordinato e smoke controllato su uno SKU
esplicitamente approvato. Dettagli in `docs/admin-v2-client-editing.md` e nella
sezione Admin V2 di `docs/product-sync-architecture.md`.

### Chiarimento migration Admin client-safe

Il progetto live corrente dispone già dello schema base del catalogo Admin
(`products`, registro dei campi, valori correnti, history e command log), creato
dalla catena storica e già utilizzato dall'Admin V2. La migration
`20261006143000_admin_client_safe_field_sync.sql` è intenzionalmente additiva:
estende quello schema esistente con lo stato e le primitive necessarie alla
sincronizzazione Shopify a campo singolo e non ricrea né sostituisce le tabelle
base.

Una catena bootstrap/clean-room autosufficiente che ricostruisca da zero tutto
lo schema Admin storico resta debito tecnico esplicito. Questo limite riguarda
la creazione di un ambiente nuovo e vuoto; non blocca l'ambiente live esistente,
nel quale le dipendenze base sono già presenti. Non è stata introdotta una
migration distruttiva o retroattiva per mascherare tale debito.

Data di consolidamento: 2 ottobre 2026
Baseline runtime approvata: `main@82f77933bc289043e223a7a48d9bd273e96bbc41`
Baseline Git 2D.4A: `origin/main@0959f95202824cb2a005a6f140282995579a3895`

## Stato operativo corrente — 1 ottobre 2026

> Questa sezione è autoritativa per il gate di go-live.

- Backend 2C.1: **CLOSED lato server**.
- 2C.1b live PASS: update, replay `replayed=true`, `IDEMPOTENCY_CONFLICT`, restore e race handling.
- 2C.1c live PASS: CREATE `expectedVersion=0` su `OG_365676.colore_fiore = "viola"`; version 1, locked/manual/approved/protected, lineage NULL/NULL, history 0→1, replay PASS, conflict PASS.
- Conteggi correnti: 2.706 products, 24.467 current values, history 5, command log 5, AI suggestions 0, publication jobs 0, sync jobs 36, pipeline jobs 1, import batch 1.
- Admin V2 UX: **GO-LIVE READY**. QA read-only PASS su navigazione, fixture, campi strutturali, responsive 1440/820/390, loading/error/empty state.
- Due P3 UI corretti: Salva solo su dirty state; "Valore non ancora inserito" al posto di "Versione: 0". Messaggi tecnici ripuliti e errori collegati ai field.
- Non bloccanti: cronologia con nomi tecnici, ruolo Editor non provato live, mismatch cosmetico di `validate_field_update`.
- `OG_393883` non modificato. Modalità `canary` ancora attiva.
- Fase 2D Admin AI field-by-field: **BACKEND DATABASE READY / EDGE DEPLOY
  BLOCCATO FINO AL MERGE 2D.6 / AI NON LIVE**. Le migration 2D.2, 2D.4A e
  2D.4B risultano applicate una sola volta secondo Lovable; ACL verificate a
  SELECT/INSERT/UPDATE del solo `service_role`. Il deploy Edge si è fermato al
  packaging prima della distribuzione per import tra cartelle sibling. Nessuna
  call AI live, write prodotto o Shopify.
- Fase 3A Shopify/storefront: **BLOCKED**. Shopify espone 461 prodotti; 458 risultano esauriti. Solo `OG_257799`, `OG_426481`, `OG_797988` sono acquistabili e tutti e tre sono senza immagini. Checkout tecnico PASS; spedizioni/tasse/totale finale ed email ordine non ancora verificati. Mobile FAIL per overflow orizzontale su catalogo e prodotto. `OG_152965` safe; `OG_891874` e `OG_758263` richiedono review strutturale.
- Fase 3B diagnosi: **COMPLETATA READ-ONLY**. 462/462 varianti Shopify hanno `quantityAvailable=0`; le sorgenti raw hanno quantità esplicite solo su 56/2.626 righe SKU (13 positive, 43 zero) e i normalizzatori legacy portano i mancanti a zero. Le pipeline legacy non impostano in modo completo quantity/tracking/location. I 461 prodotti live derivano da sync parziali, non da un manifest commerciale riproducibile. WordPress raw: 1.151 prodotti senza immagini, 493 con una, 982 con gallery; Shopify live: 3 senza immagini, 458 con una, 0 con gallery. Root cause mobile: `HomeAnnouncementBar.tsx` con `whitespace-nowrap`. Checkout EN perché il mercato/domain pubblica solo EN.
- Fase 3B.1A inventory preflight: **STOP conservativo / BLOCKED BY SHOPIFY CONFIG ACCESS**. Account Shopify ricollegato; lettura prodotto disponibile solo per SKU/prezzo/status/ID. Non sono leggibili location, `inventoryItem.tracked`, `inventoryPolicy` o inventory levels, quindi non è possibile spiegare in modo affidabile perché i tre SKU acquistabili siano vendibili né costruire un manifest old→new. Nessuna write eseguita; canary invariato.

### Gate mancanti per il go-live

1. Integrare il packaging fix 2D.6, poi eseguire rilascio coordinato e smoke
   read-only della Fase 2D.
2. Caricare/verificare giacenze reali su Shopify.
3. Decidere il perimetro di pubblicazione e portare online i prodotti previsti per il lancio.
4. Aggiungere foto ai prodotti acquistabili e verificare la copertura immagini.
5. Verificare le regole di spedizione Italia.
6. Correggere l'overflow mobile su catalogo/prodotto.
7. Riesaminare `OG_891874` e `OG_758263`; preservare `OG_152965` come simple.
8. Completare un ordine E2E controllato, includendo totale, tasse, spedizione, email e lingua checkout.
9. Uscire dal canary solo dopo PASS del rerun QA commerciale.

### Non bloccanti

Backfill lineage 14.295 `MATCH_READY`, ruolo Editor live e miglioramenti cosmetici possono essere pianificati dopo il primo go-live. L'AI field-by-field è invece un requisito di handoff: il codice è pronto ma non è ancora live.

## 1. Executive summary

Online Garden dispone oggi di una fondazione catalogo lossless, Admin V2
pubblicato, controlli di sicurezza sulle funzioni legacy e una pipeline Smart
Sync che conserva i CSV di lavoro in Storage privato. `products` è l'unica
anagrafica canonica; snapshot, valori correnti, suggerimenti, history e log dei
comandi rimangono separati e tracciabili.

La Fase 2C.1 è presente su `main` tramite commit Lovable successivi alla base
della PR #15. Il report Lovable versionato dichiara backup privato completato,
migration applicata una sola volta e `product-admin-api` distribuita dalla
stessa revisione. Codex ha verificato direttamente codice, hash e cronologia
Git, ma non ha interrogato autonomamente il database o il deployment live.

Le prove live 2C.1–2C.1c hanno confermato update/ripristino di un campo
`manual_only` locked, replay idempotente, conflitto con payload diverso e
creazione con `expectedVersion=0`. Lock, lineage e audit sono rimasti integri.
La 2C.1b è live tramite la baseline runtime `main@82f7793`; la 2C.1a non è stata
distribuita autonomamente. `OG_393883` resta escluso dalle modifiche senza
approvazione esplicita.

## 2. Come leggere le evidenze

| Etichetta | Significato |
|---|---|
| `CODEX VERIFIED` | Verifica diretta su repository, GitHub, codice o test locale/isolato. |
| `LOVABLE REPORTED` | Evidenza live riportata da Lovable e conservata nei report versionati; non ripetuta direttamente da Codex. |
| `OFFLINE TESTED ONLY` | Comportamento provato con fixture sintetiche o PostgreSQL isolato, non con scritture live. |
| `NOT EXECUTED LIVE` | Attività intenzionalmente non eseguita in produzione. |

Una voce `LOVABLE REPORTED` non deve essere reinterpretata come verifica live
diretta Codex.

## 3. Stato per area

| Area | Stato | Evidenza e limite attuale |
|---|---|---|
| Catalogo lossless | **LIVE / STABILE** | PR #1–#3 integrate; 2.706 prodotti e 24.466 current values preservati secondo i report live. `CODEX VERIFIED` per codice e merge; conteggi `LOVABLE REPORTED`. |
| WordPress lineage | **PARZIALE** | Snapshot presenti; `source_snapshot_id` nullable. Backfill non eseguito: dry-run 14.295 `MATCH_READY`, 271 `NO_MATCH`, 9.900 `NOT_APPLICABLE`, 0 ambigui (`LOVABLE REPORTED`). |
| Golden SKU | **VERIFICATO** | Riconciliazione 20 SKU senza conflitti nel dry-run offline; `OG_393883` usato solo per letture e controlli di protezione. |
| Admin V2 frontend | **LIVE** | PR #4 e pubblicazione 2B.6 completate; editor tipizzati, FAQ strutturate, capability server-side, lineage nullable e conflitti versione disponibili. |
| Admin V2 backend 2C.1 | **LIVE / CLOSED** | Update, restore, replay `replayed=true`, `IDEMPOTENCY_CONFLICT` e create `expectedVersion=0` superati live; canary ancora attivo. |
| Sicurezza legacy | **CLOSED / MITIGATED** | PR #5, #6, #8 e #9 integrate e riportate come distribuite/collaudate. Restano documentati i limiti dei test non Admin dove non eseguiti live. |
| Storage firmato | **CLOSED** | Autorizzazione caller e limiti bucket/percorso introdotti; non ripristinare la versione vulnerabile. |
| Smart Sync | **LIVE / GATE A-B-C PASS** | PR #12 integrata; CSV nuovi in `csv-pipeline`, immagini ancora pubbliche in `sync/product-images/**`; CSV pubblico rimosso. |
| Shopify | **SEPARATO** | Nessun salvataggio Admin V2 attiva Shopify. Sync e pubblicazione commerciale richiedono task e approvazione separati. |
| AI | **DATABASE READY / PACKAGING 2D.6 IN REVIEW / RUNTIME NON LIVE** | 2D.2, 2D.4A e 2D.4B applicate una volta e ACL SIU verificate secondo Lovable. Edge deploy fallito prima della distribuzione per import sibling; AI legacy preservata, nessuna call AI o Shopify. |
| Storefront/checkout | **FUORI DALLE MODIFICHE 2C.1** | Nessun cambiamento intenzionale. Collaudo commerciale end-to-end ancora da pianificare. |

## 4. Fasi, PR e stato live

| Fase | Stato | PR / commit principale | Live | Test / evidenza |
|---|---|---|---|---|
| 1A–1B, lossless foundation | COMPLETATA | PR #1, merge `1f8f1bd` | Sì | Test catalogo/build Codex; migration e 24.466 valori preservati `LOVABLE REPORTED`. |
| 1B.4, lockfile | COMPLETATA | PR #2 `78fb458`, PR #3 `7858f6c` | N/A | `npm ci`, typecheck, catalogo e build verdi. |
| 2A, audit Admin V2 | COMPLETATA | report audit | No deploy autonomo | Inventario funzionale `CODEX VERIFIED`. |
| 2B, editor sicuri | COMPLETATA | PR #4 `b129489` | Sì | Edge-first e frontend pubblicato; smoke read-only `LOVABLE REPORTED`. |
| 2C.0, RLS enrichment | CLOSED | PR #5 `dd3bcf7` | Sì | PostgreSQL isolato + applicazione live riferita. |
| 2C.0, async auth | CLOSED | PR #6 `29725e3` | Sì | Test autorizzazione e deploy live riferito. |
| Chiusura documentale | COMPLETATA | PR #7 `afccee2` | N/A | Docs-only. |
| Signed URL | CLOSED | PR #8 `9a66d2c` | Sì | Test Storage; test live non Admin non eseguito. |
| STORAGE-004 auth pipeline | CLOSED | PR #9 `85feb23` | Sì | Test auth/deno/build e deploy riferito. |
| STORAGE-003 progetto | COMPLETATA | PR #10 `a3650d6`, #11 `003a4a4` | N/A | Piano e preflight read-only. |
| STORAGE-003 Smart Sync | CLOSED | PR #12 `2d8b993` | Sì | Gate B superato; flusso job → upload privato → `source_path` → batch. |
| STORAGE-003 Gate B docs | COMPLETATA | PR #13 `9979d96` | N/A | Docs-only. |
| STORAGE-003 Gate C docs | COMPLETATA | PR #14, merge `4bd6115` | Sì | Report Gate C e tracciabilità delle verifiche integrati su `main`. |
| 2C.1 manual locked backend | BACKEND LIVE / CLOSED | PR #15, merge `3f674b4`; Lovable `9b6ed9f`–`6db554d` | Sì, secondo report Lovable | PostgreSQL isolato 10/10; update/rollback live PASS. |
| 2C.1a replay idempotente | INTEGRATA IN 2C.1b | PR #17, merge `98525ee`; commit `29adddb` | Non autonomamente | Fix sequenziale preservato; la release standalone non è stata eseguita. |
| 2C.1b race idempotente | LIVE / CLOSED | PR #18; runtime `main@82f7793` | Sì | Replay sequenziale e concorrente, key diversa/payload diverso e stale command PASS; nessuna migration. |
| 2C.1c create version zero | LIVE SMOKE PASS | fixture approvata `OG_365676.colore_fiore` | Sì | Create v1, replay e `IDEMPOTENCY_CONFLICT` PASS; valore editoriale mantenuto. |
| 2D Admin AI field-by-field | 2D.6 PACKAGING FIX IN REVIEW | PR #22–#24; baseline 2D.6 `436d048` | No | DB/ACL ready secondo Lovable; Edge deploy non distribuito. Test AI 34/34, catalogo 249/249, PostgreSQL e grafi packaging PASS offline; Edge/frontend non pubblicati. |

Le PR #14 e #15 sono state mergiate su `main`. Il merge ha integrato report,
test e documentazione già revisionati; non costituisce una nuova applicazione
della migration né un nuovo deploy della Edge Function.

## 5. Stato sicurezza consolidato

| Finding | Stato | Verifica |
|---|---|---|
| `LEGACY-001/002` — accesso eccessivo a enrichment runs/items | **CLOSED — LIVE VERIFIED BY LOVABLE** | RLS/GRANT ristretti con PR #5; test PostgreSQL isolato Codex. |
| Auth asincrona non attesa in tre Edge Functions | **CLOSED — LIVE VERIFIED BY LOVABLE** | `await assertAdminRequest` con PR #6; vecchia versione non va ripristinata. |
| `storage-signed-url` autorizzazione caller | **MITIGATED — LIVE VERIFIED BY LOVABLE** | PR #8; test live non Admin non eseguito e mantenuto come limite esplicito. |
| STORAGE-004 — funzioni pipeline senza gate Admin completo | **CLOSED — LIVE VERIFIED BY LOVABLE** | PR #9; auth prima delle operazioni privilegiate. |
| STORAGE-003 — CSV cliente nel bucket pubblico `sync` | **CLOSED — LIVE VERIFIED BY LOVABLE** | Gate A/B/C PASS; backup privato, Smart Sync privato e rimozione oggetto pubblico. |
| Immagini prodotto pubbliche | **NOT APPLICABLE AS VULNERABILITY** | Accesso pubblico intenzionale limitato a `sync/product-images/**`. |
| Campi manuali protetti non salvabili | **MITIGATED, LIVE UPDATE VERIFIED BY LOVABLE** | Update e rollback riusciti; create versione 0 e replay di successo restano aperti. |
| Reservation AI ACL | **CLOSED / LIVE VERIFIED BY LOVABLE** | 2D.4A applicata una volta: PUBLIC/anon/authenticated none; service role SELECT/INSERT/UPDATE. |
| Suggestion AI ACL | **CLOSED / LIVE VERIFIED BY LOVABLE** | 2D.4B applicata una volta: PUBLIC/anon/authenticated none; service role SELECT/INSERT/UPDATE; RLS e policy invariate. |
| Import Edge tra cartelle sibling | **FIX 2D.6 IN REVIEW** | Deploy fermato prima della distribuzione. Primitive condivise estratte in `_shared`; zero import sibling verificati offline. |

## 6. Fase 2C.1 — stato effettivo

### Verificato direttamente da Codex

- `origin/main@3f674b4` contiene la migration Supabase, la corrispondente
  migration Drizzle, il journal e i sei moduli modificati di
  `product-admin-api`;
- la migration Supabase ha SHA-256
  `b7f1fdafcced766f2f9443d9faa53cef769d3e9d48b3a35194ea2c0304b2a898`;
- i file runtime su `main` coincidono con l'implementazione applicativa della
  PR #15;
- PR #15 è mergiata con merge commit
  `3f674b48210908b115aa72f55bf692e4a3e85c35`; il suo commit applicativo è
  `01b43137381cc19136a41e37d12c6bedfca48544`.

### Evidenza live riferita da Lovable

- preflight live read-only PASS e nessun drift incompatibile;
- backup privato di RPC, ACL e sole righe fixture completato;
- migration applicata e registrata una sola volta;
- `product-admin-api` distribuita dalla stessa revisione;
- 2.706 prodotti, 24.466 current values e 68 definizioni invariati;
- 29 current values manuali restano locked/protected;
- i cinque campi golden sono `manual_only`, AI disabilitata e protetti;
- 13.501 combinazioni manuali applicabili non hanno ancora un current value;
- history e command log risultavano vuoti prima dello smoke test;
- `OG_393883` è stato controllato esclusivamente in lettura.

### Smoke live riferito da Lovable

- update di `OG_264361.nome_comune` da versione 1 a 2: PASS;
- ripristino del valore iniziale da versione 2 a 3: PASS;
- `is_locked`, protezione, provenance e lineage: preservate;
- conflitto con versione stale: PASS, nessun dato aggiuntivo;
- due modifiche applicate, due history e due command log: coerenti;
- lo smoke iniziale aveva evidenziato `VERSION_CONFLICT` sul replay; dopo il
  forward-fix 2C.1b il replay live restituisce `replayed=true` senza duplicati;
- create `expectedVersion=0` su `OG_365676.colore_fiore`: PASS, con replay e
  `IDEMPOTENCY_CONFLICT` corretti.

### Non eseguito live

- collaudo live con ruolo editor/non Admin;
- qualsiasi scrittura su `OG_393883`.

## 7. Open items reali

1. Revisionare e integrare il packaging fix 2D.6.
2. Rilasciare in modo coordinato le due Edge Functions dalla stessa revisione;
   eseguire prima lo smoke read-only e
   fermarsi prima di ogni accettazione non autorizzata.
3. Collaudare, se necessario, il ruolo Editor/non Admin senza usare
   `OG_393883` per scritture.
4. Decidere separatamente se eseguire il backfill lineage dei soli 14.295
   `MATCH_READY`; oggi resta opzionale e non eseguito.
5. Eseguire il piano di remediation e collaudo commerciale Shopify/storefront.
6. Riesaminare le variation WordPress di `OG_152965`, `OG_891874` e
   `OG_758263` prima di cambiare l'attuale `entity_type` simple.

## 8. Prossimi passi, in ordine

1. Review e merge del packaging fix 2D.6, senza deploy automatico.
2. Rilascio coordinato Edge/API dalla stessa revisione e smoke read-only.
3. Pubblicazione frontend e smoke AI controllato solo dopo il gate Edge.
4. Decisione sul backfill lineage.
5. Remediation inventario/pubblicazione/immagini/spedizioni Shopify.
6. Collaudo commerciale Shopify e storefront.

## 9. Vincoli permanenti

- nessun export privato, token o URL firmato in Git;
- nessuna seconda anagrafica: la tabella canonica resta `products`;
- nessuna scrittura browser diretta sulle tabelle lossless;
- `is_locked` non va rimosso per rendere editabile un campo manuale;
- AI, import e Shopify non possono sovrascrivere i cinque campi manuali;
- migration già applicate non vanno rieseguite o registrate manualmente;
- rollback tramite nuova modifica versionata o release precedente, mai tramite
  cancellazione di history o riduzione della versione.

## Aggiornamento 29/09/2026 — 2C.1c

Smoke live CREATE su OG_365676/`colore_fiore` = `viola` (v1, locked, lineage NULL) superato, con replay e IDEMPOTENCY_CONFLICT corretti. Backend 2C.1 chiuso; canary attivo. Dettagli in `docs/fase2c/backend-release-2C1.md`.


## Fase 2C.2 — QA finale Admin V2 (2026-09-29)
ADMIN V2 UX — GO-LIVE READY (canary attivo). Backend 2C.1 CLOSED; create expectedVersion=0 live PASS; OG_365676.colore_fiore="viola" permanente; current values 24.467, history 5, command log 5. Due fix UX P3 (Salva solo con modifiche, niente "versione 0"). Dettagli: `docs/fase2c/qa-finale-admin-2C2.md`.

## Fase 2D.4A — privilegi AI (2026-10-01)

`CODEX VERIFIED`: forward migration minimale per restringere
`product_ai_generation_reservations` a SELECT/INSERT/UPDATE del solo
`service_role`; PostgreSQL isolato PASS con default ACL live-like, RPC e
concorrenza invariati. `NOT EXECUTED LIVE`: migration, Edge, frontend e AI.

Audit repository `product_ai_suggestions`: solo il backend 2D usa
SELECT/INSERT/UPDATE; frontend e AI Writer legacy non dipendono direttamente
dalla tabella. L'ACL live riferita `authenticated=ALL` resta un gate bloccante,
perché RLS non copre TRUNCATE/REFERENCES/TRIGGER. Preflight live read-only da
eseguire tramite Lovable; nessun progetto Online Garden accessibile al
connettore Codex.


## Fase 2D.7 (2026-10-02)
2D EDGE BACKEND LIVE · READ-ONLY SMOKE PASS · FRONTEND NOT PUBLISHED · AI PROVIDER NOT CALLED · AI GENERATION NOT YET TESTED · CANARY ACTIVE. Dettagli: `docs/fase2d/edge-live-2D7.md`.

## Fase 2D.8 — AI generation smoke (2026-10-02)
Frontend AI pubblicato; una generazione su OG_264361 `seo_title` → suggestion pending `72d271c6`, valore prodotto invariato, accept/reject non testati, canary attivo. Dettagli: `docs/fase2d/ai-generation-smoke-2D8.md`.


## 2D.8S — Post-publish security (2026-10-02)
POST-PUBLISH SECURITY PASS (read-only), nessun P1/P2; suggestion OG_264361/seo_title ancora pending; CONTROLLED ACCEPT NOT YET TESTED; canary attivo. Dettagli: `docs/fase2d/post-publish-security-2D8S.md`.


## 2D.9 — Controlled accept (2026-10-02)
Accept live su OG_264361/seo_title v1→v2, history/command +1, replay idempotente e conflict 409 verificati, Shopify non toccato, provider 0, canary attivo, restore non eseguito. Dettagli: `docs/fase2d/ai-controlled-accept-2D9.md`.

## Live deploy Admin V2 client-safe sync — 2026-10-06 (main@889d6ce)
- Migration `20261006143000_admin_client_safe_field_sync` applicata una volta: 4 colonne `shopify_*` presenti, periodi = multiselect/array (12 mesi), difficoltà = select Facile/Media/Difficile, trigger PENDING_SYNC e RPC `admin_complete_product_field_sync` (solo service_role). 24.467 valori invariati (hash identico prima/dopo). PASS.
- Deploy della sola `product-admin-api`: PASS. `PRODUCT_ADMIN_SHOPIFY_SYNC_ENABLED` assente = OFF.
- Pubblicazione frontend richiesta dalla stessa revisione.
- Smoke test autenticato e canary: NON eseguiti — serve un account admin per la sessione di test e un prodotto canary approvato esplicitamente. Nessuna scrittura Shopify effettuata.
- Stato: STOPPED in attesa di account di test + prodotto canary.

## Handoff cliente (2026-10-10)

- Admin V2 pronto; cliente con ruolo `editor` (istruzioni in `docs/admin-v2-client-editing.md`).
- Sync Shopify da Admin: solo admin/tech_admin, flag `PRODUCT_ADMIN_SHOPIFY_SYNC_ENABLED` OFF.
- Catalogo: 887 prodotti pubblicati, 16 in bozza (14 descrizioni bloccate, 2 media), 0 prodotti in collection.
- Negozio Shopify ancora protetto da password; Shopify Payments da attivare prima degli ordini reali.
- Drift migration: `drizzle/migrations/0012` e `0013` identiche (stesso SHA-256); DB sicuro, solo contabilità del repository.

## Final store cleanup + nav hotfix (2026-10-10)
- Rose subcategories hidden from mega menu/mobile drawer until a real classification exists; only `/collections/rose` is linked.
- Conifere confirmed live; "in arrivo" copy removed.
- 2 test products (TEST-001, TEST-002) hidden from all storefront listings, search, homepage, related, collections and PDP via a frontend ID filter in `src/lib/shopify.ts`. Their Shopify status is still ACTIVE (the agent's tools cannot change status); set them to DRAFT in Shopify Admin for a full backend-level removal.


## Admin V2 operativo + notifiche — 31 ottobre 2026

Base verificata `main@b5cbe57` con PR #39/#41 integrate; #40 esclusa. Implementati in branch isolato: categorie reali interne, anteprima/assegnazione controllata, nuovo prodotto manuale, journal idempotente, mapping e recupero DRAFT. QA locale e simulata positiva; nuove mutation OFF per default. Nessuna migrazione/deploy/live write. Il collaudo live di schema, ruoli, scope, canary e ricezione email resta aperto.

Riferimenti: [Piano Admin](./ADMIN-V2-NEW-PRODUCT-PLAN.md), [QA](./ADMIN-V2-QA-REPORT.md), [Notifiche Shopify](./SHOPIFY-EMAIL-NOTIFICATIONS-AUDIT.md).

Draft PR [#42](https://github.com/Rosin355/your-e-commerce-blueprint/pull/42) pubblicata. CI applicativa e GitGuardian verificati SUCCESS sul codice `38b6324`; [esecuzione](https://github.com/Rosin355/your-e-commerce-blueprint/actions/runs/41232830219). Esito tecnico distinto dai gate live ancora aperti: nessuna attivazione del negozio.


**Addendum finale, connessione Shopify resa disponibile:** sola lettura sullo store corretto conferma EUR, italiano principale pubblicato, nuovi account cliente facoltativi, 1.348 prodotti ACTIVE, 16 DRAFT e 55 collezioni. Nessuna scrittura effettuata. Mapping Supabase, riconciliazione storica, autorizzazioni Marco, template/mittente/staff e recapito email restano non verificati. I gate di attivazione non cambiano.


<details>
<summary>Cronologia della preparazione SEO — non descrive lo stato Admin corrente</summary>

## Preparazione SEO del 10 novembre 2026 — cronologia superata dal mandato del 12 novembre

**Diagnosi mirata completata sul branch `codex/seo-recovery-p1`, base main `e111ecf`; nessun merge o deploy SEO.** Baseline GSC riconfermata: 299 → 155 clic (−48,16%), 25.353 → 10.704 impressioni (−57,78%) fra 1–7 ottobre e 1–7 novembre; il confronto non dimostra la causa del calo.

- Matrice: **1.380 URL storici / 1.274 percorsi**; 21 percorsi verificati su apex/www, zero 404 HTTP prodotto nel campione. I 4 URL iniziali sono soft 404 confermate nel rendering (HTTP 200 + pagina 404/noindex). Gli altri URL non testati sono marcati esplicitamente.
- **16 mapping tecnici ad alta confidenza**, correlati per Woo ID/SKU, categoria/immagini, GID/varianti e catalogo pubblico; tutti da revisionare, **zero redirect pubblicati**. Tre casi del campione richiedono identità/decisione aggiuntiva; 1.255 percorsi restano da riconciliare. Nessuna destinazione inventata o redirect generico.
- Sitemap standard live assenti (404). Preparata sitemap XML con **1.346 prodotti pubblici + 3 rotte**, direttiva robots, canonical apex coerente, meta robots corretto durante caricamento, offerte JSON-LD da prezzi reali e link PDP href. Nessun dato commerciale Shopify modificato.
- I veri 301 richiedono un livello HTTP configurabile prima di Lovable; la disponibilità del provider esistente e la precedenza sul 302 www devono essere confermate nel change. Adattatore offline disabilitato, nessun DNS o workflow deploy.
- [Piano e limiti](seo/SEO-RECOVERY-PLAN.md), [baseline e monitoraggio 7/14/30/60 giorni](seo/GSC-BASELINE.md), [matrice](seo/LEGACY-URL-REDIRECT-MAP.csv). Test mirati/lint/typecheck/build eseguiti; CI/GitGuardian e SHA finali nel registro della singola PR SEO.
- **Prossimo passo:** revisione della PR e dei 16 mapping con autorizzazione specifica a un successivo change SEO sul livello HTTP confermato. Nessun merge/deploy automatico e nessuna promessa di ranking.

**Continuità Admin:** PR #47 MERGED, commit `b56d421b8c30fbf74e4768c112acbdc6e874fd08`; Livello B nel main ma disabilitato, Livello A live di riferimento `admin-readonly-20261106-r1`. Ultima lettura attestata 09/11 19:16:37 CET: scritture e Shopify sync OFF; nessuna nuova lettura runtime dichiarata. Migration operativa non applicata da questo intervento; file/flag Admin invariati. Recovery non dimostrato, identità/ruolo Marco non verificati, zero mapping categorie approvati. Nessun canary, prodotto, ruolo, secret, inventario, Payments, checkout, tariffe A/B o Sendcloud modificato. Le sezioni seguenti conservano la cronologia Admin.

</details>

## 21/11/2026 — Sicurezza
10 funzioni legacy protette e distribuite; React Router 6.30.6. Restrizione ruoli preparata e in attesa di approvazione; Publish frontend in attesa. Dettagli: docs/release-plan-security-final.md.

## SAL 21/11/2026 — sicurezza residua e checkout
Checkout verificato funzionante in anteprima e produzione; fix apertura in nuova scheda dentro l'anteprima. Allowlist campi update_product pronta (deploy `shopify-admin-proxy` da autorizzare). Avviso email log clienti: falso positivo, test aggiunto. Dettagli: `docs/security-checkout-fix-2026-11-21.md`.
- 21/11 12:00 UTC: deploy `shopify-admin-proxy` (allowlist attiva) + Publish frontend `index-DQT9047V`; checkout e Admin verificati. Deep scan in corso.

## 26/11/2026 — Configurazione database e permessi Marco
Applicati gli script approvati (registro, journal, ciclo di vita, 5 abilitazioni personali), tutti PASS. Cancellazione definitiva non autorizzata a Marco. Nessun deploy, Publish o scrittura Shopify. Dettaglio: `docs/release/MARCO-SQL-PERMESSI-2026-11-26.md`. SAL ufficiale invariata: 57,75%.

## Aggiornamento 26/11/2026
- `product-admin-api` distribuita da `f32989d`; marker `admin-editor-20261125`. Stato: GO_FOR_MARCO_UAT. Dettagli `docs/release/ADMIN-V2-RILASCIO-PRODUCT-ADMIN-API-2026-11-26.md`.

## 2026-11-30 — Archivio clienti: import CSV dal portale (solo titolare)
Blocco «Importa da CSV» in `/admin/clienti-storici` riservato al titolare Admin; Marco/anonimi negati. Clienti importati: 0. Dettagli, diff e rollback: `docs/migration/admin-clienti-operativo/IMPORT-TITOLARE-UI-2026-11-30.md`. PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

## 2026-11-30 — Fix scheda cliente in modale
«Apri» ora mostra la scheda in un modale visibile. Solo frontend. Nota: `docs/migration/admin-clienti-operativo/FIX-SCHEDA-MODALE-2026-11-30.md`. PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

## 2026-12-03 — Sblocco 0028
SHA 0028 MATCH con GitHub 4c96b2c; prenotazione AI unica = test Yucca 30/11, fuori dai contatori di dicembre; ripristino backup non verificato. Migrazione 0028 BLOCKED (vedi docs/release/editor-botanico-marco/VERBALE-MIGRAZIONE-0028.md). PENDING_CLIENT_ACCEPTANCE · SAL 57,75
## 2026-12-03 — Sblocco 0028
SHA 0028 MATCH con GitHub 4c96b2c; prenotazione AI unica = test Yucca 30/11, fuori dai contatori di dicembre; ripristino backup non verificato. Migrazione 0028 BLOCKED (vedi docs/release/editor-botanico-marco/VERBALE-MIGRAZIONE-0028.md). PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## 2026-12-03 — 0028 applicata
MIGRATION SUCCESS: 0028 applicata una volta (SHA = 4c96b2c), quote 0/0, bozze/versioni/prenotazioni intatte. Nessun deploy/Publish/Gemini/Shopify. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## 2026-12-03 — Rilascio tecnico Editor 4c96b2c
DEPLOY SUCCESS con AI disabilitata: Edge `product-admin-ai` sha `3a30f478…e334b`, Publish asset `index-BPno5nfS.js`. Prompt B, quote 0/0. Sessioni Admin reali non verificate. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## 2026-12-03 19:08 UTC — Incidente servizio bozze
Vincolo pilota legato alla vecchia bozza; correzione preparata non applicata; quota nominativa chiusa senza invii. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## 2026-12-03 19:10 UTC — Vincolo Yucca aggiornato (0029)
CONSTRAINT_UPDATED, quota ancora chiusa, nessuna generazione. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## 2026-12-03 19:11 UTC — Quota nominativa riaperta
QUOTA_READY_NO_SEND, scadenza 20:11:25 UTC. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## 2026-12-04 — Sblocco AI Editor solo titolare
OWNER_AI_READY_NO_SEND: migrazione 0030, finestra titolare 2/6 fino al 31/12/2026, generici 0/0. Dettagli: docs/release/editor-botanico-marco/SBLOCCO-TITOLARE-20261204.md. PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

## 2026-12-04 — Fix avvisi editoriali
Candidato `2a94838` importato (`4fdb977`); deploy solo `product-admin-ai` (source SHA `7c78a7a5…5db`) e Publish frontend. Test offline PASS; collaudo reale titolare sulla Yucca Gloriosa pendente. Zero AI/Shopify. Verbale: `docs/release/avvisi-editoriali/VERBALE-RILASCIO-20261204.md`. PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

## 2026-12-04 · Admin Marco ordinario (PARTIAL)
Policy V1 installata non attiva (0031), deploy solo product-admin-ai `7ac48d39…`, Publish richiesto. Sessioni reali non collaudate; attivazione AI in attesa di tariffa EUR. Vedi docs/release/admin-marco-ordinario/REGISTRO-RILASCIO-20261204.md. PENDING_CLIENT_ACCEPTANCE, SAL 57,75
## 2026-12-04 · Admin Marco ordinario (PARTIAL)
Policy V1 installata ma non attiva (0031), deploy solo product-admin-ai `7ac48d39…`, Publish richiesto. Sessioni reali non collaudate; attivazione AI in attesa della tariffa EUR. Vedi docs/release/admin-marco-ordinario/REGISTRO-RILASCIO-20261204.md. PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

## 2026-12-04 · AI ordinaria V1 attiva (AI_V1_ACTIVE)
Policy V1 attiva per titolare e Marco, costo EUR N/D accettato dal titolare, sospensione disponibile. Collaudo browser con sessioni reali ancora da eseguire. PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

## 2026-12-05 · Fix notifiche/HUD e sei campi titolare
Fix frontend consumi automatici silenziosi e ricerca Island verificato a 390/1280 px. Migrazione nominativa `0033_owner_botanical_six_fields` applicata: sei chiavi del titolare e predicato RPC per prima scrittura; Marco Editor invariato, budget hash invariato, registro/bozze/versioni 4/6/17. Test Node 34/34 e PostgreSQL isolato PASS, compilazione automatica OK. Nessun deploy Edge, AI o scrittura Shopify. Publish frontend autorizzato da eseguire dopo test; browser personale non completato perché la sessione inizialmente disponibile non è più acquisibile. Esito PARTIAL fino a collaudo personale. [Verbale](release/editor-botanico-marco/fix-notifiche-hud/VERBALE.md). PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.
Publish richiesto dopo commit `6ab944e`; nuovo bundle non ancora attestato, dodici letture in propagazione mostrano ancora `index-DPXfc3X1.js`. Nessun ulteriore deploy richiesto.
Rilettura finale: Publish verificato **`index-Bz0gXnwG.js`**, chunk Admin disponibili e nuovo HUD/explicit presenti nel file servito; PARTIAL soltanto per collaudo personale non eseguito. Documentazione intermedia `faf5d1d`.

## Collaudo finale mega-menu in preview (11/12/2026)

- Esito: **FINAL_PREVIEW_READY** (solo preview; Publish NON autorizzato e non eseguito).
- Baseline preview trovata: `3b30b58` (ramo Navbar/Footer, senza `b073b22` e senza `eea309d`). Pubblicato attualmente: `3b30b58` (10/12/2026 19:26 UTC), quindi la produzione corrente non contiene il workflow guidato Marco di `eea309d`.
- Sincronizzazione: albero della preview reso identico al candidato `a394c216cb49d4bffe942d1588b04ace3deccfc4` (eea309d + Navbar/Footer + Rose `b073b22` + mega-menu), file di piattaforma esclusi; nessun merge di branch vecchi.
- Menu (browser reale, 1440/1280/390 px): Piante da esterno 6, Rampicanti 1, Rose 4, Bulbi da fiore 1, Piante da frutto 2, Grasse e succulente 1; titolo cliccabile unico, nessuna categoria extra; hover, click, tap, Freccia giù, Escape con ritorno focus PASS; nessun errore pagina.
- Rose: `/collections/rose-paesaggistiche`, `rose-fiore-grande`, `rose-rampicanti`, `rose-cespuglio`; click verificato.
- Regressioni: home, catalogo, ricerca, PDP Dalia Glory, PDP Yucca (handle pubblico `yucca-la-pianta-esotica-resistente-e-purifica-aria`), drawer carrello vuoto, account, footer con 6 loghi pagamento: PASS, nessun overflow a 390 px. «Yucca gloriosa» non raggiungibile in storefront (handle `yucca-gloriosa` → «Prodotto non trovato»).
- Termini di vendita: voce nascosta nel footer perché `publication: "unavailable"` in `src/config/legal.ts`.
- Admin Marco/WorkflowGuide: sorgente identico al candidato; test Node 14/14 PASS; spec Playwright JS non eseguibile nel sandbox (browser mancante); sessioni reali non provate.
- Rollback: revisione pubblicata corrente `3b30b58`; selezionabilità in Cronologia versioni da verificare manualmente dal titolare.
- Nessun Publish, deploy Edge, migrazione, AI o scrittura Shopify. `PENDING_CLIENT_ACCEPTANCE` · SAL 57,75%.

## Gate finale pre-Publish — 11/12/2026 — RELEASE_GATE_BLOCKED

- Produzione (letta da Lovable): `3b30b581c9ed9e71816cd71ad9976f64fa91e924`, pubblicata 10/12/2026 19:26:18 UTC, pubblica; modifiche non pubblicate presenti.
- Candidato preview: `b742fd1`. Delta codice vs produzione: 10 file (8 Admin/WorkflowGuide, CategoryNavigation, productDescription.css); nessun file di carrello, checkout, auth, `src/lib/shopify.ts`, Edge o migrazioni.
- Rollback: `3b30b58` (versione pubblicata). Selezionabilità in Cronologia versioni non verificabile dall'agente: da confermare dal titolare. `eea309d` NON è punto di rollback.
- Workflow Marco: **UAT_AUTH_PENDING** — nessuna sessione autenticata disponibile; nessun salvataggio, trasferimento o riepilogo Shopify reale eseguito.
- Mega-menu: 6/1/4/1/2/1 card e link Rose specifici, dal collaudo `b742fd1` (non ripetuto).
- Yucca gloriosa: Storefront API (sola lettura) → `gid://shopify/Product/16064564724052`, handle `og-draft-3b789753-cc7f-4ac9-8080-ad3f2b4567e8`, GID coincidente con PARITA-DALIA. PDP preview a 390 px: titolo visibile, nessun overflow, nessun errore. Distinta da Gloriosa superba/rothschildiana.
- Limite: connessione Admin Shopify scaduta; nessuna scrittura Shopify.
- Nessun Publish, deploy Edge, migrazione, AI. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## Termini e condizioni — ricerca testo storico WooCommerce (11/12/2026): SOURCE_NOT_FOUND
Cercati: tutto lo storico Git (tutti i branch), docs/legal, evidenze, file salvati nello spazio di archiviazione, Web Archive (servizio intermittente/offline; nessuna URL condizioni/termini/terms trovata).
Unico testo presente: `DRAFT-TERMS-AND-CONDITIONS-2026-11-22.md` (candidato NON approvato, non originale) — non pubblicato.
Nessuna pagina /termini-e-condizioni creata; link footer non abilitato. Serve copia del vecchio testo WooCommerce (export pagina o backup) dal titolare.

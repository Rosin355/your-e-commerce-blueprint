# OG-TODO-01 · Colori della pianta

16 dicembre 2026 · Priorità operativa prima della revisione massiva · **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

## 16 dicembre 2026 · Rilascio in produzione completato

**COLOR_BACKEND_LIVE · COLOR_PERMISSIONS_LIVE · COLOR_SQL_LIVE · SHOPIFY_COLOR_SYNC_VERIFIED · ADMIN_COLOR_LIVE · STOREFRONT_COLOR_FILTER_LIVE · MARCO_OPERATIONAL**

Il titolare ha autorizzato l’uso dei crediti Lovable, il deploy, la migrazione, il collaudo su un solo prodotto e il Publish. Le sospensioni precedenti restano nella cronologia. L’accettazione formale resta aperta. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

### Registro di rilascio

Orari del 16 dicembre in UTC. In Italia si aggiunge un’ora.

| Operazione | Riscontro |
| --- | --- |
| Edge · 17:17:02–17:17:14 | Lovable Cloud ha confermato il deploy nominativo di `product-admin-api` da [`9f6a3a2f07275c9dcfc47aaa568d1811c3e8a90c`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/9f6a3a2f07275c9dcfc47aaa568d1811c3e8a90c). Il comando di deploy include solo questa funzione. Nessun deploy richiesto per `product-admin-ai`. |
| Database · entro le 17:20:26 | Migrazione [0034](https://github.com/Rosin355/your-e-commerce-blueprint/blob/9f3ca6211e62f1f4195d82caa5cb6f0c27610024/drizzle/migrations/0034_og_todo_01_colori.sql) applicata una volta. La prima richiesta ha eseguito solo letture. Lovable gestisce la transazione, quindi sono state omesse unicamente le istruzioni esterne `BEGIN;` e `COMMIT;` di [colori-apply.sql](colori-apply.sql). Confronto del testo registrato positivo, inclusi i due `SET LOCAL` e i controlli interni. |
| Verifica indipendente · 17:20:52 | MD5 di `public.admin_update_product_field` da `e128c5e43154ee9bcad2438f74452ece` a `45acd2b6a1dbe4f410959b0cf5a672cb`. RPC ricevute invariata a `f42013804f8bc26dc2d2046ed973701b`. ACL, attributi RPC, policy e RLS delle quattro tabelle controllate invariati. Trigger di sincronizzazione attivo e tre valori storici bloccati preservati. |
| Shopify · 17:25:07 e 17:25:13 | Due ricevute verificate, nell’ordine fioritura e fogliame. Entrambi i valori sono manuali, versione 1, `approved`, `published`, senza errore di sincronizzazione. |
| Publish · riscontro sul dominio dalle 17:26:32 | [`9f3ca6211e62f1f4195d82caa5cb6f0c27610024`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/9f3ca6211e62f1f4195d82caa5cb6f0c27610024) · deployment `2e943666-817a-547e-a243-35570a3ac129`. Cronologia Lovable con «Applicato colori-apply.sql» contrassegnato **Pubblicato**. Solo tre file di registrazione migrazione in più rispetto a `9f6a3a2`. Sorgenti frontend identici a `f0c8298`. Home e Admin servono `index-DG7Le4YT.js`, con `admin-operational-core-CyPPAhsz.js` e `PlantColors-Ds2cDcnR.js`. |

**Consumo agente Lovable** · 0,8 crediti per il deploy, 1,0 per il controllo della transazione e 1,2 per la migrazione con verifica. Totale 3,0 crediti secondo le tre ricevute `cost_credits`. Il totale riguarda l’agente e non include costi ordinari di hosting. Nessuna generazione Gemini. Nessuna variazione a prompt C.2, modello, budget, quote, autenticazione, checkout o ruoli.

### Autorizzazioni e collaudo reale

Le sole due righe dei grant catalogo corrispondono alle impronte nominative verificate. Titolare Admin ed Editor da 23 a 25 chiavi, Marco Editor da 28 a 30. Aggiunte solo `colore_fiore` e `colore_foglia` in coda. Tolte le due nuove chiavi, coincidono le impronte delle liste precedenti. Nessuna variazione alle altre capability. Entrambi i profili sono attivi, con `description`, `edit` e `sync`. Il controllo locale del codice distribuito con i ruoli, i grant e le definizioni rilevati conferma prima compilazione, modifica e sincronizzazione per entrambi, AI esclusa. Nessuna impersonificazione o prova personale di Marco.

1. Dal profilo del titolare nella preview collegata al backend reale, apertura del [Woodbridge da 24 cm](https://onlinegarden.it/admin/products/295f278c-e74f-4305-a35b-e3f7aa259146). Verificati SKU `OG_124436-02`, GID `gid://shopify/Product/15357626253652`, stato attivo e assenza iniziale dei due valori in Admin e Shopify. La [scheda RHS](https://www.rhs.org.uk/plants/91031/hibiscus-syriacus-woodbridge/details) conferma rosa e rosso per i fiori e verde per le foglie.
2. **Salva bozza**, riapertura dello stesso prodotto e verifica delle tre spunte. Due valori in attesa di sincronizzazione, ancora vuoti su Shopify. Riepilogo inizialmente con zero campi selezionati. Invio esplicito solo di `custom.colore_fiore` = `Rosa, Rosso` e `custom.colore_foglia` = `Verde`. Avanzamento fino al 100%, 2 su 2 verificati.
3. Rilettura indipendente Shopify Admin dei due metafield `single_line_text_field`. Invariati SKU, variante `55507140804948`, prezzo di 21,00 €, giacenza 20, titolo, descrizione, handle e stato. Nessun altro prodotto modificato. In produzione, dopo il Publish, riapertura in sola lettura della [scheda Admin](https://onlinegarden.it/admin/products/295f278c-e74f-4305-a35b-e3f7aa259146) con 11 opzioni abilitate per ciascun gruppo e due stati «Verificato su Shopify».
4. [Catalogo pubblico](https://onlinegarden.it/collections/all) con 1.194 disponibili e 153 esauriti al controllo. Rosa, Rosso e Verde presi singolarmente mostrano solo il [Woodbridge da 24 cm](https://onlinegarden.it/products/hibiscus-syriacus-woodbridge-ibisco-rosa-carminio-vaso-24cm). Rosso e Verde insieme restituiscono un solo risultato. Bianco e Verde mostrano anche Abelia Grandiflora Compacta. Bianco da solo esclude Woodbridge. Togliendo tutti i filtri tornano anche i prodotti senza colore.

### Ripristino se necessario

Sospendere gli invii e riconciliare le ricevute. Per ripristinare la UI usare il frontend [`8ca62a1`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55) senza ripristino globale. Per il database registrare una nuova migrazione inversa a partire da [colori-rollback.sql](colori-rollback.sql), con transazione gestita dallo strumento e controlli di impronta. Attesi 23 e 28 campi e MD5 iniziale. Non rieseguire la 0034. Per l’Edge invertire soltanto i sette file di `9f6a3a2` rispetto a [`f0c8298`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/f0c829891b3a1427d2cbe36697c9a64e1009a0c8) e ridistribuire nominativamente `product-admin-api`. Rimane il rischio accettato di ricostruzione da Git senza un bundle precedente certificato. Il rollback non annulla le ricevute o i due metafield reali. Un’eventuale rettifica commerciale va valutata separatamente.

## Cronologia · Import e primo blocco, superati dal rilascio

### 16 dicembre 2026 · Ripresa dopo la decisione del titolare

**IMPORT COMPLETATO · ATTIVAZIONE IN ATTESA** · Lovable ha importato i sette file di `648ab48` in `9f6a3a2`. Resta da autorizzare il consumo di crediti dell’agente Lovable per il percorso nativo di deploy e migrazione. Finché il deploy di `product-admin-api` non è confermato, la transazione SQL rimane sospesa. Nessun Publish o invio Shopify.

### Perimetro e compatibilità

Il titolare ha accettato il rischio residuo di ricostruire il pacchetto da Git senza un backup certificato del runtime. La decisione supera il vincolo di esportazione e di isolamento assoluto del primo [verbale](https://github.com/Rosin355/your-e-commerce-blueprint/commit/75856ff054408711787c3c79818c655c3f234f3f). Rimangono esclusi il deploy indiscriminato di funzioni divergenti, le modifiche a Gemini C.2, il Publish e il collaudo commerciale.

- Alle 16:28 UTC import selettivo su `codex/navbar-categorie-footer` da `648ab48970cd237fe18bd53b8a480e1a0ec2fbab` con genitore `f0c829891b3a1427d2cbe36697c9a64e1009a0c8`. [Diff verificato anche su Lovable](https://github.com/Rosin355/your-e-commerce-blueprint/commit/9f6a3a2f07275c9dcfc47aaa568d1811c3e8a90c) di sette file. Import `completed`. Nessun delta frontend, configurazione o codice diretto di `product-admin-ai`. Produzione frontend di riferimento `8ca62a16807abcba5bc264f2624419d87e9c2b55`.
- Verifica differenziale locale con Deno tra base e candidato. Esiti identici per 216 decisioni di `catalogAiAllowed`, modalità di accesso e controllo dei 24 campi precedenti con payload di esempio. Nessuna ripetizione della suite da 145 prove. `loadCatalogGrant` limita solo le due chiavi colore e `catalogMode` conserva la logica precedente. `catalogAllowed` ammette per i colori solo modifica e sincronizzazione. Le regole di validazione aggiunte riguardano le due chiavi. Invariati elenco AI editoriale, esclusioni manuali, registro SEO e tag, prompt, modello, validatore C.2, budget e quote.
- Il registro effettivo conferma entrambe le definizioni `manual_only=true`, `ai_allowed=false`, mapping diretto `custom`. Anche simulando flag permissivi le due chiavi restano escluse da `MANUAL_AI_DENYLIST`. Nessuna generazione Gemini o scrittura Shopify.

### Esecuzione e riscontri

Il pannello Cloud dopo l’import indica ancora 297 deployment di `product-admin-api` con ultimo aggiornamento 11 giorni prima. Il contatore non certifica la versione. L’import completato non attesta la distribuzione Edge. L’operazione Lovable di Publish frontend rimane esclusa.

Alle 16:30:27 UTC la RPC aveva MD5 `e128c5e43154ee9bcad2438f74452ece`. Titolare e Marco attivi con 23 e 28 chiavi rispettivamente, entrambe le chiavi colore assenti. Nessun altro profilo nel registro dei grant catalogo. ACL delle due RPC confermate, RLS attiva su quattro tabelle, trigger abilitato e tre valori storici bloccati. Gli script conservano le impronte del primo verbale.

Il connettore richiede il percorso di migrazione Lovable perché il progetto contiene `drizzle/migrations`. Prima del rilascio serve risolvere il vincolo precedente sulle richieste a consumo dell’agente. Nessuna richiesta a consumo inviata, nessuna transazione tentata. Dopo il deploy nominativo, rileggere autorizzazioni e baseline prima dell’unica applicazione prevista di [colori-apply.sql](colori-apply.sql).

### Ripristino selettivo

Sospendere gli invii e riconciliare operazioni pendenti. Se la RPC ha MD5 finale e i grant corrispondono, usare [colori-rollback.sql](colori-rollback.sql) solo previa autorizzazione, verificando il ritorno a 23 e 28 chiavi e all’MD5 iniziale. Se lo stato è incerto, leggere prima RPC e grant senza ripetere la scrittura. Se SQL è rimasto alla base, saltare il rollback dati. Per il codice invertire solo il delta dei sette file di `9f6a3a2` rispetto a `f0c8298` preservando modifiche successive. Ridistribuire nominativamente `product-admin-api` solo se necessario e autorizzato. Il sorgente Git non garantisce identità con il vecchio bundle. Nessun ripristino globale.

Il collaudo commerciale su un solo prodotto e il Publish richiedono due decisioni successive distinte. Nessuna revisione massiva prima dell’accettazione.

## Cronologia · Condizioni precedenti superate dalla decisione del titolare

**Esito** · Candidato frontend in [preview catalogo](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/collections/all) e [preview Admin](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/products), con accesso Lovable. La modifica reale dei colori per Marco è bloccata. Non iniziare la classificazione massiva finché il primo salvataggio e la sincronizzazione non sono abilitati e verificati su un prodotto autorizzato.

## Attivazione controllata del 16 dicembre 2026 · BLOCKED

Verifiche in sola lettura dalle 14:29:33 alle 14:34:50 UTC (15:29:33–15:34:50 in Italia). L’autorizzazione copre il deploy della sola `product-admin-api` e la successiva applicazione unica di `colori-apply.sql` a preflight superato. **Stop in fase 1.** Nessun import nel progetto Lovable, nessun deploy, nessuna transazione SQL tentata. Nessun rollback necessario. Nessuna modifica a prodotti, ruoli, segreti, impostazioni, budget, autenticazione o Gemini C.2. Nessun utilizzo dell’agente a pagamento.

### Riscontri

- Lovable contrassegna come pubblicato «Admin V4 in preview · avanzamento Shopify, stati editoriali e fonti», commit `8ca62a16807abcba5bc264f2624419d87e9c2b55`. Home e Admin restituiscono `index-BN31myH-.js` e il modulo `admin-operational-core-Cl0_r7Nj.js` contiene i riferimenti operativi attesi. I due successivi commit colore risultano non pubblicati. Preview `f0c829891b3a1427d2cbe36697c9a64e1009a0c8` con stato `completed`. Nessuna differenza sotto `supabase/` fra questi riferimenti.
- Branch candidato a `ea9ee80c5cc56280d65db9294a7484bea4bb998c` prima del verbale. Confermati i 7 file backend di `648ab48970cd237fe18bd53b8a480e1a0ec2fbab`. I due script coincidono byte per byte con le copie collaudate. SHA-256 di [attivazione](colori-apply.sql) `99f98c6d6e440cd23103c05b6526473d8e244fd4080fd27dfab9c58e2bdc917a` e [rollback](colori-rollback.sql) `3553ff99ed4e693d2dc8e35b04c44c0ecdda3026a6af34463c8bc7719bbae6ca`.
- Verificate le due identità tramite le impronte del candidato. Titolare attivo con Admin ed Editor e 23 campi, Marco attivo con Editor e 28 campi. Entrambi hanno `edit` e `sync`. Nessuna chiave colore attiva per alcun profilo abilitato. Due definizioni compatibili, tre righe storiche bloccate.
- Corpo installato della RPC di aggiornamento uguale a quello di preflight, MD5 `e128c5e43154ee9bcad2438f74452ece`, riconfermato alla chiusura. RPC ricevute `f42013804f8bc26dc2d2046ed973701b`. ACL delle due funzioni coerenti con il dossier. RLS attiva su grant, valori correnti, storico e registro comandi. Trigger di sincronizzazione attivo.
- Lovable Cloud → Database → Manage → Edge functions → `product-admin-api` mostra **Active**, ultimo aggiornamento «11 giorni fa», 297 deployment e 5 invocazioni riuscite su 5 nell’ora consultata. Il contatore non identifica la versione. Il log esaminato espone l’ID della funzione senza ID di deployment o impronta del pacchetto. **View code** apre il file del progetto. Il marker sorgente `admin-editor-v3-20261130` è uguale nella base e nel candidato.
- L’elenco progetti del connettore Supabase esclude il riferimento Lovable Cloud. Lettura delle funzioni negata dal connettore e dalla CLI 2.106.0 (HTTP 403). Sorgente Git disponibile a `f0c8298`, con tree `a9b73a4389732a6d9fefa1bd73f3b4f364d99a5e` per la funzione e `1c22716b11796b0fa5a57eafae801451d757f3c3` per i moduli condivisi. Impossibile attestarne la corrispondenza con il pacchetto installato e la sua configurazione.

### Condizioni originarie per riprendere (superate)

Recuperare dal gestore Lovable Cloud l’identificativo della versione attiva e il pacchetto ripristinabile di `product-admin-api` con dipendenze, entry point, import map e configurazione JWT, oppure un punto di ripristino selettivo equivalente. Occorre un percorso nativo che consenta il deploy della sola funzione. `product-admin-ai` importa direttamente `admin-catalog-approvals.ts`, `admin-catalog-policy.ts` e `admin-v2-validation.ts`. Un push automatico dei moduli condivisi al ramo collegato non garantisce il perimetro autorizzato. Escluso anche il ripristino globale del progetto.

Alla ripresa aggiornare il preflight e verificare prima il deploy nominativo. Solo a esito positivo applicare una volta la transazione. Se l’esito SQL è incerto leggere impronta e grant prima di qualsiasi altra azione. Le verifiche reali dei selettori sui profili autorizzati e sugli altri restano pendenti. Collaudo commerciale e Publish richiedono due decisioni successive distinte.

## 16 dicembre 2026 · Preparazione del candidato prima del preflight

**ADMIN_COLOR_PERMISSIONS_READY · COLOR_BACKEND_READY · COLOR_SQL_READY** indicano un candidato verificato in isolamento. Nessun permesso è stato attivato. La preview Lovable resta su `f0c829891b3a1427d2cbe36697c9a64e1009a0c8`, la produzione di riferimento su `8ca62a16807abcba5bc264f2624419d87e9c2b55`. I controlli e le ricevute V4 esistenti accettano il nuovo contratto senza modifiche frontend.

**Commit candidato** [`648ab48`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/648ab48970cd237fe18bd53b8a480e1a0ec2fbab) · `648ab48970cd237fe18bd53b8a480e1a0ec2fbab` · branch `codex/og-todo-01-colori-admin-v4`.

### Verifiche in lettura

- L’UUID del titolare coincide con l’identificativo già fissato nella RPC. Quello di Marco coincide con l’Editor nominativo della configurazione operativa con versione della policy 1. Entrambi gli account Auth risultano attivi. Il titolare è Admin ed Editor con 23 chiavi, Marco Editor con 28. Entrambi hanno già `edit` e `sync`. Nessuno ha le due chiavi colore. Restano protette le tre righe storiche bloccate.
- Le impronte SHA-256 degli identificativi limitano la selezione ai due account verificati. L’Edge filtra le chiavi del grant caricato lato server. La transazione richiede due corrispondenze distinte e aggiunge esattamente due chiavi a ciascun array. Nessun nuovo ruolo, ampliamento su altri campi, intervento sulle quote, modifica RLS o concessione di EXECUTE.
- Corpo installato di `public.admin_update_product_field(uuid,text,uuid,text,jsonb,integer,text,text,text)` con MD5 `e128c5e43154ee9bcad2438f74452ece`, coincidente con il dossier. MD5 atteso dopo l’applicazione `45acd2b6a1dbe4f410959b0cf5a672cb`. Sono impronte di controllo delle versioni. Il candidato usa il DDL installato e inserisce due blocchi mirati, uno prima del percorso di creazione e uno dopo il lock della riga esistente. Rifiuta una base diversa. Firma, attributi, ACL, concorrenza, storico e log delle operazioni restano sul percorso attuale.
- La RPC per le ricevute `admin_complete_product_field_sync` ha già il controllo di sincronizzazione per Editor autorizzati. MD5 `f42013804f8bc26dc2d2046ed973701b`. Entrambe le RPC risultano eseguibili da `service_role` e chiuse ad `anon` e `authenticated`. Il trigger attivo `trg_pcv_mark_pending_shopify_sync` imposta `pending_publish` dopo la modifica manuale. Questi oggetti restano invariati.

### Delta applicativo

Solo sette file in `supabase/functions`. La linea dedicata conserva anche test e script SQL di riferimento, esclusi dalle migrazioni automatiche.

| File | Funzione |
| --- | --- |
| `_shared/admin-plant-colors.ts` | Impronte dei due profili, 11 colori, rappresentazione canonica e protezioni dei dati esistenti |
| `_shared/admin-catalog-policy.ts` | Due chiavi aggiunte al perimetro di modifica e sincronizzazione |
| `_shared/admin-catalog-approvals.ts` | Grant effettivo, conferma, verifica SKU e famiglia, confronto remoto anche alla modifica successiva, blocco delle ripetizioni incerte |
| `_shared/admin-v2-validation.ts` | Validazione server, prima scrittura a versione zero, rifiuto di cancellazioni, lock e dati storici fuori palette |
| `product-admin-api/capabilities.ts` | Modifica solo per prodotto attivo e ambito esplicito, con `manual_only=true` e `ai_allowed=false` |
| `product-admin-api/index.ts` | Controlli del comando, hash opaco e ammissione alla sincronizzazione |
| `_shared/admin-v2-shopify-field-sync.ts` | Verifica definizione, tipo e accesso, confronto atomico, rilettura e ricevuta |

La conferma di **Salva bozza** approva il valore manuale nel catalogo interno. **Aggiorna Shopify** richiede una conferma distinta. L’hash del colore include GID, SKU, chiave, valore e `compareDigest`. La scrittura condizionale di un campo assente usa `compareDigest: null`. Per un campo presente serve il digest corrente. Nessuna conversione automatica del pregresso. Nessun intervento su `product-admin-ai`, varianti o definizioni Shopify.

### Collaudo del candidato

| Prova | Risultato |
| --- | --- |
| Node offline | 135 superate, incluse tutte le 2.047 combinazioni non vuote della palette e i casi non canonici |
| HTTP sul vero handler con Auth, database e Shopify simulati | 4 superate. Titolare ed Editor, creazione, modifica, riapertura, invio dei due campi, vincoli nominativi, hash, SKU, rifiuto dello storico e rilettura discordante |
| Playwright locale | 6 superate a 390 e 1280 px per i colori, inclusi profilo non abilitato, conflitto e risultato parziale |
| PostgreSQL 16.15 isolato | Applicazione, mancata corrispondenza di un profilo, rifiuto della seconda applicazione, creazione, replay, modifica, concorrenza su due connessioni, lock, storico, ricevute, log, rollback e conservazione di un permesso aggiunto dopo l’applicazione |
| Deno check, TypeScript, build V4 | Superati. Vite segnala bundle oltre 500 kB |
| Deno lint | 4 rilievi preesistenti rispetto ai 5 sulla stessa base. Due import URL e due import inutilizzati. Nessun nuovo rilievo |

Il test PostgreSQL verifica prima le impronte del corpo di partenza e del risultato. Poi sostituisce le identità con UUID sintetici e adegua le relative impronte soltanto nella copia di prova. Usa uno schema minimo locale, le due RPC e la funzione trigger esportate in lettura. Non prova RLS in produzione. Per ripetere il collaudo, fornire fuori dal repository tre file di solo DDL da `pg_get_functiondef` nell’ordine indicato. Lo script avvia un cluster temporaneo su socket privato senza TCP.

```sh
python3 scripts/tests/admin-colors-postgres.py "$DDL_UPDATE" "$DDL_SYNC" "$DDL_TRIGGER"
deno check --no-lock supabase/functions/product-admin-api/index.ts
node --require ./ci/offline-network.cjs --import tsx --test --test-name-pattern=OG-TODO-01 scripts/tests/admin-canary-handler.test.ts
VITE_MARCO_EDITOR_ENABLED=true npm run test:editor-browser -- marco-v4.spec.ts -g 'Colori V4'
```

### Sequenza originaria di rilascio (storico)

1. Ricontrollare SHA, ACL, identificativi, definizioni e impronte. Conservare il DDL e i due elenchi di chiavi iniziali in un archivio operativo riservato. In caso di differenze fermarsi e riconciliare il delta.
2. Dopo il superamento del preflight eseguire l’import dei soli sette file del commit candidato e il deploy nominativo di **product-admin-api** con le sue dipendenze condivise. Nessun merge integrale, nessuna richiesta all’agente Lovable e nessun rilascio di Gemini C.2. Prima dell’attivazione SQL i due campi devono restare disabilitati.
3. Solo dopo aver attestato il deploy eseguire una sola transazione [colori-apply.sql](colori-apply.sql) sul database del progetto. Leggere nuovamente le due chiavi per profilo, i permessi invariati, l’MD5 finale e i lock. Verificare in preview la disponibilità per i due profili e il diniego per gli altri. Riaprire le schede per rigenerare gli hash.
4. Autorizzare separatamente il collaudo su un singolo prodotto identificato, con i valori concordati. Salvare, riaprire, verificare gli unici due campi in riepilogo, confermare l’invio reale, controllare ricevute e rilettura in Admin, Shopify e filtro del catalogo. In caso di errore parziale sospendere gli invii e riconciliare il campo interessato.
5. Solo dopo l’accettazione e un consenso distinto al Publish, verificare la revisione frontend da pubblicare. Nessuna revisione massiva prima del collaudo reale di Marco.

### Rollback del backend

Sospendere gli invii e riconciliare operazioni pendenti. Se la transazione non è stata applicata, ripristinare soltanto il pacchetto precedente di `product-admin-api`. Altrimenti usare prima [colori-rollback.sql](colori-rollback.sql) con autorizzazione. La transazione controlla l’MD5 candidato, rimuove le due sole chiavi dai due profili e ripristina il corpo originario controllandone l’impronta. Una divergenza interrompe il ripristino. Ridistribuire poi il solo pacchetto Edge precedente preservando le configurazioni. Verificare i permessi e la sola lettura. Lo storico e i dati salvati rimangono disponibili. Un’eventuale rettifica di valori già inviati a Shopify richiede una decisione separata.

## Revisioni e confini della fase frontend

- Produzione [`8ca62a16807abcba5bc264f2624419d87e9c2b55`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55). La cronologia di rilascio corrisponde agli asset pubblici della home e dell’Admin. Il 16 dicembre alle 13:55 UTC gli asset erano ancora `index-BN31myH-.js` e `admin-operational-core-Cl0_r7Nj.js`, con avanzamento Shopify, fasi e preparazione delle informazioni AI.
- Branch `codex/og-todo-01-colori-admin-v4` con [applicazione e test](https://github.com/Rosin355/your-e-commerce-blueprint/commit/ba4a137314d951f3f57799a4381f826bbfffdabf) e [correzione di spaziatura](https://github.com/Rosin355/your-e-commerce-blueprint/commit/6eab3cd2ac2b8b4d654c23a6fdd2e470b32c7359). I test e il verbale restano sul branch dedicato.
- Lovable `codex/navbar-categorie-footer` · [primo import](https://github.com/Rosin355/your-e-commerce-blueprint/commit/381010189d67cff7c280833ce25f91d190c7a6a3) e [preview finale](https://github.com/Rosin355/your-e-commerce-blueprint/commit/f0c829891b3a1427d2cbe36697c9a64e1009a0c8) `f0c829891b3a1427d2cbe36697c9a64e1009a0c8`. Lovable indica progetto `ready` e revisione `completed`. Il [delta completo](https://github.com/Rosin355/your-e-commerce-blueprint/compare/8ca62a16807abcba5bc264f2624419d87e9c2b55...f0c829891b3a1427d2cbe36697c9a64e1009a0c8) riguarda 11 file sotto `src`. Import selettivo sopra la produzione, conservando `previewAuthStorage.ts`. Git tree di `src` uguale a `529b7a151409873cc2bbd68b8dc1979538a05c21`. Confrontati 401 file tracciati in `src` e `supabase/functions` con la copia testata.
- Nessun Publish, deploy Edge, migrazione, modifica ai permessi o ai prodotti, richiesta all’agente Lovable o generazione Gemini. C.2 `marco-validator-v2-c2-rc1-20261214` resta il backend già documentato. Non è stato invocato per il collaudo. Nessuna modifica a SKU, prezzi, inventario, varianti, fotografie, checkout o autenticazione.

## Verifica Shopify e contratto dati

| Campo manuale Admin | Metafield Shopify PRODUCT | Lettura Storefront | Uso |
| --- | --- | --- | --- |
| Colore della fioritura · `colore_fiore` | `custom.colore_fiore` | `flowerColor` | Catalogo e categoria |
| Colore del fogliame · `colore_foglia` | `custom.colore_foglia` | `leafColor` | Catalogo e categoria |

Entrambe le definizioni sono `single_line_text_field`, con accesso Storefront `PUBLIC_READ` e senza convalide aggiuntive. Il registro Admin usa testo, `manual_only=true`, `ai_allowed=false`. Si scrive un solo valore testuale per campo, ad esempio `Bianco, Rosa`, deduplicato nell’ordine della palette. Il lettore ignora maiuscole e spazi esterni e riconosce i separatori virgola, punto e virgola e barra verticale. Il confronto richiede un nome intero. I testi storici fuori palette sono protetti. Nessuna deduzione da nome, descrizione, AI o variante.

`shopify.flower-color` e `shopify.foliage-color` sono liste di riferimenti a metaoggetti di definizioni diverse. Restano separati. Nessun doppio invio, nuovo metafield o nuova tabella. I colori sono dati di prodotto e il filtro usa l’unione dei due campi. Un prodotto conta una sola volta per colore. La PDP e il formato acquistabile restano invariati.

Le definizioni PRODUCT sono state lette tramite [Admin GraphQL](https://shopify.dev/docs/api/admin-graphql/latest/queries/metafieldDefinitions). Nel campione iniziale dei primi 100 prodotti Admin i quattro campi erano assenti. Il campione non misura l’intero negozio. Le due query [Storefront per i metafield](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/metafields) sono state verificate anche in sola lettura su catalogo e categoria Rose. La validazione statica Storefront è stata svolta sullo schema 2026-10, dato che il validatore non esponeva il fallback 2025-07 del progetto. Avviso preesistente su `ProductOption.values`. Versioni API invariate.

Tra 1.347 prodotti visibili risultano due valori fiore e due valori foglia. Solo «bianco» è un nome della palette. «rosso porpora», «verde intenso» e una descrizione stagionale del fogliame restano invariati. In Chrome sulla preview `3810101`, 1.194 disponibili e 153 esauriti, **Bianco 1** seleziona esclusivamente **Abelia Grandiflora Compacta**. La deselezione ripristina il catalogo. Il successivo delta riguarda solo la separazione di due classi CSS nel filtro.

## Comportamento e rischi

- Admin · Due palette indipendenti di 11 colori. Gli interventi manuali confluiscono in **Salva bozza** con conferma esplicita e `update_field` su catalogo interno. La revisione botanica rimane separata. Il solo colore non richiede generazione o salvataggio di testi. Versione, hash Shopify e identità del prodotto sono controllati. Dopo ogni salvataggio si rilegge il campo. Le operazioni sono sequenziali e un errore sul secondo campo non annulla il primo.
- **Aggiorna Shopify** riprende il riepilogo V4 per i soli cambiamenti autorizzati, approvati e di origine manuale per i colori. Barra e ricevute indicano la verifica campo per campo. Un errore richiede di verificare lo storico prima di riprovare. Nessuna cancellazione automatica, conversione di valori storici o assegnazione AI.
- Catalogo · Il filtro Formato è stato rimosso dalla sola UI del catalogo. Almeno un colore selezionato deve comparire in almeno uno dei due campi. Ricerca, disponibilità e prezzo restringono il perimetro dei conteggi. L’ordinamento e la paginazione agiscono sui risultati. Senza selezione tutti i prodotti restano reperibili. Solo i colori presenti sono proposti, mantenendo deselezionabili quelli attivi anche a zero.
- Categorie · Prime schede subito disponibili, pagine successive lette per cursore in background con deduplicazione per ID. Conteggi completi prima dell’attivazione del filtro. Il caricamento completo aumenta le richieste nelle categorie grandi. Un errore di rete consente di riprovare senza presentare conteggi parziali.

## Rilievi iniziali della fase frontend, prima del candidato backend

1. Il registro `product_field_definitions` contiene già le due definizioni botaniche editabili e pubblicabili. In `admin_catalog_capabilities` nessuno dei due profili catalogo abilitati include le due chiavi in `field_keys`. Anche `CLIENT_FIELD_KEYS` in `_shared/admin-catalog-policy.ts` le esclude. Il solo grant non risolve il blocco.
2. Per abilitare la prima compilazione serve autorizzare separatamente un intervento su `product-admin-api`. Limitare la policy di modifica e sincronizzazione alle due chiavi per i profili autorizzati. Allineare `capabilities.ts` e `_shared/admin-v2-validation.ts` alla creazione manuale con versione iniziale zero, mapping esatto e controllo dei colori lato server. Tenere disabilitati i percorsi AI.
3. Allineare con autorizzazione distinta la funzione SQL `public.admin_update_product_field`. Il corpo letto ha MD5 `e128c5e43154ee9bcad2438f74452ece`. La lista `v_pdp_keys` non comprende le due chiavi. Verificare nuovamente la versione prima di intervenire. Conservare controlli nominativi, permessi, versione, lock e tracciabilità. Le tre righe locali storiche risultano protette. Nessuno sblocco automatico.
4. Abilitare solo i profili indicati dal titolare per queste due chiavi, senza estendere i ruoli generali. Dopo autorizzazione specifica, verificare su un solo prodotto concordato salvataggio, riapertura, invio, ricevute, rilettura Shopify e reperibilità nel catalogo. Verificare il rifiuto per un profilo non abilitato. L’accettazione finale di Marco resta distinta.

## Test e schermate

| Verifica | Esito |
| --- | --- |
| Typecheck e build con configurazione locale V4 | Superati. Avviso Vite per bundle sopra 500 kB |
| ESLint sugli 11 file | 0 errori, 3 avvisi già presenti in MarcoBotanicalEditor |
| Node offline | 94 superati, inclusi mapping con resolver e serializzatore Edge, dati storici, origine manuale e protezioni |
| Playwright locale | 41 superati. Fixture isolate per Admin V4, catalogo e categorie |
| Colori Admin | 390 e 1280 px. Salvataggio, riapertura, ricevute, sola lettura, conflitto e arresto al 50% su rilettura discorde |
| Catalogo | 390, 768, 1280 e 1440 px. Tastiera, selezione multipla, ricerca, disponibilità, ordinamento, paginazione e ripristino |
| Categoria | 390 e 1280 px. Ricerca di colore presente solo nella seconda pagina |

Le 11 schermate sono acquisizioni Playwright con dati simulati del candidato finale. Le ricevute non documentano invii reali. [Impronte SHA-256](SHA256SUMS).

| Vista | Mobile | Desktop | Altre larghezze |
| --- | --- | --- | --- |
| Admin | [390](screenshots/admin-colori-390.png) | [1280](screenshots/admin-colori-1280.png) | [Sola lettura](screenshots/admin-lettura-1280.png) |
| Ricevute | [390](screenshots/ricevuta-colori-390.png) | [1280](screenshots/ricevuta-colori-1280.png) | — |
| Catalogo | [390](screenshots/catalogo-390.png) | [1280](screenshots/catalogo-1280.png) | [768](screenshots/catalogo-768.png) · [1440](screenshots/catalogo-1440.png) |
| Categoria | [390](screenshots/categoria-390.png) | [1280](screenshots/categoria-1280.png) | — |

## Rollback della sola interfaccia

Sulla linea preview invertire prima `f0c8298` e poi `3810101` con commit di revert. Preservare eventuali interventi successivi e confrontare gli 11 file con `8ca62a1`. Nessun ripristino dati, grant o Edge. La produzione è rimasta sulla revisione precedente. Biblioteca botanica e refactoring generale rimangono sviluppi futuri.

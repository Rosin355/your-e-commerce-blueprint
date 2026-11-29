## Elenco condivisibile e prova dei 1113 redirect - 29 novembre 2026

**File per cliente, developer e designer:** [PROVA-REDIRECT-1113-2026-11-29.csv](PROVA-REDIRECT-1113-2026-11-29.csv). Il CSV e' composto da **1113 righe**, una per ogni vecchio path APPROVED; include due link storici (apex + www), link Shopify canonico, slug, categoria, stato HTTP **301 PASS** per ciascun host, esito confronto Location e UTM, data ed evidenza aggregata. Il risultato e' quello dell'esecuzione automatizzata **2226/2226 PASS, ERRORI 0** riferita dal titolare. L'esito e' una ricevuta storica della verifica, non un monitoraggio continuo o garanzia di comportamento futuro. Il CSV usa UTF-8 con BOM e `;` per compatibilita' Excel italiano. Non contiene informazioni sui clienti, ne' righe REVIEW/BLOCKED.

**Conferma Admin clienti separata:** il fascicolo `refs/pull/84/head`, `docs/migration/admin-clienti-operativo/GATE-FINALE.md`, attesta nella sua ultima verifica 0 clienti WooCommerce importati, route staff storico non pubblicata (404), schema archivio assente e nessuna promozione Admin globale di Marco. I permessi del catalogo Admin V2, gia' operativi, non equivalgono ad accesso alla nuova sezione **Clienti storici**. La documentazione di PR #84 resta proposta locale/draft e richiede approvazione privacy, validazione backup, migrazione compatibile Lovable Cloud, import controllato, permessi e Publish. Confermare lo stato live prima di ogni successiva dichiarazione di attivazione. Nessun account cliente Shopify viene creato come effetto dell'archivio.

## 29 novembre 2026 - FULL live: 1113/1113 redirect approvati HTTP PASS

**Evidenza di rilascio Cloudflare condivisa dal titolare, 29 novembre 2026 (screenshot Production > Deployments, circa 14:41 Europe/Rome):**
- Worker esistente `onlinegarden-301-redirects`; nel riquadro **Active deployment** compare la **versione FULL `3e0b4aff`**, descritta `Online Garden - FULL 1113 redirect 301`, distribuita circa 6 minuti prima dello screenshot.
- Candidata FULL contrassegnata **Ready** e con indicatore blu di deployment nella lista. **Versione precedente `d46dd342`** (lotto 1000) disponibile quale rollback; mantenere in privato ID versione completo, senza dedurlo dal prefisso.
- Analytics del riquadro: `Traffic % 0%`, `Requests/sec 0`, `No data`, error rate `0%`, marker visivo `100%`. **Non equiparare l'assenza di analytics a un guasto o a una prova della percentuale realmente servita**; l'attribuzione della versione corrente e' attestata dalla sezione Active deployment, la funzionalita' dai test HTTP.

**Evidenza indipendente primo hop fornita dal titolare dopo la promozione: `RISULTATO: 2226/2226 PASS`, `ERRORI: 0`.** Il test automatico da `full/mapping.json` ha verificato tutti **1.113 percorsi APPROVED × 2 host**: GET HTTPS senza seguire redirect, status esatto **301**, header Location esattamente uguale alla PDP Shopify attesa con parametro `utm_source=test301` conservato. Copertura del **100% dei soli mapping approvati**. Lotti storici cumulativi 50, 250, 500, 1000 anch'essi superati. **Non** affermare che tutte le URL WooCommerce storiche siano mappate: nel registro ci sono **72 REVIEW e 225 BLOCKED**, esclusi deliberatamente per sicurezza semantica.

**Stato di consegna del sottoprogetto:** `SEO_301_APPROVED_FULL_LIVE_HTTP_PASS`. Il **rilascio dei 301 approvati e' tecnicamente completato rispetto al comportamento HTTP e al deployment attivo**. **La chiusura operativa totale del sottoprogetto resta subordinata ai smoke test storefront post-release:** homepage; catalogo/ricerca; almeno una PDP con corretto rendering; Customer Accounts login; carrello; apertura checkout Shopify senza creare ordini; un path `/prodotto/` inesistente che non deve reindirizzare a un prodotto arbitrario. Monitorare 5xx ed eventuali segnalazioni Search Console. Il test precedente di path inesistente ha mostrato **HTTP 200 da Lovable** (potenziale soft-404, issue SEO separata). Le due route generali apex/www restano da mantenere invarianti, con fallback `Fail open (proceed)`.

**Rollback in caso di regressioni commerciali o errore nei 301:** da Cloudflare Workers > Deployments, promuovere **`d46dd342`** al 100% (dopo aver verificato versione corrente); non eliminare route generali; verificare le vecchie URL di Rosa Jasmina e Agave su apex/www, unknown-path e checkout. Rollback riporta ai 1.000 mapping precedenti, quindi gli ultimi 113 non risponderebbero piu' con 301 diretto: registrare l'incidente. I client possono avere cache permanenti di 301, purche' l'attuale Worker emetta `Cache-Control: no-store`.

**Per cliente:** sono operative e verificate 1.113 corrispondenze storiche approvate verso Shopify; il lavoro non implica ancora recupero immediato di posizionamento SEO, da osservare nei report di Search Console. **Per designer:** utilizzare nelle nuove pagine, campagne e materiali solo gli URL canonici Shopify dei mapping APPROVED, mai REVIEW/BLOCKED. **Per developer:** preservare i due trigger `/prodotto/*`, la lista d'esclusione e il gate del mapping APPROVED; monitorare soft-404 e regressioni checkout.

**Governance:** nessuna modifica diretta a Shopify/DNS/Cloudflare dal connector ChatGPT; i cambi di release sono stati eseguiti dal titolare nel Dashboard. Accettazione `PENDING_CLIENT_ACCEPTANCE`, SAL progetto complessivo **57,75%** invariato: non confondere con la copertura SEO 100%.

## 29 novembre 2026 - FULL 1113: test HTTP 2226/2226 PASS

**Evidenza del titolare, 29 novembre 2026:** dopo la procedura di rilascio finale della versione candidata Cloudflare Worker `3e0b4aff` (Online Garden - FULL 1113 redirect 301), l'esecuzione del test automatico Node usando `full/mapping.json` del pacchetto già verificato per SHA-256 ha restituito esattamente:

```text
RISULTATO: 2226/2226 PASS
ERRORI: 0
```

Il controllo, eseguito sul pubblico, copre **1.113 vecchi percorsi approvati × 2 host (`onlinegarden.it`, `www.onlinegarden.it`)**. Per ogni GET HTTPS con `redirect:'manual'` e `?utm_source=test301`, verifica **HTTP 301** e **Location corrispondente esattamente alla destinazione Shopify dichiarata nel mapping**, con UTM conservato. La copertura HTTP delle **1.113 corrispondenze APPROVED e' completa (100%)**. NON interpretare le 2.226 risposte come 2.226 mapping unici.

**Gate tecnici prima del verbale di chiusura:**
1. Acquisire schermata Cloudflare Deployments con **`3e0b4aff` in Active deployment**, verificarne la configurazione (la colonna analytics `0%`/No data e' stata mostrata anche con verifiche HTTP positive: non confonderla con il rollout configurato; leggere anche View rollout history). Conservare privatamente l'ID completo per eventuali rollback.
2. Smoke test browser reale di homepage, catalogo/ricerca, PDP esistente, login Customer Accounts, carrello e apertura checkout Shopify **senza creare ordini**; verificare che le due route generali `onlinegarden.it/prodotto/*` e `www.onlinegarden.it/prodotto/*` restino associate al Worker senza modifiche inattese.
3. Controllo negativo: un `/prodotto/` sconosciuto non deve ricevere redirect verso una PDP arbitraria; gia' osservato HTTP 200 dal fallback SPA di Lovable su apex, possibile **soft-404 SEO** da gestire separatamente (con corretti status/canonical/noindex). Da `www` l'eventuale primo 301 puo' essere soltanto canonicalizzazione allo stesso percorso apex.
4. Monitorare il Worker, errori 5xx, Google Search Console e SEO. Al verificarsi di regressioni del negozio o redirect errati, sospendere e **rollback alla precedente versione verificata `d46dd342` (lotto 1.000)**, mantenendo le route invarianti; ripetere i controlli pilota e negativi.

**Conclusione circoscritta:** prova funzionale HTTP dei **1.113 redirect approvati completata**. Non dichiarare chiusa la migrazione e-commerce, l'accettazione cliente o tutte le URL storiche: il registro conserva **72 in REVIEW** e **225 BLOCKED** (297 non inclusi), il test completo del negozio post-release e l'ID di deployment FULL vanno ancora acquisiti. Stato `PENDING_CLIENT_ACCEPTANCE`, **SAL generale 57,75% invariato**, diverso dal 100% di copertura dei test SEO approvati.

## 29 novembre 2026 - FULL 1113 salvato, versione Ready non promossa

**Screenshot del titolare** (Cloudflare Workers & Pages > `onlinegarden-301-redirects` > Production > Deployments, 29/11/2026 ~14:30): candidata **`3e0b4aff`**, descritta `Online Garden - FULL 1113 redirect 301`, presente come **Ready** nella lista versioni; **Active deployment resta `d46dd342` (lotto 1000)**. La sezione analytics mostra ancora `0%`, `0 req/sec`, `No data`, mentre il test live del titolare sul lotto 1000 ha restituito **2000/2000 PASS, ERRORI 0**. Lo screenshot non prova che la candidata FULL sia attiva.

**Gate di promozione:** dal menu `...` della riga `3e0b4aff`, `Promote version`. Nel modal accertare `Current deployed d46dd342` -> `Promoting to 100% 3e0b4aff`, poi confermare. Conservare `d46dd342` per rollback e non cambiare route, DNS o checkout. **Dopo la promozione** verificare che `3e0b4aff` sia mostrata in Active deployment, quindi eseguire test cumulativo `full/mapping.json` per **1113 path × 2 host = 2226 controlli**: GET manual-redirect, `?utm_source=test301`, HTTP 301 e `Location` esatta con UTM. Atteso **2226/2226 PASS e 0 errori**. Aggiungere regressioni su origine (home, catalogo, PDP, login, carrello, checkout senza ordine) e URL fuori mappa, monitorare 5xx. Se errori, rollback a `d46dd342`. Rischio soft-404 origine su URL inesistente resta separato.

**Stato attuale certo:** 1000/1113 path testati, candidata FULL salvata e ancora non distribuita; `PENDING_CLIENT_ACCEPTANCE`, SAL progetto 57,75%. Non marcare full come rilasciato fino all'evidenza post-deployment.

## 29 novembre 2026 - Lotto cumulativo 1000, 2000/2000 PASS

**Evidenza riferita dal titolare dopo la procedura di promozione del candidato `d46dd342` (Online Garden - Lotto 1000 redirect 301):** il controllo automatico Node eseguito dal pacchetto verificato SHA-256, usando `1000/mapping.json`, per entrambi i domini `onlinegarden.it` e `www.onlinegarden.it`, con GET `redirect:'manual'` e `utm_source=test301`, restituisce esattamente **`RISULTATO: 2000/2000 PASS` e `ERRORI: 0`**. Il controllo riguarda 1000 percorsi univoci x due host; per ciascuna risposta richiede HTTP 301 e `Location` esattamente uguale alla destinazione prevista, UTM incluso. L'output non identifica da solo l'UUID servito: raccogliere ancora schermata in Deployments con `d46dd342` nell'Active deployment prima di promuovere il lotto successivo.

**Avanzamento SEO verificato:** 1000/1113 redirect approvati (~89,8%); **113 ancora da aggiungere**. Questo dato e' distinto dal SAL progetto complessivo, che resta 57,75%, e dall'accettazione cliente `PENDING_CLIENT_ACCEPTANCE`. Rischio soft-404 di un URL non mappato sull'apex ancora aperto; non confonderlo con fallimento dei redirect.

**Gate di completamento FULL 1113:**
1. Verificare in Cloudflare Deployments che `d46dd342` sia il deployment attivo (pannello analytics puo' mostrare 0% campionato con 0 req/sec), conservare versione completa per rollback; smoke test di homepage, catalogo, PDP, login e carrello, oltre a apertura checkout senza ordine.
2. Nel Worker **esistente** aprire Edit code, sostituire il contenuto con `full/worker.mjs` del pacchetto gia' verificato; scegliere **Save**, NON Deploy, e descrivere `Online Garden - Lotto FULL 1113 redirect 301`. Non alterare route generali apex/www, DNS, SSL, origine, Shopify.
3. In Deployments verificare candidata FULL **Ready** e `d46dd342` ancora in Active deployment. Dal menu `...` sulla candidata usare **Promote version**, verificando in modal `Current d46dd342 -> New FULL @100%`, quindi confermare. Con le route gia' generali, questo rendera' subito live gli altri 113 mapping.
4. Verificare il nuovo Active deployment e testare **tutti** i mapping da `full/mapping.json` su due host usando GET `redirect:'manual'` con `utm_source=test301`, status 301 e Location uguale alla destinazione attesa + UTM; risultato previsto **2226/2226 PASS, ERRORI: 0**. Aggiungere regressioni su path inesistente, PDP 200/canonical, home, catalogo, account, carrello e checkout senza acquisto. Se errore: ripromuovere `d46dd342` al 100%, lasciando route invariate; analizzare le anomalie e NON dichiarare completato.
5. Solo dopo il PASS completo e la validazione negozio, aggiornare README, registro change, report cliente e stato SEO da 'in rollout' a '1113 redirect tecnicamente rilasciati'; **non** cambiare stato accettazione personale di Marco senza conferma esplicita.

**Stato attuale:** test HTTP di 1000 mapping concluso, versione FULL **non ancora salvata ne' promossa** sulla base delle prove fornite.

## 29 novembre 2026 - Candidato 1000 salvato, attivazione da verificare

**Evidenza visuale del titolare**, Cloudflare Workers & Pages > `onlinegarden-301-redirects` > Production > Deployments, screenshot 29/11/2026 ~14:22: il candidato `d46dd342`, descritto `Online Garden - Lotto 1000 redirect 301`, compare **Ready** in cima all'elenco delle versioni. La sezione **Active deployment** indica ancora la precedente versione `d39cf558` (lotto 500); nella stessa sezione `Traffic %` e' visualizzato `0%`, `0 req/sec`, `0 ms`, grafico `No data`, e marcatore grafico `100%`. Questi ultimi dati non consentono di dedurre il traffico effettivo, mentre il test HTTP precedente su `500/mapping.json` era **1000/1000 PASS**. Non segnare il lotto 1000 live sulla base del solo salvataggio.

**Gate di promozione 1000**: dopo smoke test storefront, aprire i tre puntini **della versione `d46dd342`**, scegliere `Promote version`, verificare in modal `Current deployed version: d39cf558` e `Promoting to 100%: d46dd342`, poi confermare. Conservare `d39cf558` come rollback, senza modificare DNS, route generali `/prodotto/*`, Shopify o altri Worker. La promozione e' un cambio di produzione immediato per altri 500 mapping.

**Post change:** controllare in Deployments che `d46dd342` compaia nel riquadro Active deployment, quindi usare il pacchetto con impronte verificate per collaudare `1000/mapping.json`: **1000 path × 2 host = 2000** GET con `redirect:'manual'`, `utm_source=test301`, status 301, Location esattamente la URL Shopify attesa con UTM. Atteso **RISULTATO: 2000/2000 PASS, ERRORI: 0**. Inoltre smoke test home/catalogo/PDP/account/carrello/checkout (senza eseguire ordini) e pass-through su un percorso storico non mappato. Se errori o regressioni, bloccare rollout e promuovere di nuovo `d39cf558` al 100%, mantenendo route invariate.

**Stato verificato al momento dello screenshot:** 500/1113 mapping testati in produzione, 1000 solo salvato Ready; `PENDING_CLIENT_ACCEPTANCE`, SAL progetto 57,75%.

## 29 novembre 2026 - Lotto cumulativo 500: 1000/1000 PASS

**Evidenza comunicata dal titolare nel Terminale (29/11/2026):** dopo la procedura di promozione prevista per la candidata `d39cf558` (`Online Garden - Lotto 500 redirect 301`), il test Node deterministico su `500/mapping.json` e sui due domini `onlinegarden.it` e `www.onlinegarden.it`, con GET `redirect: 'manual'` e query `utm_source=test301`, ha restituito esattamente `RISULTATO: 1000/1000 PASS` e `ERRORI: 0`. Il test copre 500 percorsi distinti × due host, controllando status **301** e header `Location` esatto verso la PDP Shopify con UTM conservato. Il risultato e' forte evidenza del comportamento pubblico del lotto da 500, ma **non sostituisce lo screenshot Deployments** per attestare quale ID versione riceva il 100% del traffico.

**Stato SEO:** 500 dei 1.113 mapping APPROVED verificati sul pubblico (44,9%); rimangono **613** mapping approvati non ancora testati live nel lotto cumulativo successivo. Le risposte dei redirect non sono un test esaustivo di checkout, login, stato Cloudflare o validita' semantica delle PDP.

**Gate prima del lotto 1.000:** (1) in Cloudflare Deployments verificare che `d39cf558` sia il deployment attivo e leggere `View rollout history` se il pannello continua a mostrare 0%/No data; conservare ID completo della versione corrente per rollback; (2) smoke test manuale home, catalogo, PDP, login, carrello e apertura checkout senza ordini; (3) sul Worker **esistente** caricare il file `1000/worker.mjs` dallo ZIP con SHA256 verificato, selezionare **Save** (non Deploy), etichetta `Online Garden - Lotto 1000 redirect 301`; (4) verificare in Deployments che il candidato sia **Ready** e la baseline 500 rimanga in uso; (5) promuovere l'esatta nuova versione al **100%** senza modificare le route generali. Il change rende subito disponibili fino a 1.000 mapping cumulativi.

**Post-change 1.000:** testare `1000/mapping.json` sui due host con GET manual-redirect, query UTM e confronto Location: attesi **2.000/2.000 PASS, ERRORI 0**; ripetere URL ignoto senza PDP arbitraria, homepage/catalogo/PDP/account/carrello/checkout. Se fallimento, tornare alla versione confermata da 500, `d39cf558`, senza rimuovere le route generali. La soft-404 per path inesistenti passato a Lovable rimane issue SEO separata.

**Stato progetto:** `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75% invariato (non confondere % SEO con SAL generale).

## 29 novembre 2026 - Versione 500 salvata in Cloudflare (Ready, non live)

**Evidenza screenshot titolare** (Cloudflare > Workers & Pages > `onlinegarden-301-redirects` > Production > Deployments, 29 novembre 2026 circa 14:15): nuova versione **`d39cf558`**, descrizione `Online Garden - Lotto 500 redirect 301`, stato **Ready**, caricata circa 21 secondi prima dello screenshot. La versione mostrata nella sezione **Active deployment** resta **`74848026`** lotto 250, con la visualizzazione `Traffic % 0%`, `0 req/sec`, `No data`. Questo screenshot **non comprova la promozione del lotto 500**. Le precedenti versioni `d75968a0`, `7d009cbd`, `c1232c3b` restano nell'elenco.

**Gate:** confermare che il negozio (home/catalogo/PDP/carrello) funzioni; dal menu `...` **sulla versione `d39cf558`**, scegliere `Promote version` e controllare nella finestra **Current `74848026` -> Promoting to 100% `d39cf558`** prima di confermare. Non toccare le route generali sui due host né DNS/SSL/origine. La promozione espone immediatamente 500 mapping cumulativi; conservare `74848026` come rollback.

**Post-change da attestare:** versione `d39cf558` in Active deployment; test automatico `500/mapping.json` sui due host con GET manual-redirect e UTM: attesi **1.000/1.000 PASS**, `ERRORI: 0`, Location esatta; più prova pass-through su path sconosciuto e controlli negozio. In caso di errore sospendere e ripristinare `74848026`. La visualizzazione `0%` e `No data` in dashboard va monitorata e confrontata con `View rollout history`, senza confonderla con l'effettiva correttezza delle risposte HTTP.

**Stato certo attuale:** lotto 250 verificato con 500/500 risposte HTTP corrette; candidato 500 salvato ma non ancora attestato live. Accettazione `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75%.

## 29 novembre 2026 - Screenshot 250 con 0% osservato, 100% configurato

**Screenshot Cloudflare Workers & Pages > Production > Deployments (29 novembre ore 14:11):** versione `74848026` (Online Garden - Lotto 250 redirect 301) visibile nella sezione **Active deployment**; colonna `Traffic %` mostra **0%** e grafica graduata con marcatore **100%**. La stessa schermata mostra `0 req/sec`, CPU `0 ms`, grafico `No data`, error rate `0%`. Nella lista versioni non compare ancora una candidata per il lotto 500: presenti soltanto 250, 50, pilota e precedente.

**Interpretazione prudente supportata da documentazione Cloudflare:** il pannello distingue **percentuale effettivamente osservata** dalle analytics e **percentuale configurata**; un 0% osservato con `0 req/sec` e assenza di campioni non dimostra da solo che il Worker non stia eseguendo. Il marcatore grafico appare impostato al 100%; verificare eventualmente `View rollout history` o il deployment da dashboard per rimuovere ogni ambiguita', senza riconfigurare traffico alla cieca. Riferimenti: https://developers.cloudflare.com/changelog/post/2026-08-20-durable-objects-deployments-tab/ e https://developers.cloudflare.com/workers/versions-and-deployments/ .

**Controprova disponibile:** il titolare ha appena completato il test indipendente di rete **500/500 PASS, 0 errori** per 250 path su entrambi gli host; questo valida il comportamento dei redirect ma non identifica da solo il codice del Worker che li ha serviti. Un alert basato unicamente sul numero `0%` sarebbe prematuro in assenza di richieste campionate.

**Prossimo passo:** verificare le pagine commerciali (home/catalogo/PDP/login/carrello) e che i redirect ancora passino su apex/www; poi **solo salvare**, senza distribuire, `500/worker.mjs` nel Worker esistente con descrizione `Online Garden - Lotto 500 redirect 301`. La candidata 500 non compare ancora nello screenshot. Nessun DNS, route, SSL o cambio Shopify. Prima della promozione 500 conservare l'UUID completo e la baseline 250 `74848026` per rollback. Dopo promozione 500: collaudo 500x2 = 1000 GET 301 Location esatte con UTM, negativo e controllo negozio.

**Stato:** 250 path approvati su 1.113 testati sul pubblico in 500 richieste; `PENDING_CLIENT_ACCEPTANCE`, SAL progetto 57,75%.

## 29 novembre 2026 - Lotto cumulativo 250: 500/500 PASS

**Evidenza del titolare:** esecuzione in Terminale dal pacchetto verificato SHA-256 del test Node per `250/mapping.json`, entrambi gli host (`onlinegarden.it`, `www.onlinegarden.it`), GET con `redirect:'manual'` e `?utm_source=test301`. Output esatto **`RISULTATO: 500/500 PASS`** e **`ERRORI: 0`**. Test positivo significa 250 path distinti × 2 host con HTTP 301 e header `Location` uguale alla destinazione prevista con UTM conservato. I test sono coerenti con il deployment `74848026` lotto 250 dopo promozione autorizzata, ma il *prefisso UUID attivo al 100%* non è ancora attestato da nuovo screenshot Deployments. Non dichiarare comprovato il runtime UUID solo dall'output HTTP.

**Avanzamento redirect:** 250/1.113 APPROVED coperti da test primo hop, 863 ancora da attivare/collaudare. I lotti sono cumulativi. **Gate negozio** prima di ampliare: controllare lettura homepage, catalogo, PDP, login, carrello e avvio checkout (senza ordini), oltre a stato/errori/versione in Deployments. Conservare `74848026` come baseline di rollback una volta confermato attivo, oltre a `d75968a0` (lotto 50 già attestato).

**Prossimo step 500:** nel Worker Cloudflare esistente sostituire il codice con `500/worker.mjs` del pacchetto SHA256 già verificato; scegliere esclusivamente **Save** per creare una versione candidata, non Deploy. Verificare che quella candidata sia Ready e la versione lotto 250 resti al 100%; quindi **Promote version** solo della candidata 500 al **100%**, mantenendo route generali apex/www invariate. Questa promozione attiverà immediatamente i 250 mapping aggiuntivi per la copertura cumulativa 500. Dopo promozione eseguire test identico sul file `500/mapping.json`: attesi **1.000/1.000 PASS, 0 errori**. Ripetere il controllo su path ignoto e negozio. Se errori, rollback alla versione verificata 250 e non ampliare.

**Da trattare separatamente:** eventuale soft-404 dell'URL non mappato che riceve `HTTP 200` su apex; non altera i mapping approvati. Accettazione cliente `PENDING_CLIENT_ACCEPTANCE`, SAL progetto 57,75%.

## 29 novembre 2026 - schermata di conferma promozione lotto 250

**Screenshot di conferma, non ancora prova dell'azione eseguita.** Cloudflare mostra la finestra `Promote version`: Current deployed version `d75968a0` (Online Garden - Lotto 50 redirect 301) -> Promoting to 100% `74848026` (Online Garden - Lotto 250 redirect 301). Il titolare e' autorizzato a confermare, mantenendo intatte le due route generali e conservando `d75968a0` come rollback. **Non registrare 250 come LIVE prima di conferma Deployments e del test live.**

Subito dopo promozione: accertare in Deployments l'ID `74848026` al 100%; da Mac, dentro il pacchetto già verificato SHA-256, testare tutte le righe di `250/mapping.json` sui due host con GET manual redirect e `?utm_source=test301`: richiedere `HTTP 301`, `Location` esattamente uguale alla destinazione mappata con UTM, attesi **500/500 PASS e 0 errori**. Controllare inoltre percorso sconosciuto, home, catalogo, PDP, login/carrello e checkout senza acquisto. In caso di fallimento, sospendere l'escalation ed eseguire rollback a `d75968a0` mantenendo route correnti.

Stato progetto: `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75%; restanti lotti non promossi.

## 29 novembre 2026 - Lotto 250 salvato, attivazione non ancora verificata

**Screenshot Cloudflare Production > Deployments del titolare (29/11/2026 ore 14:05 circa):** nuova versione `74848026` descritta `Online Garden - Lotto 250 redirect 301`, stato **Ready**; versione realmente **attiva `d75968a0` lotto 50 al 100%**, error rate 0% visualizzato, CPU median 0,31 ms. La candidata da 250 e' stata **salvata ma NON promossa** al momento dello screenshot. Sono ancora presenti `7d009cbd` e `c1232c3b` come versioni storiche.

**Gate di rilascio:** dopo smoke test storefront home, catalogo, PDP e carrello, usare il menu `...` della SOLA riga `74848026` > **Promote version**. Nella finestra controllare current `d75968a0` e promoting `74848026` al **100%**; confermare, quindi leggere Deployments per attestare l'ID realmente attivo. Le route generali per apex e www sono gia' collegate: la promozione rende immediatamente live fino a **250 percorsi totali cumulativi**; NON aggiungere nuove route o modificare DNS, SSL, origin, Shopify.

**Collaudo immediato:** dal pacchetto zip SHA-256 gia' verificato dal titolare, usare `250/mapping.json` con client HTTP `redirect:'manual'`; richiedere 301 e Location esatta con `utm_source=test301` su entrambi gli host: attesi **500/500 PASS**. Aggiungere path negativo non mappato, regressioni su PDP/home/catalogo/account/carrello e checkout senza finalizzare ordine. Se errori, sospendere e promuovere la precedente versione `d75968a0` al 100% (route invariate); non dichiarare il lotto 250 completamente live prima dei controlli.

**Stato certo al momento dello screenshot:** 50/50 verificati live su entrambi gli host; 250 solo Ready. Accettazione `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75%.

## 29 novembre 2026 - Deployments: lotto 50 confermato attivo 100%

**Evidenza screenshot diretto del titolare**, Cloudflare Workers & Pages > `onlinegarden-301-redirects` > Production > Deployments (29/11/2026 ore locali circa 13:58): **Active deployment `d75968a0` al 100% del traffico**, error rate pannello **0%**, mediana CPU 0,31 ms; lista versioni include `7d009cbd` e `c1232c3b`. La versione attiva e' descritta "Online Garden - Lotto 50 redirect 301". Il valore richieste/sec e' 0 nel campione mostrato, non una metrica di traffico totale.

**Evidenza HTTP precedente del titolare:** test Node dal bundle estratto, `50/mapping.json`, `redirect:'manual'`, `utm_source=test301`, 50 x 2 host: **RISULTATO 100/100 PASS; ERRORI 0**. Questo attesta codice+route+risposta per ciascuna sorgente pubblica del lotto, con Location attesa. Un path di controllo fuori mappa passa all'origine sull'apex (`HTTP 200` HTML) e viene soltanto canonicalizzato sul www (`HTTP 301` allo stesso path apex), senza PDP arbitraria; l'HTTP 200 su path sconosciuto resta una issue soft-404 separata.

**Stato certificabile:** 50/50 vecchi percorsi del lotto attivati e testati in produzione su entrambi gli host. `d75968a0` e' ora la baseline tecnica di rollback per lo step 250; conservare l'UUID completo privatamente, non dedurlo dal prefisso.

**Prossimo change:** dopo smoke test in lettura su homepage, catalogo, una PDP, login e carrello, aprire **Edit code** del medesimo Worker, sostituire con `250/worker.mjs` dal pacchetto con SHA256 verificato, scegliere **Save** dal menu a discesa (NON Deploy), descrizione `Online Garden - Lotto 250 redirect 301`. In Deployments verificare la nuova versione `Ready` e `d75968a0` ancora al 100%, poi promuovere consapevolmente al 100%. Le due route generali `onlinegarden.it/prodotto/*` e `www.onlinegarden.it/prodotto/*` sono gia' funzionanti: non ricrearle ne modificarle. Con la promozione saranno esposti immediatamente 200 nuovi mapping; verificare subito 250 x 2 = 500 risposte HTTP dirette al target esatto, UTM conservato, e ripetere controlli di navigazione. Se anomalia, rollback a `d75968a0` (route invariate).

**Distinzione stato:** i rimanenti 1.063 percorsi approvati non sono ancora tutti attivi. Accettazione cliente `PENDING_CLIENT_ACCEPTANCE`; SAL di progetto 57,75%.

## 28 novembre 2026 - Lotto 50 verificato in produzione: 100/100 PASS

**Evidenza di collaudo fornita dal titolare:** dal Mac, all'interno della cartella estratta `onlinegarden-301-redirects`, esecuzione di test Node con `50/mapping.json`, `fetch(...,{redirect:'manual'})` e parametro `utm_source=test301` per i due host `onlinegarden.it` e `www.onlinegarden.it`. Output esatto: `RISULTATO: 100/100 PASS`, `ERRORI: 0`, exit senza eccezioni. **Copertura:** 50 sorgenti x 2 host, codice primo hop HTTP 301 e header Location esattamente uguale alla destinazione prevista con UTM. Le due route generali `onlinegarden.it/prodotto/*` e `www.onlinegarden.it/prodotto/*` sono coerenti con le risposte live, ma leggere in dashboard la lista route e l'UUID attivo prima della promozione successiva.

- Esito: **50/50 redirect del lotto 50 verificati nel test GET automatizzato**, su entrambi gli host. Ulteriori 1.063 corrispondenze approvate NON ancora verificate/attivate come lotto successivo. Resta separata la certificazione del codice sorgente di ciascuna PDP e di frontend/carrello/checkout (ultime verifiche complete erano precedenti al deployment).
- Gate per 250: smoke test storefront e versione attiva `d75968a0` al 100%, conservarne ID completo come rollback. Il pacchetto locale `250/worker.mjs` e' gia coperto dalla verifica SHA-256 del titolare. In Cloudflare editor salvare prima la nuova versione con **Save** (non Deploy), confrontare la candidata e solo successivamente promuoverla al 100%. **Poiche le route generali sono gia attive, questa promozione rendera immediatamente effettivi i nuovi 200 mapping**: non crearne altre, non toccare DNS/SSL/Shopify.
- Post-promozione: rieseguire controllo deterministico su `250/mapping.json` per 250x2=500 richieste, UTM e Location exact-match, test negativo path sconosciuto senza reindirizzamento a PDP, test GET/HEAD sulla destinazione, homepage, catalogo, login, carrello e accesso checkout senza ordine. Se errori, ripristinare la versione `d75968a0` e mantenere le route gia documentate.
- **Separato:** origine Lovable restituisce 200 sul vecchio URL inesistente passato dal Worker; possibile soft-404 da trattare come issue SEO propria senza fermare il rollout dei 301 corretti.
- Il risultato 100/100 **non** dimostra automaticamente la salute dello storefront, la quota Cloudflare o la precisione degli ulteriori lotti; mantenere avanzamento progressivo.
- Stato progetto: `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75%.

## 28 novembre 2026 - Post-promotion smoke test PASS (apex e www)

**Ricevute HTTP reali fornite dal titolare (28 novembre, UTC):**

- `GET https://onlinegarden.it/prodotto/rose/rosa-jasmina-rampicante/?utm_source=test301` -> `HTTP/2 301`; `Location: https://onlinegarden.it/products/rosa-jasmina-rampicante?utm_source=test301`; `Cache-Control: no-store`; `server: cloudflare`; `18:44:33 GMT`.
- `GET https://www.onlinegarden.it/prodotto/rose/rosa-jasmina-rampicante/?utm_source=test301` -> `HTTP/2 301`; **stesso Location canonico diretto** con UTM preservato; `Cache-Control: no-store`; `server: cloudflare`; `18:44:34 GMT`.
- I due smoke test sono PASS dopo la conferma visuale della schermata di promozione della candidata `d75968a0`. La coppia di risposte **non certifica da sola l'ID esatto della versione in servizio**. Verificare sul pannello Deployments che `d75968a0` riceva il 100% del traffico. La baseline di rollback deve restare `7d009cbd`.
- **Stato del lotto:** codice da 50 salvato e con promozione eseguita secondo l'operatore; 301 del pilota funzionanti su entrambi gli host. Fino al collegamento delle route generali restano **solo le due route specifiche di Rosa Jasmina** note; non dichiarare 50 redirect LIVE.

**Primo test additivo, con gate immediato:**

1. Se `d75968a0` e' attiva al 100%, in Cloudflare Workers & Pages > `onlinegarden-301-redirects` > Domains > Add Route aggiungere SOLO `onlinegarden.it/prodotto/*` nella zona `onlinegarden.it`, con **Fail open (proceed)**. Non cancellare la route specifica pilota.
2. `GET https://onlinegarden.it/prodotto/piante-da-interno/grasse-e-succulente/agave-americana-verde/?utm_source=test301` deve restituire **301** con `Location: https://onlinegarden.it/products/agave-americana-verde?utm_source=test301`. Questo percorso e' il **secondo mapping curato** del lotto 50 in `infra/seo/redirect-candidates.json`.
3. Controllare di nuovo Rosa Jasmina con 301 diretto, piu un path estraneo `/prodotto/controllo-non-presente-onlinegarden-301/` che deve passare all'origine senza `Location` verso un prodotto Shopify arbitrario. Controllare storefront home/catalogo.
4. Se PASS, aggiungere `www.onlinegarden.it/prodotto/*` **come seconda modifica separata**, con Fail open, e ripetere agave + Rosa Jasmina su www. Se problema: **rimuovere solo la route generica appena aggiunta**, e se necessario ripristinare versione `7d009cbd`.
5. Solo dopo questi gate eseguire QA di tutte le 50 righe, pass-through, www, UTM e controlli storefront. Restanti lotti non ancora distribuiti.

**Stato progetto:** PENDING_CLIENT_ACCEPTANCE - SAL 57,75%.

## 28 novembre 2026 · Pilota Cloudflare PASS apex + www (primo hop diretto)

**Evidenza HTTP fornita dal titolare (28/11/2026, GET senza seguire redirect).** Il Worker `onlinegarden-301-redirects`, versione attiva prefisso `7d009cbd` da Dashboard Cloudflare, restituisce:

- **Apex**, `GET https://onlinegarden.it/prodotto/rose/rosa-jasmina-rampicante/?utm_source=test301`: `HTTP/2 301`, `location: https://onlinegarden.it/products/rosa-jasmina-rampicante?utm_source=test301`, `server: cloudflare`, `cache-control: no-store` (28 novembre, 14:45:47 GMT).
- **www**, `GET https://www.onlinegarden.it/prodotto/rose/rosa-jasmina-rampicante/?utm_source=test301`: `HTTP/2 301`, **lo stesso Location diretto alla PDP sull'apex**, UTM preservato, `server: cloudflare`, `cache-control: no-store` (28 novembre, **16:34:24 GMT**).
- Screenshot del titolare: sotto Workers & Pages > Worker > Domains e presente la route apex `onlinegarden.it/prodotto/rose/rosa-jasmina-rampicante/*`. Il test www dimostra il funzionamento del pilota dopo aggiunta della route `www.onlinegarden.it/prodotto/rose/rosa-jasmina-rampicante/*`; verificare l'elenco delle route completo prima del change massivo.
- I due test sono **primo hop diretto**, senza passaggio preliminare al vecchio URL sull'apex. Il difetto di doppio hop www registrato nel report di baseline precedente al change e risolto per **questo pilota**. Le precedenti 5.640 prove misuravano lo stato pre-change e non vanno rietichettate come post-change.
- **Stato:** pilota HTTP PASS su entrambi gli host; i **1.113 mapping APPROVED restano preparati, NON distribuiti**. Altri 1.112 non sono ancora attivi, salvo diversa prova live. Verificare versione attiva e conservare ID completo privatamente prima del rilascio.

**Prossimo gate operativo:** esaminare il pacchetto ZIP e i suoi SHA-256, verificare il sorgente `50/worker.mjs` e la relazione con il pilota, caricare/distribuire nel **Worker esistente** la versione cumulativa da 50 mantenendo per il momento le due route pilota strette; ripetere i test pilota. Solo dopo, aggiungere in modo additivo `onlinegarden.it/prodotto/*` e `www.onlinegarden.it/prodotto/*` (senza `/*`) e collaudare 50 righe piu regressioni e pass-through prima del lotto 250. Ricordare che distribuire codice e associare route sono **due changes distinti** e che il rollback deve includere entrambi. Non cambiare DNS, origine Lovable, SSL/TLS, catalogo, checkout o email.

**Stato progetto:** `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75%.

# Recupero SEO WooCommerce verso Shopify · 28 novembre 2026

**1.113 percorsi approvati per 1.111 schede Shopify distinte.** Il redirect diretto di Rosa Jasmina è verificato sul dominio principale. Il primo hop del www porta ancora al vecchio percorso sull’apex. Il pacchetto massivo è preparato. Accettazione cliente **PENDING_CLIENT_ACCEPTANCE**, SAL **57,75%**. [Registro completo](registro-redirect.csv) · [Pacchetto Cloudflare](onlinegarden-301-redirects.zip) · [Rilascio e rollback](OPERAZIONI.md)

| Provenienza del vecchio percorso | APPROVED | REVIEW | BLOCKED | Totale |
|---|---:|---:|---:|---:|
| Google Search Console | 1.032 | 45 | 197 | 1.274 |
| Archivio pubblico, aggiuntivi a GSC | 81 | 27 | 28 | 136 |
| **Percorsi distinti** | **1.113** | **72** | **225** | **1.410** |

## Come si dimostra ciascuna corrispondenza

La matrice del 27 novembre è stata rigenerata dagli originali ed è identica alla versione Git. Dei 1.354 prodotti padre Woo, 1.189 hanno identità esatta su Shopify, 79 ambigua, 85 assente e uno probabile. La lettura Admin ha attraversato 14 pagine e 1.364 prodotti con tutte le varianti. Dei 1.189 esatti, 1.173 risultavano attivi. Dei 1.048 percorsi candidati univoci dell’audit iniziale, 987 sono approvati, 31 richiedono revisione e 30 sono bloccati. Tutte le cinque collisioni iniziali sono escluse. I 16 percorsi del fascicolo originario hanno superato i controlli. [Matrice Woo](../recupero-2026-11-27/matrice-prodotti.csv) · [Conteggi e impronte](release.json)

Le 1.380 URL GSC comprendono 106 query Woo `attribute_dimensioni`. L’archivio ha fornito 1.370 percorsi prodotto osservati, di cui 136 esterni a GSC. Sei delle sette sitemap prodotto dell’indice Rank Math hanno restituito XML utilizzabile, con 1.194 permalink distinti e 984 associati a immagini. La settima ha restituito 404, senza altra cattura verificata. Abbiamo inoltre estratto prove da 161 schede Woo con canonical e ID del prodotto e da 30 pagine di categoria con canonical verificato. Nelle categorie, 224 occorrenze associano nella stessa scheda link del prodotto, ID del contenitore, ID dell’azione Woo e SKU. Le letture fallite o senza identificativo concordante non qualificano un percorso. [Indice storico del negozio](https://web.archive.org/web/20241102183941id_/https://www.onlinegarden.it/sitemap_index.xml) · [Ricevute per percorso](archivio-origini.csv) · [Categorie storiche](categorie.jsonl.gz)

Sono stati confrontati l’export Woo di febbraio, otto export prodotto di luglio, l’inventario Woo, il catalogo Shopify e i materiali di progetto. Il backup TAR disponibile è troncato prima del database. Gli export prodotto e i fogli di migrazione consultati conservano identità e SKU, senza una colonna che attesti il permalink. La sitemap corrente riguarda il nuovo sito. Il registro distingue il percorso sorgente osservato, l’ID Woo dell’export, eventuali ID/SKU rilevati in archivio, candidati concorrenti, GID, destinazione candidata, prova storica, QA e decisione. Una destinazione indicata su una riga REVIEW o BLOCKED è solo un indizio. [Impronte e fonti](fonti.json)

| Prova principale per le righe APPROVED | Percorsi |
|---|---:|
| Permalink in sitemap storica e identica immagine WordPress di proprietà univoca nell’export, con categoria e SKU concordanti | 729 |
| Scheda Woo archiviata con canonical e ID padre concordante, con riscontro dello SKU quando presente | 127 |
| Scheda nella categoria archiviata con permalink, ID padre e SKU concordanti | 127 |
| Percorso osservato, categoria Woo e nome file dell’immagine originale univoco, con nome prodotto o slug inventariato e SKU concordanti | 114 |
| Fascicolo originario dei 16, ricontrollato | 16 |

Tutte le righe approvate hanno uno SKU concordante univoco e una scheda Shopify attiva e verificata. Per confrontare i nomi file si rimuovono solo suffissi WordPress numerici, dimensioni e modificatori riconosciuti. Il solo slug non abilita una regola. Due coppie di alias storici condividono la destinazione, una per *Laurus nobilis* e una per *Musa acuminata Grand Nain*. Ogni alias ha una prova diretta separata dello stesso ID Woo. Tre altri alias rimangono in revisione.

## Perché 297 percorsi restano fuori dal Worker

| Decisione | Motivo | Percorsi |
|---|---|---:|
| REVIEW | Manca un collegamento verificabile fra percorso e ID Woo | 37 |
| REVIEW | Prodotto candidato individuato, permalink insufficientemente corroborato | 32 |
| REVIEW | Alias senza prova diretta separata | 3 |
| BLOCKED | Identità Shopify ambigua | 80 |
| BLOCKED | Nessuna identità Shopify nella matrice | 77 |
| BLOCKED | Più identità Woo candidate sullo stesso percorso | 23 |
| BLOCKED | ID Woo storico senza successore verificato | 23 |
| BLOCKED | Prodotto Shopify non attivo | 16 |
| BLOCKED | Identità archiviata divergente | 6 |

## Collaudo pubblico e locale

- 5.640 richieste HTTPS senza seguire i redirect, una GET e una HEAD per ognuno dei 1.410 percorsi su ciascun host. Sull’apex ci sono 2 risposte 301 dirette per il medesimo percorso e 2.818 risposte 200. Sul www tutte le 2.820 risposte sono 301 verso lo stesso percorso Woo sull’apex. Il test mirato del pilota comprende HTTP, HTTPS, UTM, dimensione Woo e pagina di destinazione. [Baseline HTTP completa](primi-hop.csv.gz) · [Pilota](pilota-http.csv)
- 1.173 schede attive su 1.173 hanno risposto 200 direttamente, con URL finale e canonical attesi, H1 e nome del Product JSON-LD identici al titolo Admin, senza noindex nei meta o negli header. Il controllo del contenuto usa Chromium dopo il rendering della scheda. [Ricevute per GID, URL e timestamp](pdp.jsonl.gz)
- Undici regressioni storefront superate. Homepage, catalogo, prodotto, ingresso al login Shopify, carrello vuoto, normalizzazione www e HTTPS sono stati visitati. Nel test checkout, la creazione del carrello Shopify e la navigazione finale sono state intercettate usando una fixture locale. Il percorso prodotto sconosciuto di controllo e il pilota con query sconosciuta hanno restituito 200 dall’origine sull’apex. Questa risposta dell’origine resta un possibile soft 404. [Verbale browser](regressioni-storefront.json)
- I sei lotti hanno superato 69.936 verifiche positive di redirect e 7.290 verifiche di passaggio all’origine, oltre alla suite storica di 384 casi. Le prove verificano anche il ritorno al lotto precedente, l’esclusione di ogni riga non approvata, la conservazione della richiesta originale e il rifiuto delle destinazioni esterne. Il dry-run di Wrangler 4.169.0 ha compilato il Worker completo in 18,99 KiB gzip, senza binding. Il runtime locale Cloudflare workerd ha servito correttamente anche 2.230 richieste con origine simulata. [Ricevuta e impronte del pacchetto](collaudo-pacchetto.json) · [Test sui lotti](../../../infra/seo/massivo/prova-lotti.mjs)

## Indicazioni per cliente e designer

**Cliente.** Le 1.113 corrispondenze sono idonee al rilascio graduale. Oggi chi apre il vecchio link di Rosa Jasmina sul dominio principale raggiunge direttamente la scheda. L’attivazione dei lotti e il controllo sul www dipendono dal change del titolare Cloudflare. La prova conclusiva di ogni lotto è una ricevuta HTTP successiva alla promozione.

**Designer.** Per nuovi link in pagine, newsletter e materiali editoriali usare la colonna `new_url` delle sole righe APPROVED. Per il collaudo aprire la scheda sul dominio principale, confrontare nome visibile e H1 e controllare il carrello. Le vecchie dimensioni Woo rimandano al prodotto padre approvato. L’utente sceglie l’eventuale variante dalla scheda corrente.

## Riproduzione per developer

Dalla radice della PR, Node, Python 3 e curl permettono di ricostruire la mappa e i lotti. Per i controlli browser servono Playwright e Chrome. Il generatore controlla le impronte del CSV e della mappa. Il test dei lotti confronta le coppie con tutte le righe APPROVED del registro.

```sh
node infra/seo/check-redirect-candidates.mjs
node infra/seo/massivo/prova-lotti.mjs
node infra/seo/build-rollout.mjs full /tmp/onlinegarden-301-full
# Con Miniflare 5.20261127.0-beta presente nel percorso moduli Node
node infra/seo/massivo/prova-workerd.cjs /tmp/onlinegarden-301-full
python3 infra/seo/massivo/pacchetto.py /tmp/onlinegarden-301-redirects.zip
```

Per rigenerare il registro usare `riconcilia.py` con i nove export Woo, l’inventario, lo snapshot completo Admin di soli prodotti, il JSONL PDP decompresso e `archivio-origini.csv`. Il comando `sigilla.py` verifica la corrispondenza fra registro, mappa e ricevute prima della build. Le pagine archiviate si rileggono dai link e dalle impronte. I file completi degli export privati restano nell’archivio del progetto. [Sorgenti e verificatori](../../../infra/seo/massivo/) · [Procedura Cloudflare](OPERAZIONI.md)

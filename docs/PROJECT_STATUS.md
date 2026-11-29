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

## 28 novembre 2026 · Recupero SEO WooCommerce

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Esaminati 1.410 percorsi distinti. Pronti per il rilascio progressivo 1.113 redirect su 1.111 schede, con 72 percorsi in revisione e 225 bloccati. Le 5.640 richieste pubbliche confermano un solo 301 diretto sull’apex, Rosa Jasmina. Sul www la normalizzazione dell’host aggiunge un salto. Il pacchetto per il Worker esistente è preparato e verificato localmente. Al titolare della zona resta il change controllato, con identificazione della versione di rollback e collaudo del pilota www prima di ampliare. [Registro e prove](seo/recupero-massivo/) · [Rilascio](seo/recupero-massivo/OPERAZIONI.md)

## 24/11/2026 — Admin V2 pubblicato (GO A + GO B)

**Rilascio registrato da Lovable:** backend `product-admin-api` distribuito dal ramo isolato `codex/rilascio-admin-v2-isolato-20261124`; controlli post-deploy `OPTIONS 200`, anonimo `401`, letture Admin autenticate `200` secondo verbale. Frontend pubblicato su `onlinegarden.it` con asset `index-jqOemgjy.js`, sostituendo r2 `index-DSQ4UzGV.js`. Home, catalogo, `/admin`, `/account` e carrello fino al checkout Shopify verificati nel test di Lovable, **nessun ordine/addebito**. L'Admin autenticato e le 4 correzioni in produzione (creazione semplificata, SKU automatici, mesi indipendenti e AI) **non sono ancora stati verificati con Marco**. La revisione runtime Edge non è direttamente leggibile: rollback previsto mediante nuovo deploy dei sorgenti r2 `ca9050d`, mentre rollback frontend via Cronologia Lovable alla versione r2. **SAL 57,75% invariata.** [Verbale di rilascio](release/ADMIN-V2-MARCO-RELEASE-2026-11-24.md) · [Guida Marco](admin-v2/CLIENT-GUIDE.md). Cloudflare zona Active, ma Edge Certificate non ancora attestato Active; proxy e 301 separati.

---

## Admin V2 · merge della PR #71

Merge `50e02a5` su main. Il frontend pubblico serve r2. Il ramo isolato `5a37f71` è pronto e la revisione Edge attiva è da confermare. Restano aperti deploy, Publish e collaudo Marco. SAL **57,75%**. [Registro](release/PR71-RELEASE-CHECKLIST-2026-11-24.md#registro-di-preparazione-admin-v2)

## Admin V2 · candidato del 24 novembre 2026

**PASS tecnico sul branch dedicato.** Modulo essenziale, SKU automatici, mesi indipendenti e assistente da fatti verificati collaudati con dati sintetici. Ricerca SKU verificata anche su Shopify in sola lettura. Rilascio della Edge, Publish e accettazione di Marco ancora aperti. SAL ponderata **57,75%**. [Verbale](admin-v2/MARCO-UX-FIXES-2026-11-23.md)

## Consegna del registro storico

**PASS.** Archiviati privatamente 858 account e 953 acquisti aggregati. Controllo riga per riga, replay e copia privata verificati. Zero associazioni Shopify e zero ordini individuali recuperati/importati. SAL ufficiale 57,75%. [Rapporto di consegna](release/FINAL-DELIVERY-2026-11-22.md)

## Riscontro commerciale del 22 novembre 2026

Isole minori bloccate per accesso al negozio Dev. Visitor Analytics attiva, con evento prima del consenso. Cinque testi revisionati attendono dati e firma. Le fonti accessibili contengono 953 acquisti conteggiati e zero transazioni individuali. Costo incrementale 0 €. [Rapporto commerciale completo](release/FINAL-COMMERCIAL-CLOSEOUT-2026-11-22.md)

## Chiusura commerciale · 22 novembre 2026

Storefront, Shopify e Admin V2 r2 operativi. Misurati 69 preventivi, 27 difformità insulari. Identificati un evento hosting prima della scelta e una differenza DKIM fra zona attiva e preparata. Storico 0/953. SAL ponderata 57,75%. [Verbale e dettagli](release/FINAL-CLOSEOUT-2026-11-22.md). [Approvazioni](release/FINAL-CLIENT-APPROVALS.md) · [Checklist personale](release/PRODUCTION-HANDOVER.md#unica-checklist-di-accettazione-personale).

---

## Aggiornamento corrente — 21 novembre 2026, ore 13:29 CET: security release verificata (report Lovable)

## Area clienti Shopify · collaudo finale

Confermati configurazione del negozio, arrivo sul modulo email, checkout ospite e isolamento dal percorso staff. La prova del responsabile copre un ordine proprio con dettaglio. Rimangono i riscontri con due identità controllate e la scadenza della sessione ospitata. [Verbale e rilascio](customers/FINAL-ACCEPTANCE.md).

## Admin V2 · intervento del 21 novembre 2026

Admin V2 r2 è pubblicato su onlinegarden.it. La PR #62 è integrata su main al merge ca9050d e la nuova Edge ha risposto con il marker previsto a una sessione tecnica. La release completa i filtri globali, gli stati di pubblicazione per canale, il tipo commerciale, il controllo dei formati Shopify e dei conflitti. La lettura di produzione conferma una bozza locale e una distinta bozza tecnica presente in Shopify fuori vendita. Per gli esiti correnti di merge, deploy e Publish consultare il [registro di rilascio](admin-v2/RELEASE-REPORT.md). Per Marco resta la [prova personale](admin-v2/FINAL-ACCEPTANCE.md).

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

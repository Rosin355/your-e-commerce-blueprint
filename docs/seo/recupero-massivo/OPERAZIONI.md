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

## 28 novembre: GO test massivo 50 dopo tre verifiche www

**Evidenze HTTP fornite dal titolare, 28/11/2026 18:51:18-19 UTC (primo hop, nessun follow):**

- www Agave: `HTTP/2 301`, `Location: https://onlinegarden.it/products/agave-americana-verde?utm_source=test301`, `Cache-Control: no-store`, `server: cloudflare`.
- www Rosa Jasmina: `HTTP/2 301`, `Location: https://onlinegarden.it/products/rosa-jasmina-rampicante?utm_source=test301`, `Cache-Control: no-store`, `server: cloudflare`.
- www path non mappato `/prodotto/controllo-non-presente-onlinegarden-301/`: `HTTP/2 301` ma **Location = stesso path su apex** (solo canonicalizzazione host), NON reindirizza a PDP arbitraria. Apex dello stesso path rispondeva `HTTP/2 200`, content-type HTML, senza Location. Il 200 dell'apex rimane rischio soft-404 da gestire separatamente, non blocca il gate di pass-through del Worker.
- Smoke test precedenti apex Agave e Rosa PASS. Il codice 50 e le due route generali sono coerenti con l'esito osservato, ma **non e' ancora dimostrata la correttezza di tutte le 50 righe** e non e' stato ottenuto nel medesimo momento uno screenshot Deployment che attesti `d75968a0` al 100%.

**Prossimo gate:** verifica sistematica su entrambe le host (100 richieste) usando `50/mapping.json` dal ZIP verificato SHA256. Per ogni vecchio path fare GET senza seguire redirect con `?utm_source=test301`, richiedendo **301** e `Location` esattamente uguale alla destinazione registrata con il parametro UTM. Ogni errore blocca il lotto successivo, senza cambiare altre route. Verificare inoltre le PDP, storefront e la versione attiva in Deployments.

Esempio controllo senza dipendenze da eseguire dalla cartella principale del bundle (Node 18+):

```sh
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs';
const mapping=JSON.parse(readFileSync('50/mapping.json','utf8'));
const entries=Object.entries(mapping);
let pass=0,fail=0;
for (const [oldPath,target] of entries) {
  for (const host of ['onlinegarden.it','www.onlinegarden.it']) {
    const url=`https://${host}${oldPath}?utm_source=test301`;
    try {
      const res=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});
      const actual=res.headers.get('location');
      const expected=`${target}?utm_source=test301`;
      await res.body?.cancel();
      if(res.status===301 && actual===expected)pass++;
      else { fail++; console.log('FAIL',host,oldPath,res.status,actual,'EXPECTED',expected); }
    } catch(e){fail++;console.log('ERROR',host,oldPath,e.message);}
  }
}
console.log({mapping:entries.length,pass,fail,expected:entries.length*2});
process.exitCode=fail===0 && entries.length===50 ? 0 : 1;
JS
```

Non conservare cookie, token o dati di clienti nei rapporti pubblici. I risultati HTTP 301 e solo i path pubblici possono essere registrati nella documentazione del change.

Stato: PENDING_CLIENT_ACCEPTANCE / SAL 57,75%.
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

# Rilascio e ripristino del Worker onlinegarden-301-redirects

## Stato di partenza del 28 novembre 2026

L’apex risponde con un solo 301 per Rosa Jasmina. Sul www il primo hop porta allo stesso percorso Woo sull’apex. Le ricevute di rete dimostrano l’ordine effettivo delle risposte. Il pannello accessibile in questa sessione mostrava il login. L’UUID attivo, le associazioni dei trigger e l’esatta regola che normalizza il www richiedono la lettura della zona da parte del titolare. La precedente stima di 32 route e il nome di esempio `og-legacy-products` appartengono alla preparazione storica.

## Prima del traffico

1. Aprire il Worker esistente, sezione Deployments. Registrare nel change privato l’ID della versione che serve il pilota, le percentuali, la data e il riferimento al bundle precedente. Verificare che la versione sia disponibile per Rollback, salvare il sorgente precedente nell’area privata e inventariare route, esclusioni, redirect di zona e binding attuali. Annotare ID e proprietario di ogni trigger interessato. Se il servizio ospita altre funzioni, binding o route operative, confrontarne prima il comportamento con il bundle. Una distribuzione su più versioni richiede il salvataggio di tutta la configurazione e delle percentuali prima di procedere.
2. Confrontare la tabella route e il comportamento del www con le ricevute. Una route più specifica prevale, anche se esclude un Worker. Conservare le route specifiche del pilota. Accertare che entrambe siano associate al servizio previsto, che le nuove route non sottraggano traffico a un altro Worker e che un redirect di zona non intercetti prima il www. Usare il trace autorizzato della zona per localizzare il primo hop. Qualsiasi intervento su una regola condivisa richiede un piano circoscritto che mantenga la normalizzazione del resto del sito. [Regole di precedenza Cloudflare](https://developers.cloudflare.com/workers/configuration/routing/routes/) · [Redirect di zona](https://developers.cloudflare.com/rules/url-forwarding/)
3. Verificare le impronte dello ZIP con `shasum -a 256 -c SHA256SUMS` dalla directory estratta. Ricontrollare i candidati del lotto con il catalogo Shopify in lettura e il controllo browser delle relative schede. Un prodotto divenuto draft, rimosso o con canonical diverso esce dal lotto. Verificare quota e traffico dei due prefissi, compresi i passaggi all’origine.
4. Usare il bundle `pilot/worker.mjs` del solo pilota sul servizio esistente. Se i due pattern generali sono liberi, associarli **in modo additivo** con Settings → Domains & Routes → Add Route. I pattern sono `onlinegarden.it/prodotto/*` e `www.onlinegarden.it/prodotto/*`. Confrontare gli altri trigger prima e dopo. Il file `wrangler.json` descrive i due pattern del change. Una sostituzione globale dell’elenco dei trigger può cancellare regole preesistenti.

## Avanzamento per lotti

L’ordine è pilota, 50, 250, 500, 1.000, completo. Ogni lotto include tutti i percorsi del precedente. Il pilota rimane primo, seguono gli altri mapping del fascicolo originario ancora approvati e poi i percorsi in ordine alfabetico. Ciascuna versione serve il 100% delle richieste del proprio lotto. Un’assegnazione casuale del traffico produrrebbe esiti diversi per lo stesso vecchio URL.

Dalla directory del lotto, con il profilo già autorizzato del gestore, `wrangler versions upload --config wrangler.json` crea la candidata. Registrare l’UUID restituito e il digest di `worker.mjs`. La promozione esplicita è `wrangler versions deploy UUID_CANDIDATA@100% --config wrangler.json`, sostituendo il segnaposto con la versione appena controllata. La gestione dei trigger è separata. [Comandi versionati Wrangler](https://developers.cloudflare.com/workers/wrangler/commands/workers/)

Dalla radice della PR, sostituire i percorsi segnaposto con la directory estratta e una ricevuta nuova.

```sh
node infra/seo/massivo/verifica-pdp.cjs docs/seo/recupero-massivo/pdp.jsonl.gz ricevuta-pdp.jsonl 4 /percorso/lotto/mapping.json
python3 infra/seo/massivo/primi-hop.py stage ricevuta-lotto.csv --map /percorso/lotto/mapping.json
node infra/seo/massivo/regressioni.cjs ricevuta-storefront.json
```

Il controllo browser confronta titolo, H1, JSON-LD, canonical e indicizzabilità col fascicolo del lotto. Il controllo HTTP richiede GET e HEAD sui due host in HTTP e HTTPS, query mista, Location diretta e destinazione terminale 200. Verifica inoltre che i percorsi fuori lotto passino all’origine o alla normale canonicalizzazione dell’host. Il controllo storefront verifica home, catalogo, scheda, ingresso al login, carrello e avvio checkout intercettato. Richiede Playwright e Chrome. Salvare gli esiti insieme alla versione, controllare errori 5xx, quota, richieste inattese e segnalazioni Search Console. Ampliare soltanto dopo il PASS dell’intero lotto e una finestra di osservazione registrata. Il fallimento attuale del www trattiene il passaggio da pilota a 50.

## Rollback

Al primo mapping errato, loop, perdita di UTM, intercettazione di un flusso commerciale o incremento di 5xx, sospendere l’avanzamento. In Deployments selezionare **l’UUID precedentemente salvato** e usare Rollback. Per uno split preesistente ripristinare le percentuali documentate. Ripristinare separatamente la configurazione dei trigger e delle eventuali eccezioni di redirect dal registro del change, rimuovendo soltanto le aggiunte effettuate. Verificare Rosa Jasmina su entrambi gli host, almeno un percorso appena ritirato, le regressioni commerciali e il confronto con le ricevute precedenti. I client che hanno già memorizzato un 301 possono continuare a usarlo. Il Worker restituisce `Cache-Control: no-store`. [Rollback Cloudflare](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)

È inclusa la copia `rollback/pilota-originale.mjs` del Worker pilota precedente, SHA-256 `54686b0b7c0cf55e37afed0c8faff34a156901e794f13834f6c5811c9d4f8c14`. Il Worker e il file Wrangler originali sono stati ricostruiti dal commit `18d47ec` e confrontati byte per byte con lo ZIP originario del titolare, SHA-256 `e790e15cc2a57154a228f68f3637b94ef7cd4eb6bf1a8d5bfef6f4c01f838158`. Per ripristinare utilizzare la versione attiva registrata dal provider prima del change. La corrispondenza fra il sorgente originale e l’UUID realmente in produzione resta da attestare nel pannello. Il nome di esempio del vecchio file Wrangler appartiene al fascicolo storico.

## Baseline Cloudflare identificata tramite screenshot del titolare

**28 novembre 2026, ore locali circa 17:26, evidenza visuale.** Nel pannello Cloudflare Workers & Pages > `onlinegarden-301-redirects` > Deployments il titolare mostra:

- Versione **attiva**: prefisso ID `7d009cbd`, **100% del traffico**, deploy manuale circa due ore prima, `0%` error rate mostrato nel pannello e `0 req/sec` al momento dello screenshot.
- Versione **precedente** elencata: prefisso `c1232c3b`; non e' dimostrato che contenga il pilota, quindi **non** usarla automaticamente come rollback.
- I valori sono abbreviazioni visualizzate: l'UUID completo della versione attiva deve essere copiato tramite l'icona accanto alla riga e conservato nell'archivio **privato** del change, non dedotto dal prefisso.
- Gate successivo: acquisire UUID completo e verificare che il pilota corrisponda alla versione servita, poi inventariare tutte le route e redirect esistenti prima del change. **Nessun lotto massivo puo essere indicato come LIVE solo da questo screenshot.**

`PENDING_CLIENT_ACCEPTANCE` - SAL `57,75%`.

## Snapshot route pre-change, 28 novembre 2026 ore 17:31

Screenshot del titolare nella scheda Workers & Pages > `onlinegarden-301-redirects` > **Domains**: Worker URL di produzione attivo; sezione **Custom Domains and Routes** elenca **una sola route**, `onlinegarden.it/prodotto/rose/rosa-jasmina-rampicante/*`, zona `onlinegarden.it`. Non risultano altre route associate a questo Worker nell'elenco mostrato. Versione attiva gia osservata nel medesimo pannello: prefisso `7d009cbd`, 100% traffico; UUID completo da conservare privatamente.

Sequenza minima proposta: aggiungere in modo **additivo** una sola route pilota per `www.onlinegarden.it/prodotto/rose/rosa-jasmina-rampicante/*`, associata allo stesso Worker; non modificare quella apex. Verificare con `curl -sS -o /dev/null -D - 'https://www.onlinegarden.it/prodotto/rose/rosa-jasmina-rampicante/?utm_source=test301'` che il primo hop sia HTTP 301 con `Location: https://onlinegarden.it/products/rosa-jasmina-rampicante?utm_source=test301`. Se continua il redirect verso il vecchio permalink apex, sospendere e ispezionare precedenza delle Rules prima di ampliare. Una route HTTP non certifica il codice massivo distribuito; i lotti restano non deployati. Dopo PASS si potranno predisporre i due pattern generali previsti dal pacchetto, con rollout progressivo e rollback.

Stato: `PENDING_CLIENT_ACCEPTANCE` / SAL 57,75%.

## 28 novembre, ZIP massivo estratto sul Mac (screenshot Finder)

Il titolare ha mostrato lo ZIP `onlinegarden-301-redirects` estratto in Finder; le cartelle cumulative `pilot`, `50`, `250`, `500`, `1000`, `full` e `rollback` sono presenti. Nella cartella `50` sono visibili `worker.mjs`, `mapping.json`, `wrangler.json` e `lotto.json`. **La sola schermata non attesta il contenuto byte-per-byte**, ne la verifica SHA-256 ne il deploy. Primo passo di sicurezza: dalla radice dell'estratto eseguire `shasum -a 256 -c SHA256SUMS`, conservando l'esito privato. Deve risultare PASS per tutti i file; in caso contrario non distribuire.

Possibile percorso senza CLI per preparare un candidato: Cloudflare Workers & Pages > Worker esistente > Edit code; sostituire integralmente il codice con il file `50/worker.mjs`, quindi usare il menu a discesa presso Deploy > **Save** (salva una versione senza distribuirla) e verificare la nuova versione separata da quella attiva `7d009cbd...`. Non premere Deploy prima di aver verificato codice, versione e prova pilota. Non incollare `mapping.json` o `wrangler.json` come codice JS; la loro mappatura e' gia generata dentro il file `worker.mjs`. **Non creare nuove route generali prima del collaudo della versione da 50**, perche intercetterebbero percorsi ancora gestiti da Lovable con il codice pilot.

Questi passaggi non equivalgono a promozione del lotto. Verifica e pubblicazione del change restano distinte e tracciate nel verbale.

## 28 novembre 2026: integrita pacchetto attestata su Mac

Il titolare ha eseguito nel terminale macOS dalla cartella `onlinegarden-301-redirects` il comando `shasum -a 256 -c SHA256SUMS`. **Esito: tutte le 27 voci OK**, incluse `pilot`, `50`, `250`, `500`, `1000`, `full`, `rollback/pilota-originale.mjs`, `release.json` e `OPERAZIONI.md`. Questa verifica attesta l'integrita dei file ZIP, non la distribuzione o la funzionalita live di 50 redirect.

**Gate successivo, senza traffico reale:** nel dashboard Cloudflare Worker esistente usare `Edit code` e copiare **soltanto** il contenuto di `50/worker.mjs`. Cloudflare documenta il salvataggio di una versione non distribuita tramite menu a discesa accanto a Deploy > **Save**. Confrontare che Deployments mantenga il prefisso precedente `7d009cbd` al 100%; non usare Deploy o aggiungere route generali prima del controllo del candidato. Le due route pilota Rosa Jasmina, apex e www, restano operative; la successiva attivazione generale e la promozione della versione da 50 richiedono verifiche separate.

Fonte: https://developers.cloudflare.com/workers/versions-and-deployments/deployment-management/ .

## 28/11 screenshot Cloudflare Save non distribuito - lotto 50

Screenshot del titolare, editor del Worker esistente `onlinegarden-301-redirects`: file `50/worker.mjs` incollato; menu a destra impostato su **Save**, finestra **Save changes - Save the changes to Script as a new version**, senza azione di Deploy visibile. Versione attiva indicata `7d009cbd` (abbreviata). A questo stadio lo screenshot **non dimostra che il nuovo codice sia gia stato salvato**, ne che sia in produzione. Il test sulla root `workers.dev` restituisce pagina di anteprima vuota, non prova di un errore per la route storica. Operatore istruito a nominare nuova versione `Online Garden - Lotto 50 redirect 301 - Preparazione`, premere Save, poi verificare in Deployments che la baseline `7d009cbd` resti al 100%, e la nuova versione non sia distribuita. Non collegare route generali `/prodotto/*` prima del deployment collaudato. Riferimento tecnico: https://developers.cloudflare.com/workers/versions-and-deployments/gradual-deployments/ .

## 28 novembre: lotto 50 salvato come nuova versione (non attestato deploy)

Screenshot Cloudflare editor, nuovo selettore versione `d75968a0 Latest` e pulsante `Deploy` ancora disponibile dopo il salvataggio del codice `50/worker.mjs`. Questo e' riscontro **visivo di versione preparata**, non prova di distribuzione. La precedente versione pilota `7d009cbd` era stata mostrata attiva al 100% in Deployments prima del salvataggio. Serve ora ricontrollare in **Deployments** che `7d009cbd` sia tuttora al 100%, registrare il nuovo ID versione completo `d75968a0...`, e solo dopo approvare l'eventuale change di deploy. Nell'anteprima l'accesso alla root `workers.dev` mostra 'There is nothing here yet': il dato non equivale a fallimento del redirect specifico. Nessuna route generica ancora autorizzata/attivata.

Stato progetto `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75%.

## Gate Deployments PASS per versione 50 salvata

**28 novembre 2026, screenshot Cloudflare del titolare:** Workers & Pages > `onlinegarden-301-redirects` > Deployments mostra **Version ID attiva `7d009cbd` al 100%**, `0%` error rate a schermo, e nuova versione **`d75968a0`** descritta `Online Garden - Lotto 50 redirect 301`, con stato **Ready ma non distribuita**. I valori visualizzati sono ID abbreviati; ottenere l'ID completo prima del rilascio quando necessario.

Questo conclude il gate di salvataggio non-live; il successivo change autorizzabile e' promuovere **solo** `d75968a0` in produzione, con le **due sole route specifiche Rosa Jasmina** gia operative. Procedura dashboard ufficiale: **Deployments > Promote deployment > selezionare `d75968a0`**; il menu azioni `...` potrebbe non offrire la promozione. Se non appare `Promote deployment`, aprire l'editor e scegliere la versione salvata, ma verificare attentamente la versione di destinazione e l'assenza di modifiche al codice.

Prima di associarvi route generali `/prodotto/*`, verificare deploy attivo e primo hop HTTP diretto sui due host. In caso di anomalia, menu della versione pilota `7d009cbd` > **Rollback** (non la vecchia `c1232c3b`). Nessun nuovo redirect massivo da segnare LIVE prima di associare le due route generali e provarle su sorgenti storiche approvate.

Riferimenti ufficiali: https://developers.cloudflare.com/workers/versions-and-deployments/deployment-management/ e https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ .

## 28 novembre: conferma modalita promozione 100% del lotto 50

Screenshot fornito dal titolare mostra la finestra Cloudflare **Promote version** con current deployed version `7d009cbd` e candidate `d75968a0` ('Online Garden - Lotto 50 redirect 301') da promuovere al **100%**. Finestra di conferma visualizzata; **non ci sono ancora prove che il pulsante sia stato premuto, che il deployment sia completato o che i 50 redirect siano attivi**.

Autorizzato nel percorso di rilascio: confermare questa singola promozione mantenendo le due route specifiche Rosa Jasmina. Immediatamente dopo, verificare in Deployments che `d75968a0` sia al 100%; ripetere GET non-following sull'apex e su www con `utm_source=test301` e attendersi `HTTP/2 301` e `location` alla stessa PDP canonical. Se fallisce, non modificare route; tornare alla versione `7d009cbd`. Anche con deploy riuscito, il codice del lotto non rende operativi gli altri redirect finche non sono collegate e verificate le route generiche dopo il gate pilota.

Progetto: PENDING_CLIENT_ACCEPTANCE - SAL 57,75%.

## 28 novembre - test reale Agave sul percorso apex generale: PASS

**Evidenza del titolare, 28 novembre 2026, 18:47:48 GMT.** GET senza seguire redirect di `https://onlinegarden.it/prodotto/piante-da-interno/grasse-e-succulente/agave-americana-verde/?utm_source=test301` => **HTTP/2 301**, `location: https://onlinegarden.it/products/agave-americana-verde?utm_source=test301`, `server: cloudflare`, `cache-control: no-store`. La risposta e' compatibile con il Worker da 50 e con l'attivazione della route generale `onlinegarden.it/prodotto/*`; non dimostra da sola il conteggio completo dei redirect attivi o la versione esatta distribuita.

Nello stesso output il titolare riporta il retest di Rosa Jasmina: apex alle 18:44:33 GMT e www alle 18:44:34 GMT, entrambi **HTTP/2 301** diretto alla destinazione Shopify `https://onlinegarden.it/products/rosa-jasmina-rampicante?utm_source=test301`, UTM conservato. Non risultano ancora test di pass-through su un path non mappato, ne il test Agave sul www. **Gate:** verificare `/prodotto/controllo-non-presente-onlinegarden-301/` su apex (non deve reindirizzare arbitrariamente a una PDP), poi aggiungere la route `www.onlinegarden.it/prodotto/*` in modo additivo con Fail open, e ripetere test Agave, Rosa e pass-through su www. Verificare che `d75968a0` sia realmente al 100% del traffico in Deployments.

**Stato:** test positivi su due prodotti e due host per il pilota, lotto da 50 NON ancora completamente certificato. Conservare il rollback `7d009cbd`; nessun claim di 1.113 redirect LIVE. Progetto `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75%.

## 28 novembre - URL non mappato su apex, test pass-through PASS

Il titolare ha testato l'URL intenzionalmente inesistente `https://onlinegarden.it/prodotto/controllo-non-presente-onlinegarden-301/` (GET senza seguire redirect) il **28/11/2026 alle 18:49:13 GMT**. Risultato: `HTTP/2 200`, `content-type: text/html; charset=utf-8`, **nessun header Location**, `server: cloudflare`, `cf-cache-status: DYNAMIC`, e header `x-deployment-id` compatibile con risposta Lovable. **PASS** del gate specifico 'nessun redirect arbitrario a una PDP' su URL non presente nella mappa. La risposta HTTP 200 su un path inesistente puo' rappresentare fallback SPA / soft 404: aprire issue SEO dedicata e verificare status/canonical/noindex/route 404 senza correggere l'intera origin durante il rollout dei 301.

Passaggio autorizzabile dopo questo PASS: aggiungere la route generale `www.onlinegarden.it/prodotto/*` sullo stesso Worker, con `Fail open (proceed)`, in modo additivo. Ricontrollare su www: Agave (301 diretto a `/products/agave-americana-verde?utm_source=test301`), Rosa Jasmina (301 diretto), path inesistente (nessun 301 arbitrario). Verificare ancora in Deployments che la versione in produzione sia `d75968a0` al 100%. Nessun redirect diverso dal pilota e Agave risulta individualmente verificato live.

Lo snapshot non prova che il browser abbia 50 redirect funzionanti, ne prova il rilascio di 1.113. Stato progetto invariato: `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75%.

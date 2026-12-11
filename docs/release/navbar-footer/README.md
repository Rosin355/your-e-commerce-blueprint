# Navigazione categorie e footer

## Mega-menu per pertinenza · 11 dicembre 2026

Ogni pannello mostra esclusivamente la categoria selezionata oppure le sue sottocategorie dirette. Nessuna categoria estranea viene aggiunta per riempire la griglia.

Il titolo desktop conserva la destinazione madre. Nel menu mobile i gruppi con figli offrono lo stesso accesso tramite un link testuale sopra le card. I gruppi autonomi hanno una sola card. Rose mantiene quattro colonne e quattro destinazioni specifiche. Esterno conserva le sei colonne. Con una o due card la griglia desktop occupa le prime celle a sinistra e conserva la scala delle immagini.

### Schermate comparative locali

Ogni coppia mostra lo stesso gruppo alla stessa larghezza, prima sul candidato b073b22 e dopo la correzione.

| Pannello | Card | 390 px | 1280 px | 1440 px |
|---|---:|---|---|---|
| Piante da esterno | 6 | [prima](evidenze/pertinenza/prima/390-piante-da-esterno.jpg) / [dopo](evidenze/pertinenza/dopo/390-piante-da-esterno.jpg) | [prima](evidenze/pertinenza/prima/1280-piante-da-esterno.jpg) / [dopo](evidenze/pertinenza/dopo/1280-piante-da-esterno.jpg) | [prima](evidenze/pertinenza/prima/1440-piante-da-esterno.jpg) / [dopo](evidenze/pertinenza/dopo/1440-piante-da-esterno.jpg) |
| Rampicanti | 1 | [prima](evidenze/pertinenza/prima/390-rampicanti.jpg) / [dopo](evidenze/pertinenza/dopo/390-rampicanti.jpg) | [prima](evidenze/pertinenza/prima/1280-rampicanti.jpg) / [dopo](evidenze/pertinenza/dopo/1280-rampicanti.jpg) | [prima](evidenze/pertinenza/prima/1440-rampicanti.jpg) / [dopo](evidenze/pertinenza/dopo/1440-rampicanti.jpg) |
| Rose | 4 | [prima](evidenze/pertinenza/prima/390-rose.jpg) / [dopo](evidenze/pertinenza/dopo/390-rose.jpg) | [prima](evidenze/pertinenza/prima/1280-rose.jpg) / [dopo](evidenze/pertinenza/dopo/1280-rose.jpg) | [prima](evidenze/pertinenza/prima/1440-rose.jpg) / [dopo](evidenze/pertinenza/dopo/1440-rose.jpg) |
| Bulbi da fiore | 1 | [prima](evidenze/pertinenza/prima/390-bulbi.jpg) / [dopo](evidenze/pertinenza/dopo/390-bulbi.jpg) | [prima](evidenze/pertinenza/prima/1280-bulbi.jpg) / [dopo](evidenze/pertinenza/dopo/1280-bulbi.jpg) | [prima](evidenze/pertinenza/prima/1440-bulbi.jpg) / [dopo](evidenze/pertinenza/dopo/1440-bulbi.jpg) |
| Piante da frutto | 2 | [prima](evidenze/pertinenza/prima/390-piante-da-frutto.jpg) / [dopo](evidenze/pertinenza/dopo/390-piante-da-frutto.jpg) | [prima](evidenze/pertinenza/prima/1280-piante-da-frutto.jpg) / [dopo](evidenze/pertinenza/dopo/1280-piante-da-frutto.jpg) | [prima](evidenze/pertinenza/prima/1440-piante-da-frutto.jpg) / [dopo](evidenze/pertinenza/dopo/1440-piante-da-frutto.jpg) |
| Grasse e succulente | 1 | [prima](evidenze/pertinenza/prima/390-piante-da-interno-piante-grasse-e-succulente.jpg) / [dopo](evidenze/pertinenza/dopo/390-piante-da-interno-piante-grasse-e-succulente.jpg) | [prima](evidenze/pertinenza/prima/1280-piante-da-interno-piante-grasse-e-succulente.jpg) / [dopo](evidenze/pertinenza/dopo/1280-piante-da-interno-piante-grasse-e-succulente.jpg) | [prima](evidenze/pertinenza/prima/1440-piante-da-interno-piante-grasse-e-succulente.jpg) / [dopo](evidenze/pertinenza/dopo/1440-piante-da-interno-piante-grasse-e-succulente.jpg) |

### Verifiche sul candidato

La lettura paginata del canale Storefront ha confermato tutti i 18 handle e i relativi assortimenti l’11 dicembre. I conteggi fotografano il catalogo al momento del controllo.

| Destinazione Shopify | Prodotti Storefront |
|---|---:|
| `/collections/piante-da-esterno` | 557 |
| `/collections/alberi` | 25 |
| `/collections/arbusti` | 532 |
| `/collections/conifere` | 57 |
| `/collections/piante-da-siepe` | 69 |
| `/collections/erbacee-perenni-graminacee` | 42 |
| `/collections/aromatiche` | 9 |
| `/collections/rampicanti` | 2 |
| `/collections/rose` | 75 |
| `/collections/rose-paesaggistiche` | 20 |
| `/collections/rose-fiore-grande` | 8 |
| `/collections/rose-rampicanti` | 28 |
| `/collections/rose-cespuglio` | 38 |
| `/collections/bulbi` | 21 |
| `/collections/piante-da-frutto` | 137 |
| `/collections/alberi-da-frutto` | 1 |
| `/collections/piccoli-frutti` | 1 |
| `/collections/piante-da-interno-piante-grasse-e-succulente` | 43 |

Typecheck, build, 28 prove browser e 16 test Node superati sul candidato. Le regressioni includono workflow Marco, PDP, navigazione da tastiera, ricerca, account, carrello e footer. Il test Node del checkout verifica quantità, errori Shopify, variante e URL di ritorno con risposte sintetiche. Il confronto delle schermate è locale. Il collaudo della nuova preview resta da eseguire.

### Import selettivo e ritorno alla baseline

Verificare il sorgente della preview Lovable. Se contiene già il candidato b073b22, importare soltanto `src/components/storefront/CategoryNavigation.tsx` dal branch `codex/megamenu-categorie-pertinenti`. Se parte da eea309d, integrare prima il delta Navbar/Footer già documentato, compresa la configurazione delle quattro Rose, e poi questo componente. Fermarsi davanti a divergenze estranee. Confrontare in preview i sei gruppi con la tabella e aprire i link madre e figlia. Per annullare questo fix su una preview equivalente, ripristinare il solo componente da b073b22. Il Publish richiede una decisione separata.

## Attivazione delle quattro destinazioni Rose · 10 dicembre 2026

Sul candidato verificato `4720ee8` sono state rimosse esclusivamente le quattro proprietà di fallback da `src/config/navigationCategories.json`. Ogni card punta al proprio handle canonico. La voce madre continua ad aprire `/collections/rose`. Le collezioni sono popolate sul canale del sito. La [matrice aggiornata](MATRICE.md) registra conteggi, sorgenti e campioni.

**Esito delle verifiche.** Typecheck e build superati. 16 test Node e 28 prove browser di regressione superati, inclusi menu a 390, 768, 1280 e 1440 px, tastiera, workflow Marco, PDP, carrello e footer. Altre cinque prove browser sul candidato hanno confrontato il titolo della pagina, il numero di prodotti, tutti i titoli e i relativi link con una lettura indipendente della Storefront API per ciascuna figlia e per la madre.

Per importare l’intero candidato in preview resta valido il piano selettivo su eea309d descritto sotto. Se la preview contiene già esattamente 4720ee8, il delta applicativo successivo riguarda solo il JSON della navigazione. Per annullare la sola attivazione Rose ripristinare quel file da 4720ee8 in preview. Il controllo finale comprende il link madre e le quattro figlie a 390 e 1280 px. La produzione richiede un’autorizzazione separata.

## Candidato decisioni cliente · 9 dicembre 2026

**CLIENT_DECISIONS_READY · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il punto di partenza è la revisione sorgente Lovable `eea309dbfdd89478f336b2ef9dcaea8731d45f73`. Il suo ref interno non è disponibile nel repository GitHub. Il commit specchio `f44d622` ricostruisce il suo albero da `dc7efce` tramite il diff ufficiale Lovable. I contenuti dei sei file del diff sono stati confrontati con la lettura alla revisione pubblicata. Il workflow guidato e la gestione dell’autenticazione appartengono già alla baseline.

Il titolare ha approvato l’uso delle cinque fotografie ricevute, la destinazione madre temporanea per le quattro card Rose e la voce Termini subordinata alla disponibilità della policy Shopify. La matrice contiene provenienza e ID. L’Admin restituisce soltanto Privacy Policy e Storefront restituisce `termsOfService: null`. Stato **LEGAL_PAGE_MISSING**. Restano aperte le assegnazioni Alberi da frutto e Piccoli frutti. I sei metodi sono attestati da `paymentSettings`. Klarna rimane **UNKNOWN**.

### Import selettivo su Lovable

1. Ricontrollare il commit pubblicato e la base della preview. Se uno dei due è cambiato, confrontare nuovamente i file interessati prima dell’import.
2. Su una preview di eea309d applicare esclusivamente il delta applicativo tra `f44d622` e la testa di `codex/navbar-footer-decisioni-cliente`. I sei file sono `src/components/Footer.tsx`, `src/components/storefront/CategoryNavigation.tsx`, `src/components/storefront/HomeHeaderOverlay.tsx`, `src/config/legal.ts`, `src/config/navigationCategories.json` e `src/lib/storefrontPayments.ts`. Importare i rispettivi asset in `public/images/navigation/` e `public/images/payments/`.
3. Controllare il diff prima della sincronizzazione. Qualsiasi modifica ad Admin, PDP, autenticazione, catalogo, carrello o checkout richiede di fermare l’import. La checklist disciplina il collaudo della nuova preview.
4. In caso di regressione scartare il delta in preview e ripristinare eea309d. Un eventuale Publish richiede una decisione separata. Il ripristino in produzione non è stato esercitato.

**Verifica locale.** Typecheck e build superati. 16 test Node e 29 prove browser superati su navigazione, pagamenti, categorie, workflow guidato, Editor botanico e PDP. I test a 390, 768, 1280 e 1440 px controllano link, immagini, didascalie, account, ricerca e carrello. Un test apre separatamente le quattro card Rose. I test usano dati sintetici per i percorsi Admin. Le evidenze di preview sotto riportate riguardano il candidato precedente.

## Cronologia dei candidati precedenti

Candidato del 9 dicembre 2026. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** La rilettura pubblica di Online Garden restituisce `index-Bz0gXnwG.js`. Il branch parte da `9e38c1b66499b0bac4d05d9100bb55dbcbd49301`, che attesta quel bundle. Il workflow Marco `1b61444` rimane su un ramo separato. [Verbale della baseline](../editor-botanico-marco/fix-notifiche-hud/VERBALE.md)

## Indicazioni per design e contenuti

Su desktop le due promozioni lasciano spazio a carte fotografiche uniformi. Esterno presenta sei sottocategorie, Rose quattro. Frutto affianca il proprio gruppo alle tre collezioni autonome. Per le categorie autonome il collegamento principale apre direttamente la collezione e la griglia permette di esplorare gli altri reparti. Sotto 1280 px il menu laterale espande un solo gruppo alla volta. Il collegamento della prima carta apre la categoria genitore.

Il registro contiene didascalia integrale, chiave Shopify, originale, asset finale, dimensioni e alternative fotografiche. Sono state confrontate 30 immagini nelle 15 cartelle pertinenti. La foto di Esterno è quella già utilizzata per «Vivere l’esterno». Per Frutto, privo di cartella genitore, è stata riutilizzata la foto storica del reparto. Per Bulbi è stato recuperato lo scatto già associato a «Bulbi stagionali». I JPEG restano disponibili come fallback. Gli originali rimangono in Drive. [Matrice categorie e registro fotografie](MATRICE.md)

Fonte redazionale `categorie(Foglio1).csv`, SHA-256 `8a4afc2e775acb4969766767bbf9f9fdbab5578167a01de9f3fd9b033ca451e9`. La voce «rose gradifiore» usa il nome concordato «Rose grandiflore». Il registro riporta la grafia delle cartelle effettive anche dove differisce dal CSV. Le didascalie conservano il testo fornito, comprese «Gradiose» ed «esecuzioni semplici», da valutare in accettazione editoriale.

La lettura Storefront del negozio ha confermato tutti i 18 handle su 56 collezioni restituite. Gli URL mantengono il formato pubblico `/collections/{handle}`. Conifere passa sotto Esterno. Sempreverdi, Rampicanti / arbusti a spalliera, Vasi da esterno, Accessori e Altre categorie restano accessibili dal footer. La presenza di una collezione attesta la destinazione, mentre l’assortimento può cambiare.

## Informazioni legali e pagamenti

| Voce | Esito | Comportamento |
|---|---|---|
| Privacy Policy | Destinazione esterna pubblicata già in registro | Link esistente |
| Termini e condizioni di vendita | LEGAL_PAGE_MISSING. Shopify restituisce termsOfService nullo e nessuna pagina Storefront corrispondente | La sezione Informazioni leggerà il collegamento dal registro dopo l’approvazione |
| Cookie Policy, spedizioni, resi | Percorsi riservati nel registro esistente | Attivazione dopo disponibilità di una destinazione approvata |
| Contatti | Pagina interna e indirizzo email già in uso | Entrambi accessibili |
| Pagamenti | acceptedCardBrands indica Visa, Mastercard, American Express. supportedDigitalWallets indica Apple Pay, Google Pay e Shop Pay | Sei SVG ufficiali acquisiti dal CDN Shopify, serviti localmente. La disponibilità finale dipende dal checkout e dal dispositivo |
| Klarna | Attivazione non attestata | Escluso dal footer |

Il registro legale è in `src/config/legal.ts`. I loghi si trovano in `public/images/payments`; origine `cdn.shopify.com/shopifycloud/shopify/assets/payment_icons/`. Prima di modificare i marchi rileggere le impostazioni del negozio. [Registro legale](../../../src/config/legal.ts)

## Verifica tecnica e schermate

Typecheck e build Vite superati. La build segnala anche chunk superiori a 500 kB. Playwright Chromium ha superato 24 prove su menu, contenuti, href, immagini decodificate, footer, ricerca, account, carrello vuoto, Admin e PDP con fixture Dalia e Yucca. Le prove hanno bloccato la rete esterna. Il logo ospitato da Lovable e i font remoti possono risultare assenti nelle catture locali. La verifica account copre la navigazione pubblica alla rotta riservata. Per riprodurre usare `npm run test:editor-browser -- navigation-footer pdp-description editor.spec --workers=2`; la variabile opzionale `NAV_EVIDENCE` indica la directory di salvataggio.

| Viewport | LCP locale su Contatti | CLS osservato prima del menu | Menu | Footer |
|---:|---:|---:|---|---|
| 390 | 460 ms | 0 | [Menu mobile](evidenze/menu-390.png) | [Footer mobile](evidenze/footer-390.png) |
| 768 | 648 ms | 0,00043 | [Menu tablet](evidenze/menu-768.png) | [Footer tablet](evidenze/footer-768.png) |
| 1280 | 412 ms | 0,00132 | [Menu desktop](evidenze/menu-1280.png) | [Footer desktop](evidenze/footer-1280.png) |
| 1440 | 224 ms | 0,00110 | [Menu ampio](evidenze/menu-1440.png) | [Footer ampio](evidenze/footer-1440.png) |

Misura di laboratorio su Vite locale, una navigazione per larghezza. I valori sul traffico reale richiedono una rilevazione successiva al rilascio. Le 18 WebP pesano complessivamente 441.932 byte, da 10.166 a 46.948 byte ciascuna. Le 18 JPEG pesano 510.154 byte complessivi. Ogni carta richiede un solo formato. Il menu crea le immagini soltanto all’apertura.

## Accettazione cliente, rilascio e ripristino

1. Confermare i diritti d’uso degli scatti selezionati e verificare ritaglio, leggibilità e didascalie sulla matrice. Registrare eventuali correzioni editoriali.
2. Nella preview desktop aprire Esterno, Rose e Frutto con mouse e tastiera. Verificare ingresso nel pannello, focus visibile, tasto Escape e assenza di sovrapposizioni ai controlli. Da telefono e tablet aprire una categoria, seguire una carta e verificare la chiusura del menu.
3. Controllare sei marchi, Privacy, contatti e categorie storiche. Verificare Dalia, Yucca e apertura del carrello. Rileggere la policy di vendita se il titolare fornisce una nuova destinazione.
4. Dopo autorizzazione, allestire la preview Lovable dalla baseline pubblicata con il solo commit navbar/footer. Verificare il diff rispetto alla versione pubblica e fermarsi se comprende Admin, PDP o altri delta. Conservare l’identificativo della versione pubblicata prima di un singolo Publish frontend.
5. Rileggere il bundle e controllare immagini, URL, header e footer su mobile e desktop. In caso di regressione ripristinare la precedente versione frontend verificata oppure annullare il solo commit su quella stessa base e ripubblicare previa autorizzazione. Verificare di nuovo ricerca, menu, account e carrello. Il rollback interessa esclusivamente gli asset e il codice frontend.

## Import autorizzato in preview · 9 dicembre

La produzione serve ancora `index-Bz0gXnwG.js`. Il branch dedicato deriva dalla baseline pubblicata `9e38c1b` e include il candidato `a7c7137`. Correzioni per la preview: «Gradiose spighe» → «Grandiose spighe» e «esecuzioni semplici» → «coltivazione semplice». La matrice conserva le didascalie originali del CSV. Il progetto Lovable prima dell’import punta a `dc7efce`, con modifiche Admin e PDP successive alla baseline. Usare il selettore del branch dedicato. Il titolare ha autorizzato esclusivamente la preview. [Checklist cliente, diritti immagini e verifiche](CHECKLIST-CLIENTE.md)

**PREVIEW_READY.** Selezionato in Lovable il ramo dedicato al commit applicativo `dc35235`. Verificati in preview autenticata i sei gruppi a 390, 1280 e 1440 px, 18 aperture di collezione con controllo dell’H1, Privacy, contatti e sei loghi. In produzione permane `index-Bz0gXnwG.js`. [21 schermate e registro delle aperture](CHECKLIST-CLIENTE.md#evidenze-della-preview-remota)

## Correzione collezioni, pagamenti e policy

Il confronto dell’intero elenco prodotti ha identificato il mapping delle succulente e le assegnazioni Shopify riportate nella [matrice](MATRICE.md#controllo-degli-assortimenti-del-9-dicembre-2026). Il candidato conserva il percorso dell’immagine separatamente dall’handle collezione. L’unica didascalia aggiornata è «Bulbi di altissima qualità per fioriture spettacolari e una coltivazione semplice.»

Il footer legge `shop.paymentSettings` via Storefront pubblico. Le due liste determinano circuiti e wallet separatamente. La cache React Query è condivisa per negozio con freschezza di un’ora. In caso di errore mantiene l’ultima risposta valida della sessione o la rilevazione di riferimento del negozio. Una risposta valida vuota nasconde i loghi. I valori sconosciuti sono esclusi. La lettura del 9 dicembre ha confermato Visa, Mastercard, American Express, Apple Pay, Google Pay e Shop Pay. [Campi Shopify PaymentSettings](https://shopify.dev/docs/api/storefront/latest/objects/PaymentSettings)

**Klarna UNKNOWN.** Le liste Storefront non indicano lo stato di Klarna. Lo schema Admin accessibile di ShopifyPaymentsAccount espone l’attivazione generale del conto; la schermata dei pagamenti ha richiesto il login. Il logo resta nascosto. Il checkout è stato verificato con trasporto simulato per evitare la creazione di un carrello Shopify.

**Termini di vendita LEGAL_PAGE_MISSING.** Admin API del negozio ha restituito soltanto PRIVACY_POLICY tra le shopPolicies e Storefront ha restituito termsOfService nullo. La voce è già predisposta in Informazioni. La Privacy mantiene l’URL canonico Shopify.

**Riproduzione dei test.** Eseguire typecheck e build. Per i test offline usare `node --require ./ci/offline-network.cjs --import tsx --test scripts/tests/storefront-payments.test.ts scripts/tests/storefront-integration.test.ts`. Per acquisire un campione corrente usare `node --import tsx scripts/browser/read-collection-snapshot.ts > /tmp/og-collections.json`. Avviare `SHOP_COLLECTION_SNAPSHOT=/tmp/og-collections.json npm run test:editor-browser -- collection-assortment navigation-footer pdp-description editor.spec --workers=3`. Solo le due query Storefront in lettura sono ammesse durante il confronto reale.

**Preview e rollback.** Il branch è già selezionato nel progetto Lovable. Il push determina la sincronizzazione in anteprima. Verificare lo SHA importato, aprire Grasse e succulente, una sottocategoria Rose vuota e il footer. Per ripristinare il candidato precedente applicare il revert del solo commit di questo fix sul branch e verificare la preview rispetto a `407ac80`. Nessun ripristino dati necessario. Le cinque licenze fotografiche restano da confermare.

Esito sul candidato locale collegato al vero Storefront: 43/43 test browser, 5/5 test Node offline, typecheck e build superati. Il confronto ha coperto 1.571 presenze prodotto nelle 18 destinazioni, comprese tutte le pagine successive. Uno stesso articolo può appartenere a più collezioni.

La testa Lovable ha confermato il commit applicativo `b739dee`. Il commit concorrente preesistente `7d922a0` relativo a previewAuthStorage è stato conservato. Al controllo di fine lavoro il bundle pubblico è `index-Bnluu7Fs.js` sia su homepage sia su Contatti. Prima di pianificare un Publish ricostruire la baseline e il relativo punto di ripristino.

## Riconciliazione produzione del 9 dicembre 2026 — BLOCKED per il Publish

Alle 16:40 CET, richieste GET con rivalidazione a homepage, catalogo `/collections/all`, PDP Dalia Glory e `/admin/products` hanno restituito il medesimo ingresso `index-Bnluu7Fs.js` e `index-BocS3ZHY.css`. Si tratta della verifica degli asset delle rotte; l’accesso autenticato Admin non è stato esercitato. SHA-256 del JS pubblico: `72571d8bfcbdf4c300008b0bc70ba0904f893dbea11af23b9e9b067cf4c08f7a`. Fra i moduli serviti figurano `AllProducts-By3jX5R3.js`, `CollectionPage-BXb8RAtP.js`, `ProductsPage-DSwL567K.js`, `ProductDetailPage-s3SQSQQx.js` e `adminApi-DJdDboJG.js`.

| Evidenza | Rilevazione |
|---|---|
| Deployment servito | L’header x-deployment-id della homepage e del JS identifica la componente UUID `14656fc2-f982-8af0-8578-41e8957d79ef`. Per il vecchio JS, ancora in cache, la componente è `399dcd08-faaf-8624-95de-57fa363e6a3a`. |
| Evento Lovable | Il pannello del dominio onlinegarden.it indica «Modifiche dalla pubblicazione avvenuta 4 ore fa». Il JS corrente arriva con CF-Cache-Status BYPASS e l’HTML con DYNAMIC. L’asset precedente è un HIT. Due deployment e una pubblicazione recente sono attestati; operatore, trigger e SHA di quella pubblicazione rimangono UNKNOWN. |
| Differenza nei byte | I due ingressi JS misurano 712.263 e 712.266 byte. Normalizzando soltanto i suffissi hash dei riferimenti JS/CSS, la sostituzione di `thr_` con `thr[_-]` rende i due ingressi identici. Il ramo host `live--…` dell’adattatore preview riconosce sia il trattino sia l’underscore. |
| Limite del confronto | Entrambi gli ingressi portano agli stessi 39 nomi logici JS/CSS nel grafo esplorato. Sono leggibili tutti i 39 correnti e 4 dei precedenti. Per 35 moduli non è possibile certificare l’uguaglianza del contenuto storico. L’impronta del solo ingresso non certifica l’intero sorgente. |
| Cronologia Git | La baseline storica `9e38c1b` attesta Bz0gXnwG il 5 dicembre. Il 9 dicembre `407ac80` registra il collaudo alle 12:24 CET; `7d922a0` introduce il medesimo cambio dell’adattatore alle 12:35 CET; `b739dee` alle 12:45 conserva quel commit e integra il fix; `1cbe9fa` alle 12:46 aggiorna il verbale. |
| Revisione sorgente pubblicata | UNKNOWN. Il progetto indica `1cbe9fa` come testa della preview. Il registro deployment GitHub interrogato è vuoto. Il sorgente di `7d922a0` contiene già la nuova navigazione, mentre al bundle principale pubblico mancano i riferimenti alle foto del nuovo menu e la query FooterPaymentSettings. La corrispondenza della singola modifica non identifica quel commit come release pubblica. |

### Classificazione del delta

Il confronto sorgente riproducibile è `git diff --name-status 9e38c1b b739dee`. I suoi 87 percorsi si esauriscono nelle prime due righe. Le altre due righe descrivono il confronto separato con il workflow e il residuo non verificabile in produzione.

| Classe | Perimetro e trattamento |
|---|---|
| NAV_FOOTER | Sei sorgenti: Footer, CategoryNavigation, HomeHeaderOverlay, config/legal, config/navigationCategories e lib/storefrontPayments; 42 asset di navigazione e pagamento; quattro script di test/acquisizione; 34 percorsi documentali ed evidenze. Integrare solo la parte applicativa e gli asset per la build. |
| EXISTING_PRODUCTION | `src/integrations/supabase/previewAuthStorage.ts`: conservare il comportamento già osservato nel JS pubblico. Catalogo, checkout, Admin, PDP, permessi, bozze, API e configurazioni della release attiva devono rimanere sulla base effettiva. |
| MARCO_WORKFLOW | Conservare separatamente `1b614445fa39ecc9880dc3f760030c81325b5b71`. Le modifiche guidate interessano FieldCard, MarcoBotanicalEditor, MarcoCatalogTransfer, ProductReview, SourceWarningReview, WorkflowGuide, NewProductPage, ProductDetailPage e productDescription.css. Non sostituire i file Admin con snapshot del ramo Marco. |
| UNKNOWN | Le eventuali differenze di sorgente/build fra la revisione realmente pubblicata e la base storica oltre alla modifica osservata. Finché manca l’associazione deployment–SHA non è verificabile l’assenza di conflitti sull’intero frontend. |

### Integrazione e ritorno alla release attiva

1. Recuperare dal registro di hosting o da Lovable la ricevuta associata al deployment `14656fc2-f982-8af0-8578-41e8957d79ef`, con SHA sorgente o snapshot immutabile e procedura di ripristino selezionabile. Il target esatto è questo deployment, servito come Bnluu7Fs. La possibilità operativa di ripristinarlo resta da verificare.
2. Partire da quella revisione. Applicare selettivamente il delta NAV_FOOTER, mantenere il gestore di autenticazione già presente e verificare il diff della proposta contro la release attiva. Fermarsi davanti a differenze UNKNOWN o MARCO_WORKFLOW.
3. Verificare in preview menu, 18 collezioni, footer, catalogo, PDP, protezione Admin e checkout senza scritture. Per il Publish attendere conferma delle licenze delle cinque fotografie o sostituzioni approvate, quindi autorizzazione esplicita. In caso di regressione ripristinare il deployment identificato al punto 1 e confrontare di nuovo le quattro rotte e il digest del JS.

## Punto di ripristino della produzione (verifica 2026-12-09, sola lettura)

- Esito: `RESTORE_POINT_VERIFIED` a livello di revisione sorgente; deployment `14656fc2-f982-8af0-8578-41e8957d79ef` non collegabile con gli strumenti disponibili.
- Stato Publish ufficiale (impostazioni di pubblicazione Lovable): `published_at` 2026-12-09T11:33:26Z, `published_commit_sha` `eea309dbfdd89478f336b2ef9dcaea8731d45f73` (testa di `origin/_agent-publish`), visibilità pubblica. Il commit è riportato dalla piattaforma, non dedotto dagli asset.
- Asset serviti da onlinegarden.it al controllo: `index-Bnluu7Fs.js`, `index-BocS3ZHY.css` (coerenti, solo riscontro).
- Ripristino: selezionare in Cronologia versioni Lovable la versione del commit `eea309d` e ripubblicarla. Disponibilità della voce in cronologia e ripubblicazione non esercitate (nessun rollback né deployment creato).
- Candidato `b739dee` deriva da `9e38c1b`, non dalla revisione pubblicata `eea309d`: un merge diretto rimuoverebbe il workflow guidato Marco già live (WorkflowGuide, ProductReview, MarcoBotanicalEditor, ProductDetailPage, NewProductPage, FieldCard, SourceWarningReview, MarcoCatalogTransfer, CSS descrizione PDP, test `workflow-guided`). Integrare solo il delta navbar/footer/pagamenti/collezioni sopra `eea309d`.
- `previewAuthStorage.ts`: identico fra `eea309d` e `b739dee`. Nessuna differenza in `supabase/`. Carrello/checkout: nessun file modificato dal candidato.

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

## Commit di rilascio isolato (11/12/2026)
Base: produzione `3b30b581c9ed9e71816cd71ad9976f64fa91e924`. Ripristinati a 3b30b58: `src/adminv2/**`, `productDescription.css`, spec Admin/WorkflowGuide/PDP.
Diff codice vs 3b30b58: solo `src/components/storefront/CategoryNavigation.tsx`, `scripts/browser/navigation-footer.spec.ts` (+ docs, roadmap, AGENTS.md).
Menu 6/1/4/1/2/1; Rose → 4 sottocollezioni; 6 loghi pagamento dinamici. Build PASS, smoke 1280 PASS.
Termini: `LEGAL_PAGE_MISSING` (Storefront API "Online Store channel is locked"; nessun URL canonico pubblicato verificabile), link non abilitato.
Privacy: href invariato, ma oggi redirige alla pagina password Shopify → da verificare dal titolare.
Publish NON eseguito dall'agente.

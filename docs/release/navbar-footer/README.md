# Navigazione categorie e footer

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

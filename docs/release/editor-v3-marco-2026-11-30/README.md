## UAT Yucca del 30 novembre e candidato successivo

La prima prova reale della V3 ha conservato 155 parole su 312 grezze e coperto 2/15 fatti. Nel secondo riscontro comunicato dal titolare la descrizione finale contava 198 parole e copriva 4/15 fatti. Non è disponibile una misura grezza certificata per il secondo caso. Entrambe le prove lasciano aperta l’accettazione personale. Il candidato della stessa PR #83 recepisce il prompt di Marco e separa la revisione della bozza dal giudizio numerico. Il verbale seguente conserva la cronologia della versione precedente. [Candidato, prove offline e condizioni del pilota](../editor-botanico-marco/README.md)

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

# Rilascio isolato Product Editor V3 per Marco — 30 novembre 2026

## Riscontro post-Publish verificato

**LIVE:** frontend applicativo `d7ed284`, asset `index-DlsnAUKj.js`, chunk `NewProductPage-JO4sPuby.js` HTTP 200 con «Genera scheda completa con AI», «Anteprima cliente» e avviso di singola richiesta. URL https://onlinegarden.it/admin/products/new. Distribuite solo API e AI; ricevute sopra. Nessuna lettura binaria del runtime API disponibile.

Homepage, `/collections/all`, PDP `/products/rosa-jasmina-rampicante`, login shopper, `/admin/clienti-storici` e `/admin/products/new` HTTP 200 con contenuto atteso. Admin anonimo mostra login; non attesta accesso staff. Carrello con un articolo e checkout ospite Shopify «Check-out - Online Garden» raggiunto, zero ordini/pagamenti, nessun dato personale inserito; sola sessione browser effimera. Nessuna mutation di catalogo Shopify. Login shopper verificato prima del Publish e sorgenti Auth invariati; nessun OTP eseguito. Zero page errors nel percorso post-Publish.

Mobile 390×844: anteprima V3 con fixture sintetica 254 parole, 15/15 e 14/14, nessun overflow, una richiesta intercettata, nessun provider live. Screenshot verificato. Sessioni reali Marco/titolare indisponibili: non dichiarare UAT reale superata.

Lettura aggregata post-Publish: **5.450 clienti / 857 acquirenti / 4.593 senza acquisti / 952 acquisti**, un Editor con grant AI/bozze senza Admin, un Admin+Editor; invariati. Nessuna migrazione, modifica ruoli/grant, import, salvataggio prodotto reale, invocazione AI a consumo o ordine. Nessun cambio Worker/DNS/Cloudflare o funzioni archivio.

Scansione backend fresca: 0 criticità/warning, 1 informazione sullo storage pubblico delle immagini prodotto. La scansione deep salvata precedente contiene un warning storico sui log clienti e non è una nuova attestazione di questo delta; nessuna modifica fuori scope.

Rollback **non attivato**, procedura selettiva sopra. Il ritorno immediato nell’interfaccia è **Editor avanzato**; un ritiro del rilascio richiede ripristino dei soli file del manifest e nuovo Publish, non Revert globale.

**Punto 5 LIVE, UAT personale pendente. Punto 4 mapping/riletture integrati e testati simulati, attestazione di scrittura Shopify reale pendente e non autorizzata in questa consegna. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**


## Perimetro e baseline

Base corrente verificata: `365fd39`, checkout iniziale pulito, asset pubblico `index-Bi5xF2fv.js`. Nessun merge o cambio branch. Delta funzionale estratto dal candidato integrato #83/#78 `14cd12a82192e54156815100ce7e5689e03a8654`: soli moduli Admin per anteprima cliente, revisione per sezione, confronto, approvazione, conferme botaniche, salvataggio e recupero. Renderer editoriale aggiunto, non collegato a pagine storefront. Archivio e modale `CustomerArchivePage`, autenticazione, carrello, checkout, DNS, Cloudflare e Shopify invariati nel sorgente.

## Backend effettivamente distribuito

Deploy nominativo riuscito soltanto per:
- `product-admin-ai`: source/settings SHA-256 `00cd02ecfd3cbd7096d1e96f1ec63dbe9ec3e446511a2f8fc542f1cd25d96eb6`; marker osservato `admin-editor-v3-20261130-one-call`; contratto `online-garden-editoriale-it@3`, Gemini 3 Flash Preview invariato.
- `product-admin-api`: source/settings SHA-256 `6dac62a0d3586e7fc736ed2399dbf12132b2d8ae9486c95d6d0967ce836e8f26`; marker sorgente `admin-editor-v3-20261130`. Marker autenticato non riletto: sessione reale non disponibile.

Grafo API 44 moduli, AI 31, zero import sibling. API/shared già byte-identici al candidato integrato prima del nuovo marker; non introdotte migrazioni. Nessun deploy `woo-customer-archive`, nessun secret/config/grant cambiato. I checksum attestano il pacchetto inviato, non una rilettura binaria del runtime.

OPTIONS 200, POST con azione valida senza token o token invalido 401 per entrambe (ricevuta `edge-smoke.json`). L'azione sconosciuta AI è respinta 422 prima dell'autenticazione, senza dati o provider. Non utilizzata come prova del diniego autenticativo.

## TESTATO SIMULATO

- 102 test Node mirati PASS (V2/V3, comparatore Yucca, grants, mapping e sicurezza).
- 36 test Deno PASS (contratto descrizioni, servizio bozze, idempotenza, rilettura, owner PRODUCT/VARIANT e recovery).
- 8 test Chromium PASS: V3 completa, modifica isolata, confronto/annullamento, risposta incompleta, backend @2, grant mancante, recupero manuale, riapertura bozza interna, conferme storiche.
- Deno check dei due entrypoint PASS; grafo pacchetti PASS; compilazione automatica preview OK.
- Fixture completa: 254 parole, 15/15 fatti legacy e 14/14 distinti. Lo screenshot dopo modifica manuale mostra 255 parole. Sono risultati simulati, non qualità Gemini reale.
- Una sola chiamata provider nella generazione V3 iniziale, anche con grant SEO/tag: i candidati SEO/tag sono deterministici, marcati come derivati. Le revisioni AI mirate richiedono un comando ulteriore esplicito. Nessun retry aggiunto.
- Scarto di sezione/campo esclude il valore dall'applicazione, preservando gli altri contenuti. Una sezione necessaria scartata lascia l'approvazione bloccata per copertura.

## LIVE / letture e UAT pendente

Lettura aggregata prima del change: 5.450 clienti, 857 acquirenti, 4.593 senza acquisti, 952 acquisti; un Editor senza Admin con grant ai/drafts/description e un Admin+Editor. Nessun dato personale acquisito. Nessun ruolo o grant modificato.

Sessione del richiedente non disponibile (`auth-session --self` rifiutata); nessun utente creato né privilegi assegnati. Accesso reale di Marco e del titolare, generazione Gemini, salvataggio e riapertura reali **NON TESTATI**. I controlli Editor sono esercitati offline con grants sintetici e in browser con risposte simulate. L'UAT personale resta pendente.

## Punto 4 — mapping

| Contenuto accettato | Bozza interna | Destinazione remota preparata |
|---|---|---|
| Estesa | description | descriptionHtml PRODUCT |
| Breve | shortDescription | custom.short_intro, tipo verificato |
| SEO | seoTitle / seoDescription | seo.title / seo.description |
| Tag | tags | tags core |
| FAQ | botanical.faq, conferma individuale | custom.faq_prodotto JSON |
| Caratteristiche / punti di forza | botanical.key_features / key_benefits, conferma | custom.key_features / custom.key_benefits, codec JSON/liste/multilinea secondo definizione |
| Botanica | botanical, conferme/grant esatti | mapping di registro PRODUCT, preflight e read-back |
| Curiosità | solo anteprima/manuale senza grant | nessuna persistenza autonoma per Marco senza grant |

Salvataggio interno idempotente e confermato; nessuna generazione crea/sincronizza/pubblica Shopify. Il percorso remoto separato mantiene preflight, owner/type, switch sync, journal e read-back #78. **Punto 4 integrato e testato simulato; certificazione reale Shopify non eseguita né dichiarata chiusa.**

## Rollback selettivo verificabile

Frontend: ripristinare soltanto i file elencati in `rollback-delta.json` dalla base `365fd39`, eliminare soltanto i nuovi moduli elencati, poi pubblicare il frontend. Non usare Revert globale e non ripristinare altri file, DB, archivio, flags o ruoli. L'Editor avanzato resta già disponibile dalla V3.

Backend: artefatti storici `../admin-v2-consegna-2026-11-28/artifacts/rollback-api.tar.gz` (`f32989d`) e `rollback-ai.tar.gz` (`874f2d3`) ricontrollati per ogni file SHA-256, estrazione byte-per-byte PASS. Ridistribuire nominativamente la sola funzione interessata con il suo grafo shared, senza ridistribuire archivio. Non copiare config o secrets storici sui valori correnti. Queste sono baseline documentate recuperabili, non attestazione del precedente runtime né restore operativo già eseguito. Nessun rollback applicato.

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Nessuna AI reale, scrittura commerciale, migrazione o ordine effettuati dall'agente.

## Fix motore V3 · 30/11/2026 pomeriggio (dopo UAT reale FAIL)

**UAT reale Yucca 30/11 = FAIL** (2/15 fatti, 155 parole finali su 312 grezze). Stato UAT: **FAIL/PENDING** fino al prossimo singolo test manuale del titolare. Nessuna chiamata Gemini eseguita per diagnosi o test (gateway: ultima chiamata 14:08 UTC, quella del test utente; payload non conservato).

**Cause verificate offline**
1. Il validatore scartava l'intera sezione per una sola frase non supportata: il recupero per frase si disattivava se il testo *o la fonte* contenevano `generalmente`, `non`, `senza`… (la fonte pulita contiene «generalmente priva di fusto»).
2. Citazioni per RIGA: più atomi condividevano lo stesso indice, quindi copertura e validazione non distinguevano il fatto realmente usato.
3. L'audit "grezzo" rivalidava le frasi grezze: gli scarti del validatore finivano conteggiati come omissioni del provider (metrica gonfiata).
4. `hasUprightHabit` perdeva «portamento eretto ed è generalmente priva di fusto» (qualificatore del fusto attribuito al portamento); «avviene/arriva» impediva l'equivalenza della fioritura.
5. Introduzione derivata solo da «arbusto/albero sempreverde»: nessuna per «pianta sempreverde da fiore»; SEO/tag tautologici per lo stesso motivo.

**Patch** (`_shared/admin-ai-evidence.ts`, `admin-ai-description.ts`, `admin-ai-confirmed.ts`, `admin-ai-revision.ts`, `admin-ai-editorial-contract.ts`, `admin-ai-sections.ts`, `admin-ai-core.ts`, `product-admin-ai/provider.ts`, `draft-sheet.ts`; UI `customerArticle.ts`, `CustomerDraftEditor.tsx`, `ArticleRevisionPanel.tsx`): atomi con id univoco + riga d'origine, schema V3 con `atomIndices` obbligatorio; validazione frase per frase (scartata intera sezione solo se la frase esclusa è restrittiva o nega l'oggetto conservato); audit grezzo non rivalidato + conteggio separato «mai citati dal modello»; introduzione/botanica derivate da «pianta sempreverde da fiore»; SEO title con portamento, tag solo letterali dalle fonti (max 5); FAQ/caratteristiche deduplicate; banner **«Scheda incompleta – NON approvare»** (approvazione già bloccata); curiosità con avviso «Solo anteprima». Guardie invariate: numeri, misure organo/pianta, negazioni, famiglie, claim protetti. Modello invariato, una sola chiamata per click, nessun retry.

**Test OFFLINE (nessun Gemini)** — fonte 30/11 ricostruita dalla descrizione del titolare (testo esatto non disponibile: payload non conservato), fonte 27/11 conflittuale separata.
| Caso | Prima | Dopo |
|---|---|---|
| Risposta degradata ~300 parole (citazioni errate, claim inventati) | 0/8 fatti, 0 parole, 7/7 sezioni rifiutate | 5/8, 106 parole, gate **bloccato** (corretto) |
| Risposta atomica corretta 30/11 | n/d | 8/8, nessun blocco — prova OFFLINE, non della generazione live |
| Stelo vs pianta, negazione, «generalmente» omesso | bloccati | bloccati |
Node 127/127 (suite AI), nuovo `admin-ai-v3-atom-coverage.test.ts` 7/7; browser 43/46 (3 falliscono identici sulla base `9a5634d`: PDP metafield storici ×2, «AI descrizione esistente»); `deno check` PASS; build OK.

**Release**: deploy nominativo solo `product-admin-ai`, source SHA-256 `452405ed15cad38357e8f391fad2de17a57091b2416d4aaef0cde35e1e24d2e2`; OPTIONS 200, token assente/invalido 401. `product-admin-api` e `woo-customer-archive` **non** distribuite (l'API condivide solo tipi e una stringa di prompt che non usa). Rollback selettivo: ridistribuire `product-admin-ai` dal commit `9a5634d` (`git restore --source=9a5634d supabase/functions/_shared supabase/functions/product-admin-ai` + deploy nominativo); frontend: ripubblicare da `9a5634d`.

**Publish verificato**: commit `5cc0374`, asset `index-7EG2CTYO.js`, chunk `NewProductPage-DORxkD4M.js` (contiene «Scheda incompleta – NON approvare»); `/`, `/admin/products/new`, `/admin/clienti-storici` HTTP 200. Conteggi archivio non riletti in questo change (nessuna scrittura DB eseguita).

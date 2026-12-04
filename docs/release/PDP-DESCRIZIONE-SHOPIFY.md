# Regressione PDP · Descrizione estesa della Yucca gloriosa

**4 dicembre 2026 · Candidato frontend verificato su base Lovable `437738d`.** Il problema è stato riprodotto con una lettura pubblica Storefront della Yucca gloriosa. La fixture conserva titolo, descrizione testuale e descrizione HTML della stessa risposta. L’impostazione di Shopify e le descrizioni salvate non richiedono interventi.

## Causa e risultato visivo

La rotta prodotto carica i dati tramite `useProduct` e la query `GetProductByHandle`. La query precedente richiedeva soltanto `description`. Quel valore contiene 3.563 caratteri su una sola riga, con il passaggio letterale `fogliame.IrrigazioneL'irrigazione`. Il componente `Pdp` divideva la stringa sugli a capo e creava un unico paragrafo. La concatenazione era già presente all’ingresso del componente, prima di qualsiasi sanitizzazione.

Il campo `descriptionHtml` dello stesso prodotto contiene 32 paragrafi Shopify. Quindici contengono esclusivamente un titolo in grassetto. Il candidato visualizza i 32 blocchi nello stesso ordine: 17 paragrafi di corpo e 15 intestazioni. Il cliente può leggere o raggiungere con un lettore di schermo Irrigazione, Coltivazione e le sezioni successive. Margini, interlinea, liste e collegamenti ricevono stili circoscritti alla descrizione estesa. [Contratto Product della Storefront API](https://shopify.dev/docs/api/storefront/latest/objects/Product)

## Implementazione e compatibilità

La sola query di dettaglio richiede anche `descriptionHtml`. DOMPurify filtra tag e attributi tramite allowlist. Il renderer conserva paragrafi, separazioni, grassetti, corsivi, intestazioni, citazioni, liste e link consentiti. Un paragrafo che contiene esclusivamente un elemento in grassetto diventa un titolo di terzo livello sotto «Descrizione estesa». Il grassetto all’interno di una frase resta in linea. Il renderer elimina stili e attributi evento importati. Se l’HTML manca o dopo il filtro non contiene testo, React mostra i paragrafi di `description` come testo semplice. Le query catalogo e i componenti FAQ, benefici, caratteristiche e calendario mantengono il comportamento precedente.

## Verifiche e rilascio

- Typecheck e build Vite completati. **10 prove Playwright** su Chromium, con rete esterna bloccata e Storefront simulato. Confrontati tutti i blocchi della fixture con l’output su viewport da 390 e 1280 px, verificando ordine, testo, separazioni verticali, titoli e assenza di overflow della descrizione. Verificate anche la rotta prodotto, le liste, i link, il filtro del markup non ammesso, il fallback legacy, l’apertura di una FAQ e la presenza del calendario.
- **16 test del consumer benefici/caratteristiche** superati, comprese le rappresentazioni storiche dei metafield. [Fixture pubblica](../../scripts/tests/fixtures/pdp-yucca-gloriosa.json) · [Test di regressione](../../scripts/browser/pdp-description.spec.ts)
- Per il rilascio autorizzato pubblicare il solo frontend. Verificare sulla Yucca reale i primi due paragrafi, Irrigazione, Coltivazione e una FAQ da telefono e desktop. Controllare anche una scheda con testo semplice. La query di dettaglio trasferisce un campo aggiuntivo; markup personalizzato fuori allowlist può perdere la sua presentazione. Il rollback consiste nel ripristinare il bundle frontend precedente. Nessuna riscrittura dei prodotti.

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Verbale rilascio 2026-12-04

- Candidato `04a860aa81e75922e87cf624b6096479da5b0889`, figlio diretto della base distribuita `437738d`; 10 file importati byte-identici, commit di import `022dc43`. DOMPurify 3.4.18 già presente. Build PASS.
- Solo Publish frontend. Nessuna Edge Function, migrazione, scrittura Shopify/DB/metafield, chiamata AI.
- Bundle precedente (rollback): `index-hCLlImvo.js`. Bundle servito da `onlinegarden.it` dopo il Publish: `index-BNDr6_0B.js`.
- Collaudo reale (browser headless, 1280 e 390 px) su `/products/og-draft-3b789753-cc7f-4ac9-8080-ad3f2b4567e8` (Yucca gloriosa): due paragrafi introduttivi separati; «Irrigazione», «Coltivazione» e altre 14 sezioni come titoli distinti, ordine conservato; 511 parole, nessuna concatenazione rilevata; nessun overflow orizzontale (358/358 px mobile); FAQ, Punti di forza, Caratteristiche, Calendario presenti.
- Scheda storica `yucca-la-pianta-esotica-resistente-e-purifica-aria`: leggibile, ma contiene già HTML; il ramo testo semplice è coperto solo dai test offline. Catalogo `/products` carica i prodotti.
- Rollback: ripristinare il commit `437738d` e ripubblicare.

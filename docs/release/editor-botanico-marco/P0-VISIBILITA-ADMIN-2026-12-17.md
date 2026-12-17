# P0 · Visibilità Admin sulle bozze del team e verifica Shopify · 17 dicembre 2026

**Esito: `P0_EDGE_LIVE · FRONTEND_PREVIEW_READY · UAT_AUTH_PENDING`.** Stato di consegna invariato: **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

Base: frontend di produzione `cea0e91a9a8c8273ed1b1506a180719e2ff9694a`, `product-admin-api` `2461c20` (non toccata).

## Cosa è stato fatto

| Area | Modifica |
|---|---|
| Edge `product-admin-ai` | Nuovo modulo `marco-oversight.ts` con due letture: `marco_admin_list` e `marco_admin_open`. `index.ts`: +4 righe di instradamento. |
| Admin | «Bozze del team» in `/admin/bozze-editoriali` e anteprima in sola lettura `/admin/bozze-editoriali/team/:id`, con confronto campo per campo. |
| Test | `scripts/tests/marco-oversight.test.ts` (Deno, 7) e `scripts/tests/team-draft-audit.test.ts` (Node, 2). |

Non modificati: `marco-workspace.ts` (controlli di proprietà di `marco_open`, `marco_save`, `marco_generate`), `marco-sheet.ts`, `provider.ts`, prompt Gemini C.2, `product-admin-api`, database, ruoli, grant, quote, checkout, creazione idempotente, colori e FAQ.

## Regole di sicurezza

- Accesso solo con ruolo `admin` letto dal database dopo la verifica del token. Editor, Publisher e Tech Admin ricevono `FORBIDDEN` prima di ogni lettura.
- Il corpo accetta solo `action`, `offset` (elenco) e `action`, `id` (apertura). Qualunque altro campo, inclusi `userId`, `actor`, `productId`, `document`, è respinto con `MARCO_INPUT` prima di ogni lettura.
- Il modulo contiene solo `select`. Nessuna scrittura, RPC, chiamata Shopify o modello.
- L'elenco mostra il nome dell'autore dal profilo, mai l'identificativo utente. Le ricevute di creazione espongono stati, non valori.
- Le bozze agganciate a un prodotto (`product_id` valorizzato) non passano da qui: seguono i permessi della scheda prodotto.
- Il ruolo Admin non ottiene alcuna scrittura sulle bozze altrui: `marco_open`, `marco_save` e `marco_generate` su una bozza privata di un altro autore restano `FORBIDDEN` anche per Admin.

## Stati del confronto

| Colonna | Fonte |
|---|---|
| Salvato in Admin | riga in `product_current_values` del prodotto collegato |
| Approvato | `review_status = approved` |
| Uguale alla bozza | proiezione della revisione botanica confrontata con il valore del catalogo |
| Verificato su Shopify | rilettura attuale di Shopify tramite `get_product`, con identità verificata |
| Diverso da Shopify | la rilettura attuale differisce dal valore interno |
| In attesa di sincronizzazione | valore interno presente, assente su Shopify |
| Verificato alla creazione | Shopify non rileggibile ora: vale la ricevuta registrata alla creazione |
| Solo nella bozza privata | il campo non è mai stato trasferito al prodotto |

L'esistenza della bozza Shopify e la sincronizzazione dei singoli campi sono mostrate separatamente.

## Caso Yucca rostrata · letture reali del 17 dicembre 2026

| Elemento | Valore |
|---|---|
| Bozza botanica | `56ca4d0b-85a5-46f0-85c0-9915fdd7f562`, revisione 5, `ready`, `product_id` nullo, 19 sezioni compilate su 20 |
| Operazione | `c60b1585-a779-42f8-9c67-c7f51316dae6`, `VERIFIED_DRAFT`, stesso autore, `request_key` uguale all'ID della bozza |
| Prodotto interno | `390cfbc9-855f-4c4e-ae33-e966677143be` |
| Prodotto Shopify | `gid://shopify/Product/16138526949716`, creato come DRAFT; stato attuale non riletto in questo intervento |
| Eventi | `LOCAL_DRAFT` 15:43:02 → `IN_FLIGHT` 15:44:29 → `VERIFIED_DRAFT` 15:44:31 UTC |

Campi contenuti nell'operazione e riletti alla creazione:

| Campo | Admin | Shopify alla creazione |
|---|---|---|
| Titolo | `VERIFIED_ADMIN` | `VERIFIED` (nativo) |
| Descrizione | `VERIFIED_ADMIN` | `VERIFIED` (nativo) |
| Descrizione breve | `VERIFIED_ADMIN` | `VERIFIED` (`custom.short_intro`) |
| Fioritura | `VERIFIED_ADMIN` | `VERIFIED` (`custom.periodo_di_fioritura`) |
| Messa a dimora | `VERIFIED_ADMIN` | `VERIFIED` (`custom.periodo_di_messa_a_dimora`) |

Quindi i cinque campi salvati hanno raggiunto Shopify e sono stati riletti. Tutto il resto della scheda botanica non è mai partito.

## Causa

1. **Bozza «non collegata».** È il comportamento previsto: `marco_editor_drafts.product_id` identifica soltanto le revisioni di prodotti già in catalogo. Per un prodotto nuovo il legame è l'operazione di creazione, che usa l'ID della bozza come chiave di richiesta. Il legame esiste ed è univoco (indice unico autore + chiave). Era però visibile solo all'autore, perché la ricerca filtra sull'utente che apre la scheda.
2. **Solo cinque campi.** Il trasferimento dalla scheda botanica alla nuova bozza è volontario e campo per campo («Prepara questo campo»). L'operazione contiene titolo, descrizione, descrizione breve e due calendari confermati a mano. Nessun'altra destinazione botanica è nel contenuto dell'operazione, quindi non è stata salvata né inviata. La descrizione salvata è di 1.076 caratteri e non contiene alcun titolo di sezione: corrisponde alla sola «Descrizione lunga», senza le sezioni che la proiezione avrebbe accodato. La descrizione breve coincide con quella della bozza. SEO titolo e descrizione sono vuoti anche nella bozza.
3. **`shopify_verified_at` nullo.** La creazione registra la rilettura nella ricevuta dell'approvazione, non sulle righe dei valori. Lo stato `pending_publish` delle cinque righe indica «non pubblicato», non «non arrivato a Shopify».

## Rimedio proposto · non eseguito

- Marco apre il prodotto già creato dal collegamento «Apri il prodotto già associato e verifica l'operazione» (`/admin/products/390cfbc9-…?gestione=1&scheda=56ca4d0b-…&revisione=5`), prepara i campi mancanti uno alla volta, li salva e li sincronizza sullo stesso DRAFT. Il suo grant copre tutte le destinazioni interessate.
- Nessun secondo prodotto: la chiave di richiesta della bozza è già consumata e una ripetizione restituisce la stessa operazione.
- Nessun riaggancio automatico di `product_id`: cambierebbe il significato della colonna. Con più operazioni sulla stessa chiave la consultazione segnala l'ambiguità e non sceglie.
- Miglioria facoltativa, da autorizzare: registrare la rilettura di creazione anche sulle righe dei valori, così la scheda prodotto mostra «verificato» senza passare dalla ricevuta.

## Verifiche

| Verifica | Esito |
|---|---|
| Deno `marco-oversight.test.ts` + `marco-workspace.test.ts` | 12/12 |
| Node `team-draft-audit.test.ts` | 2/2 |
| `deno check` di `product-admin-ai/index.ts` | PASS |
| Build e typecheck della piattaforma | OK |
| Browser isolato con risposte sintetiche, Admin a 1280 e 390, Editor a 1280 | PASS: nessun campo di testo o comando nella vista, nessuna chiamata di scrittura, nessuno scorrimento orizzontale; l'Editor non vede elenco né contenuti |
| Regressione Node su confezionamento, trasferimento, handler e servizio operativo | 94 PASS, 10 FAIL identici alla base `cea0e91` prima delle modifiche |
| Deploy `product-admin-ai` | 17/12/2026 16:11 UTC, SHA-256 inviato `bc6c6e825c5e212ef2bd4d2e6671f00247ce2bb05cf7b0fd69ea21d38bed4a5c` |
| Marker attivo | `marco-validator-v2-c2-rc1-20261214`, invariato |
| `marco_admin_list` e `marco_admin_open` senza sessione valida | 401 `UNAUTHENTICATED` |
| Richieste AI in corso prima del deploy | 0 |

## Limiti

- Nessuna sessione Admin reale: l'accesso del titolare alla bozza di Marco è provato solo con test e risposte sintetiche. `UAT_AUTH_PENDING`.
- Il frontend non è pubblicato: «Bozze del team» compare in produzione solo dopo il Publish.
- Lo stato attuale del prodotto su Shopify e i valori campo per campo non sono stati riletti in questo intervento; la tabella li rilegge quando l'Admin apre la pagina.
- Nessuna scrittura Shopify, migrazione, modifica a ruoli, grant, quote o dati; nessuna generazione Gemini.

## Rollback

- Frontend: revert del commit di questo intervento.
- Edge: ridistribuire `product-admin-ai` dalla revisione `cea0e91`. Le due azioni aggiunte sono sole letture; senza di esse il resto del servizio è identico.

## 17 dicembre 2026 · Attivazione richiesta dall'utente

Il titolare chiede accesso Admin in sola lettura alle bozze private di Marco e confronto tra dati interni e Shopify. Deploy frontend richiesto tramite Lovable per la revisione `52c5fc38515c5427eed6a0d4eb183318d2903aa2` con ID `81b9d00b-c99e-5df8-bf3b-30d1102bd62c`. La chiamata di deploy ha risposto `pending`; il progetto risulta `ready` e pubblicato nel pannello, ma la propagazione della nuova interfaccia su `onlinegarden.it` non è stata attestata con una lettura indipendente del bundle in questa verifica. Non registrare `FRONTEND_LIVE` prima di tale verifica.

La query diretta Lovable Cloud delle ricevute `admin_catalog_approvals` ha confermato sul prodotto Yucca GID `gid://shopify/Product/16138526949716` la creazione `create_shopify_draft` con cinque campi in stato `VERIFIED`: titolo e descrizione nativi; `short_description`, `periodo_di_fioritura`, `periodo_di_messa_a_dimora` nei metafield. Questo corregge la lettura delle sole righe `product_current_values`, dove `shopify_verified_at` nullo non significa mancata verifica alla creazione. Le restanti sezioni botaniche non figurano nell'operazione di creazione e richiedono trasferimento sul prodotto DRAFT esistente, non una seconda creazione.

Nessuna nuova scrittura sui prodotti Shopify effettuata durante questa verifica. Test autenticato dell'accesso Admin reale ancora in attesa; permessi Editor sulle bozze private invariati. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## 17 dicembre 2026 · P0 UX sincronizzazione nuova bozza (revisione 9)

Segnalazione reale: l'Editor Marco apre `/admin/products/390cfbc9-855f-4c4e-ae33-e966677143be?gestione=1&scheda=56ca4d0b-85a5-46f0-85c0-9915fdd7f562&revisione=9` e non trova il pulsante principale `Aggiorna Shopify`. La causa frontend è osservabile da `ProductDetailPage.tsx`: `simple` e `unified` sono disabilitati da `params.has('gestione')`; la vista è per il trasferimento catalogo, non il workspace V4 unificato. La vista ordinaria usa `/admin/products/390cfbc9-855f-4c4e-ae33-e966677143be`. Il collegamento interno Shopify risulta `VERIFIED_DRAFT` e punta a `gid://shopify/Product/16138526949716` (rilettura DB del 17 dicembre). La bozza originale `56ca4d0b-...` è in stato `ready`, revisione 9, con 19 testi: non ricreare prodotto.

**Azione immediata proposta:** aprire la URL della scheda prodotto senza `?gestione=1&scheda=...&revisione=...`; dopo il salvataggio dei valori preparati l'Admin V4 deve mostrare il riepilogo dei campi inviabili se le capability e gli stati lo consentono. Se il comando manca anche nella vista ordinaria, non affermare che la sincronizzazione sia operativa: diagnosticare le capability `canSync`, `identityVerified`, `syncState`, `reviewStatus`, `shopifySyncAllowed` per l'account Editor.

**UX da rifinire:** nella vista `gestione=1` mostrare un comando esplicito `Vai ad Aggiorna Shopify` alla scheda ordinaria, disabilitato o accompagnato da spiegazione se esistono modifiche non salvate; distinguere trasferimento dalla bozza botanica, salvataggio interno e invio reale; non autorizzare nuovi ruoli, non creare duplicati, non effettuare invii automatici. Stato: **P0 OPEN, nessun codice modificato o Publish per questa segnalazione**, SAL ufficiale 57,75%, PENDING_CLIENT_ACCEPTANCE.

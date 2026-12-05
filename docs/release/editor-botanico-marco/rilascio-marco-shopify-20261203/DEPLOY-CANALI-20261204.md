# Deploy selettivo anteprima canali — 4 dicembre 2026

**BLOCKED nella verifica finale; deploy selettivo SUCCESS · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Autorizzazione e corrispondenza

GO del titolare: esclusivamente `product-admin-api`, fix `preview_catalog_lifecycle` del commit `ee88114a9435e92e74960b32675af24b0f99ac1f`. Release applicativa corrente `4ebc55c4fc01bb69b4efed7a31139368633aa123`. Nessun cambio ramo, merge o modifica funzionale aggiuntiva.

La chiusura delle dipendenze relative dell'entrypoint contiene 44 sorgenti; l'unico file diverso dalla release precedente è `supabase/functions/_shared/admin-catalog-commerce.ts`. La patch omette `deliveryProfile` soltanto nell'anteprima e preserva snapshot delle mutazioni, autenticazione, grant e guardie. Test offline **11/11 PASS**, rete negata; `deno check` dell'entrypoint **PASS**.

## Riferimenti registrati prima del deploy e rollback

- Sorgente precedente recuperabile: commit `4ebc55c4fc01bb69b4efed7a31139368633aa123`, stessa chiusura di 44 file. SHA-256 inventario precedente: `c18a1f178e0c8b7b8968c0b50f41774476b7ae481699d014a5adaefd4a341700`.
- Ricevuta storica dell'API precedentemente distribuita, source/settings: `e143aa4b7a9e00040f1430d4ac2f6be67d3df67a39fa76756bbe8365f7834611`.
- Inventario sorgenti candidato: `dec65dd855ccef6cb69f306d4414023dc82c54455a0c2e3df741bee55b9f655d`.
- Modulo corretto SHA-256: `edb55bd6788758a37bf7fd91722ef1d92e32e8ff8ecb9ed55f5b1880f6eaeaaa`; modulo precedente: `be7dfe74778176dc3595ab67b9a8d9b529366f5b7e211526c328f37e0688a36d`.
- Inventario completo e algoritmo del checksum: `deploy-canali-20261204.json`. Le impronte identificano sorgenti locali inviati, **non** una rilettura binaria del runtime; non sono confrontabili con checksum storici calcolati con altra procedura.
- Rollback selettivo, soltanto previa autorizzazione: ripristinare il modulo precedente dalla release indicata e ridistribuire solo `product-admin-api`, mantenendo gli altri 43 sorgenti e la configurazione corrente. Ripristinerebbe il difetto dell'anteprima. Nessun rollback eseguito né restore runtime collaudato.

## Verifica eseguita e blocco concreto

Distribuita **una sola volta** e soltanto `product-admin-api`. Lo strumento conferma SUCCESS e restituisce il checksum **source/files/settings inviati** `4c6f5c1b8b76844def1bc942263349ddc9c0d1db781efc17f4d78cc4b4f48217`. Nessun deployment ID numerico né checksum binario rileggibile esposto; il riferimento sorgente resta `ee88114a9435e92e74960b32675af24b0f99ac1f`. Non è stata distribuita `product-admin-ai`.

Primo controllo con la sessione preview trasmessa dallo strumento: **HTTP 401 UNAUTHENTICATED**, token non valido/scaduto. Ottenuta poi legittimamente la sessione `--self` del titolare, senza impersonazione di altri utenti o modifica credenziali/ruoli. Account confermato tramite `getUser`; il browser ha aperto la pagina Admin riservata. La richiesta autenticata via client browser, `preview_catalog_lifecycle` con operazione di **sola anteprima** `archive_catalog_product`, UUID interno `360ad7b9-258d-4c6a-af22-40182abdc6bc`, restituisce **HTTP 400 VALIDATION_ERROR — Azione non autorizzata.** Non eseguita l'azione di archiviazione né preparata alcuna approvazione.

La successiva sola lettura `get_admin_context` conferma ruoli `admin` e `editor`, `ordinaryCatalog:true`, `canSync:true`, ma **`lifecycleActions:[]`**. Il predicato invariato `lifecycleAllowed` richiede anche il grant personale specifico (`product_archive` per questa anteprima); il controllo iniziale del gestore nega la richiesta **prima dello snapshot Shopify**. Questo è il blocco concreto attuale, distinto dal precedente `deliveryProfile`. Nessuna capacità è stata aggiunta per aggirarlo. Il comando di anteprima non è disponibile nella pagina per questa sessione; nessuna verifica visiva del riepilogo conclusa.

La sola lettura autenticata `get_product` conferma `ok:true`, mapping esatto `gid://shopify/Product/16061305782612`, **DRAFT**, `identityVerified:true`, dati Shopify live disponibili. Il marker autenticato della funzione resta `admin-editor-v3-20261130` (non univoco). Le risposte autenticate attestano disponibilità della funzione; **non** attestano l'esecuzione del ramo corretto dello snapshot, fermato dal grant.

**HTTP 200 dell'anteprima e numero pubblicazioni APP non attestati in questo mandato.** La precedente query diretta del rapporto incidente rilevava zero pubblicazioni APP con paginazione completa, ma non viene presentata come nuovo risultato dell'endpoint distribuito né dedotta dal DRAFT. Non eseguiti altri tentativi dell'anteprima dopo il rifiuto autenticato. Per completare serve una sessione con il grant lifecycle specifico già autorizzato; qualunque modifica ai grant resta fuori da questo GO e richiede autorizzazione separata.

## Operazioni e divieti

- **Zero scritture Shopify**: nessuna creazione, update, pubblicazione, archiviazione o cancellazione; nessun nuovo prodotto tecnico.
- Nessuna AI, altra Edge, Publish, migrazione, modifica quote/permessi/configurazione o rollback.
- Test offline 11/11 PASS e controllo Deno PASS; preview automatica `build OK`. Le mutazioni dei test sono solo sintetiche, rete negata.
- Evidenze minimizzate nel JSON del deploy, senza credenziali, sessioni o PII. Screenshot provvisorio solo di caricamento, non usato come prova del risultato.
- Il commit che registra questo verbale costituisce il riferimento documentale GitHub finale; sorgenti applicativi identici a `ee88114`, frontend pubblicato invariato.
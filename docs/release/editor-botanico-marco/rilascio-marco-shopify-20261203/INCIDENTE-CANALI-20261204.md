# HTTP 500 anteprima canali — 4 dicembre 2026

**FIX READY, NON DISTRIBUITO · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Causa dimostrata

Baseline applicativa `4ebc55c4`, HEAD documentale iniziale `5649968`, ramo di lavoro esistente `codex/ai-product-editor-v3-20261127`; nessun cambio ramo/merge.

Il log live delle 09:46:37 UTC registra `preview_catalog_lifecycle`, `INTERNAL_ERROR`, hint `Error`. Prima di chiamare `LifecycleChannels`, il gestore esegue `mappedCatalogProduct` e la query `DeliveryProduct`, che seleziona `ProductVariant.deliveryProfile{id}`.

Ripetuta **soltanto la query di lettura** sul GID `gid://shopify/Product/16061305782612`: Shopify HTTP **200**, versione effettiva **2026-10**, prodotto parzialmente disponibile ma errore GraphQL **ACCESS_DENIED**, messaggio **Access denied for deliveryProfile field.** e percorso `product.variants.nodes[0].deliveryProfile`. Il client comune rifiuta correttamente ogni risposta con errori GraphQL e solleva `Error`; il catch API generico restituisce **500 INTERNAL_ERROR**. Non è un guasto di disponibilità né una sessione Admin respinta: manca accesso a un campo preliminare estraneo alla lettura dei canali. Non si richiede di ampliare gli accessi.

## Query dei canali e lettura attendibile

La query **originale e invariata**:

```graphql
query LifecycleChannels($id:ID!) {
  product(id:$id) {
    resourcePublicationsV2(first:100,onlyPublished:false) {
      nodes { isPublished publishDate publication { id name } }
      pageInfo { hasNextPage }
    }
  }
}
```

ha restituito HTTP 200, header API **2026-10**, nessun errore GraphQL, `nodes:[]`, `hasNextPage:false`. Anche una lettura esplorativa con `publication{id catalog{title}}` è riuscita; **non integrata**, perché non è la causa del problema. La documentazione pubblica non elenca più `Publication.name`, ma il servizio reale lo accetta nella query originale: nessuna modifica speculativa di tale campo o di `onlyPublished`.

Verifica successiva tramite **client applicativo e helper corretti eseguiti localmente**, senza deploy e senza accesso al database: snapshot del medesimo GID, DRAFT, una variante, collezioni complete; query originale dei canali con versione esatta verificata, zero nodi e paginazione completa. Nessuna deduzione dallo stato DRAFT.

**Ambito:** `resourcePublicationsV2` senza `catalogType` restituisce le pubblicazioni APP, cioè i canali applicativi Shopify, comprese quelle programmate/staged grazie a `onlyPublished:false`. Zero pubblicazioni in questo ambito; non è un'attestazione separata dei cataloghi B2B/mercato. L'endpoint Admin pubblicato non è stato corretto né dichiarato PASS.

## Delta minimo

- `supabase/functions/_shared/admin-catalog-commerce.ts`: estrazione dello snapshot in `readCatalogSnapshot`; **soltanto** `preview_catalog_lifecycle` omette `deliveryProfile`. Tutti gli altri campi, mapping, guardie d'identità e grant restano; le mutazioni e le altre operazioni continuano a richiedere il profilo spedizione. La sola anteprima distingue accesso negato, errore GraphQL, versione inattesa e provider indisponibile con dettagli tipizzati e senza esporre il body provider; una risposta incompleta rimane bloccata.
- `scripts/tests/admin-lifecycle-preview-snapshot.test.ts`: quattro test nuovi sintetici; profilo negato riprodotto, preview corretta, snapshot altre azioni preservato, classificazione errori e risposte parziali/GID estraneo bloccati.
- Documentazione: `AGENTS.md`, `roadmap.md`, `docs/PROJECT_STATUS.md`, verbale precedente e presente incidente.

## Test e limiti

Eseguiti il 4 dicembre 2026 UTC:

```text
deno test --no-config --no-npm --frozen --lock=ci/deno-ci.lock --no-check --allow-read --allow-env --deny-net scripts/tests/admin-lifecycle-preview-snapshot.test.ts scripts/tests/admin-catalog-lifecycle.test.ts
11 PASS, 0 FAIL (4 nuovi + 7 lifecycle)
deno check --no-config --no-npm --frozen --lock=ci/deno-ci.lock supabase/functions/_shared/admin-catalog-commerce.ts
PASS
Preview build automatica: build OK
```

Le mutazioni nei sette test preesistenti sono esclusivamente sintetiche. Le letture reali hanno eseguito solo query Shopify sul medesimo prodotto; nessun POST di mutazione, creazione, update, pubblicazione, archiviazione o cancellazione. Nessuna AI, modifica quote/grant, migrazione, accesso/scrittura database o modifica configurazione. Nessun frontend modificato. Le prove Editor/metafield/Marco concluse non sono state ripetute.

## Rilascio e rollback

Serve un **nuovo GO per il solo deploy `product-admin-api`**, includendo il delta del modulo condiviso. Non serve distribuire `product-admin-ai` o altre Edge né Publish frontend. Nessun deploy eseguito in questo mandato. Dopo GO: ripetere solo l'anteprima autenticata sullo stesso prodotto e confermare canali/assenza errori; nessuna azione di ciclo vita.

Rollback sorgente mirato: versione pre-patch del solo `admin-catalog-commerce.ts` da `5649968`; nessun rollback globale dell'Editor, Restore, modifica SQL o dati. Anche il rollback richiede deploy autorizzato e ripristinerebbe il difetto dell'anteprima. Il commit contenente questo documento identifica la patch e il verbale; il salvataggio Git non equivale al deploy runtime.

Fonti pubbliche consultate: documentazione Shopify Admin GraphQL 2026-10 `Product.resourcePublicationsV2` e `Publication`. Evidenze reali minimizzate nel file `channel-readback-20261204.json`, senza credenziali, sessioni o dati personali.
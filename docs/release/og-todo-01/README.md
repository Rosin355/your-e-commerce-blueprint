# OG-TODO-01 · Colori della pianta

16 dicembre 2026 · Priorità operativa prima della revisione massiva · **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

**Esito** · Candidato frontend in [preview catalogo](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/collections/all) e [preview Admin](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/products), con accesso Lovable. La modifica reale dei colori per Marco è bloccata. Non iniziare la classificazione massiva finché il primo salvataggio e la sincronizzazione non sono abilitati e verificati su un prodotto autorizzato.

## Revisioni e confini

- Produzione [`8ca62a16807abcba5bc264f2624419d87e9c2b55`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55). La cronologia di rilascio corrisponde agli asset pubblici della home e dell’Admin. Il 16 dicembre alle 13:55 UTC gli asset erano ancora `index-BN31myH-.js` e `admin-operational-core-Cl0_r7Nj.js`, con avanzamento Shopify, fasi e preparazione delle informazioni AI.
- Branch `codex/og-todo-01-colori-admin-v4` con [applicazione e test](https://github.com/Rosin355/your-e-commerce-blueprint/commit/ba4a137314d951f3f57799a4381f826bbfffdabf) e [correzione di spaziatura](https://github.com/Rosin355/your-e-commerce-blueprint/commit/6eab3cd2ac2b8b4d654c23a6fdd2e470b32c7359). I test e il verbale restano sul branch dedicato.
- Lovable `codex/navbar-categorie-footer` · [primo import](https://github.com/Rosin355/your-e-commerce-blueprint/commit/381010189d67cff7c280833ce25f91d190c7a6a3) e [preview finale](https://github.com/Rosin355/your-e-commerce-blueprint/commit/f0c829891b3a1427d2cbe36697c9a64e1009a0c8) `f0c829891b3a1427d2cbe36697c9a64e1009a0c8`. Lovable indica progetto `ready` e revisione `completed`. Il [delta completo](https://github.com/Rosin355/your-e-commerce-blueprint/compare/8ca62a16807abcba5bc264f2624419d87e9c2b55...f0c829891b3a1427d2cbe36697c9a64e1009a0c8) riguarda 11 file sotto `src`. Import selettivo sopra la produzione, conservando `previewAuthStorage.ts`. Git tree di `src` uguale a `529b7a151409873cc2bbd68b8dc1979538a05c21`. Confrontati 401 file tracciati in `src` e `supabase/functions` con la copia testata.
- Nessun Publish, deploy Edge, migrazione, modifica ai permessi o ai prodotti, richiesta all’agente Lovable o generazione Gemini. C.2 `marco-validator-v2-c2-rc1-20261214` resta il backend già documentato. Non è stato invocato per il collaudo. Nessuna modifica a SKU, prezzi, inventario, varianti, fotografie, checkout o autenticazione.

## Verifica Shopify e contratto dati

| Campo manuale Admin | Metafield Shopify PRODUCT | Lettura Storefront | Uso |
| --- | --- | --- | --- |
| Colore della fioritura · `colore_fiore` | `custom.colore_fiore` | `flowerColor` | Catalogo e categoria |
| Colore del fogliame · `colore_foglia` | `custom.colore_foglia` | `leafColor` | Catalogo e categoria |

Entrambe le definizioni sono `single_line_text_field`, con accesso Storefront `PUBLIC_READ` e senza convalide aggiuntive. Il registro Admin usa testo, `manual_only=true`, `ai_allowed=false`. Si scrive un solo valore testuale per campo, ad esempio `Bianco, Rosa`, deduplicato nell’ordine della palette. Il lettore ignora maiuscole e spazi esterni e riconosce i separatori virgola, punto e virgola e barra verticale. Il confronto richiede un nome intero. I testi storici fuori palette sono protetti. Nessuna deduzione da nome, descrizione, AI o variante.

`shopify.flower-color` e `shopify.foliage-color` sono liste di riferimenti a metaoggetti di definizioni diverse. Restano separati. Nessun doppio invio, nuovo metafield o nuova tabella. I colori sono dati di prodotto e il filtro usa l’unione dei due campi. Un prodotto conta una sola volta per colore. La PDP e il formato acquistabile restano invariati.

Le definizioni PRODUCT sono state lette tramite [Admin GraphQL](https://shopify.dev/docs/api/admin-graphql/latest/queries/metafieldDefinitions). Nel campione iniziale dei primi 100 prodotti Admin i quattro campi erano assenti. Il campione non misura l’intero negozio. Le due query [Storefront per i metafield](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/metafields) sono state verificate anche in sola lettura su catalogo e categoria Rose. La validazione statica Storefront è stata svolta sullo schema 2026-10, dato che il validatore non esponeva il fallback 2025-07 del progetto. Avviso preesistente su `ProductOption.values`. Versioni API invariate.

Tra 1.347 prodotti visibili risultano due valori fiore e due valori foglia. Solo «bianco» è un nome della palette. «rosso porpora», «verde intenso» e una descrizione stagionale del fogliame restano invariati. In Chrome sulla preview `3810101`, 1.194 disponibili e 153 esauriti, **Bianco 1** seleziona esclusivamente **Abelia Grandiflora Compacta**. La deselezione ripristina il catalogo. Il successivo delta riguarda solo la separazione di due classi CSS nel filtro.

## Comportamento e rischi

- Admin · Due palette indipendenti di 11 colori. Gli interventi manuali confluiscono in **Salva bozza** con conferma esplicita e `update_field` su catalogo interno. La revisione botanica rimane separata. Il solo colore non richiede generazione o salvataggio di testi. Versione, hash Shopify e identità del prodotto sono controllati. Dopo ogni salvataggio si rilegge il campo. Le operazioni sono sequenziali e un errore sul secondo campo non annulla il primo.
- **Aggiorna Shopify** riprende il riepilogo V4 per i soli cambiamenti autorizzati, approvati e di origine manuale per i colori. Barra e ricevute indicano la verifica campo per campo. Un errore richiede di verificare lo storico prima di riprovare. Nessuna cancellazione automatica, conversione di valori storici o assegnazione AI.
- Catalogo · Il filtro Formato è stato rimosso dalla sola UI del catalogo. Almeno un colore selezionato deve comparire in almeno uno dei due campi. Ricerca, disponibilità e prezzo restringono il perimetro dei conteggi. L’ordinamento e la paginazione agiscono sui risultati. Senza selezione tutti i prodotti restano reperibili. Solo i colori presenti sono proposti, mantenendo deselezionabili quelli attivi anche a zero.
- Categorie · Prime schede subito disponibili, pagine successive lette per cursore in background con deduplicazione per ID. Conteggi completi prima dell’attivazione del filtro. Il caricamento completo aumenta le richieste nelle categorie grandi. Un errore di rete consente di riprovare senza presentare conteggi parziali.

## Cosa manca per l’uso reale di Marco

1. Il registro `product_field_definitions` contiene già le due definizioni botaniche editabili e pubblicabili. In `admin_catalog_capabilities` nessuno dei due profili catalogo abilitati include le due chiavi in `field_keys`. Anche `CLIENT_FIELD_KEYS` in `_shared/admin-catalog-policy.ts` le esclude. Il solo grant non risolve il blocco.
2. Per abilitare la prima compilazione serve autorizzare separatamente un intervento su `product-admin-api`. Limitare la policy di modifica e sincronizzazione alle due chiavi per i profili autorizzati. Allineare `capabilities.ts` e `_shared/admin-v2-validation.ts` alla creazione manuale con versione iniziale zero, mapping esatto e controllo dei colori lato server. Tenere disabilitati i percorsi AI.
3. Allineare con autorizzazione distinta la funzione SQL `public.admin_update_product_field`. Il corpo letto ha MD5 `e128c5e43154ee9bcad2438f74452ece`. La lista `v_pdp_keys` non comprende le due chiavi. Verificare nuovamente la versione prima di intervenire. Conservare controlli nominativi, permessi, versione, lock e tracciabilità. Le tre righe locali storiche risultano protette. Nessuno sblocco automatico.
4. Abilitare solo i profili indicati dal titolare per queste due chiavi, senza estendere i ruoli generali. Dopo autorizzazione specifica, verificare su un solo prodotto concordato salvataggio, riapertura, invio, ricevute, rilettura Shopify e reperibilità nel catalogo. Verificare il rifiuto per un profilo non abilitato. L’accettazione finale di Marco resta distinta.

## Test e schermate

| Verifica | Esito |
| --- | --- |
| Typecheck e build con configurazione locale V4 | Superati. Avviso Vite per bundle sopra 500 kB |
| ESLint sugli 11 file | 0 errori, 3 avvisi già presenti in MarcoBotanicalEditor |
| Node offline | 94 superati, inclusi mapping con resolver e serializzatore Edge, dati storici, origine manuale e protezioni |
| Playwright locale | 41 superati. Fixture isolate per Admin V4, catalogo e categorie |
| Colori Admin | 390 e 1280 px. Salvataggio, riapertura, ricevute, sola lettura, conflitto e arresto al 50% su rilettura discorde |
| Catalogo | 390, 768, 1280 e 1440 px. Tastiera, selezione multipla, ricerca, disponibilità, ordinamento, paginazione e ripristino |
| Categoria | 390 e 1280 px. Ricerca di colore presente solo nella seconda pagina |

Le 11 schermate sono acquisizioni Playwright con dati simulati del candidato finale. Le ricevute non documentano invii reali. [Impronte SHA-256](SHA256SUMS).

| Vista | Mobile | Desktop | Altre larghezze |
| --- | --- | --- | --- |
| Admin | [390](screenshots/admin-colori-390.png) | [1280](screenshots/admin-colori-1280.png) | [Sola lettura](screenshots/admin-lettura-1280.png) |
| Ricevute | [390](screenshots/ricevuta-colori-390.png) | [1280](screenshots/ricevuta-colori-1280.png) | — |
| Catalogo | [390](screenshots/catalogo-390.png) | [1280](screenshots/catalogo-1280.png) | [768](screenshots/catalogo-768.png) · [1440](screenshots/catalogo-1440.png) |
| Categoria | [390](screenshots/categoria-390.png) | [1280](screenshots/categoria-1280.png) | — |

## Rollback

Sulla linea preview invertire prima `f0c8298` e poi `3810101` con commit di revert. Preservare eventuali interventi successivi e confrontare gli 11 file con `8ca62a1`. Nessun ripristino dati, grant o Edge. La produzione è rimasta sulla revisione precedente. Biblioteca botanica e refactoring generale rimangono sviluppi futuri.

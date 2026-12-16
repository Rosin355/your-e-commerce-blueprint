# Online Garden — roadmap storefront integrata

28 ottobre 2026. Stato del nuovo ramo da main `0d1bf63`; le roadmap/audit completi del vecchio ramo restano nella sua cronologia locale e non vengono sovrascritti.

## Cronologia e decisione d'integrazione

- `e6da421`: UX/accessibilità, rimozione dati sintetici commerciali, checkout protetto.
- `0d028eb`: catalogo/varianti con cursori, metadati per route.
- `7a7ed51`: payload catalogo ridotto, NotFound e JSON-LD descrittivo.
- Main 10 ottobre/`0d1bf63`: header compatto, discovery canonica, homepage/correlati deterministici, ID test esclusi, Admin/sync evoluti. Questi contratti sono la base mantenuta.
- 28 ottobre: port manuale selettivo sul nuovo branch; esclusi antenati Admin/migration, adattata la ricerca alla semantica attuale di main. Nessun merge/cherry-pick o rilascio.

## Completato localmente

- Catalogo completo senza cap, errore/retry e abort; ricerca locale che conserva titolo/categorie/descrizione/handle/vendor/tag/tipo, filtri e sort globali. Query successive senza nuovo download.
- Varianti complete e prima disponibile, collezioni paginate, prodotti test nascosti anche su PDP diretta.
- Checkout stessa scheda/URL fresco, lock/quantità/retry; nessuna mutation commerciale aggiunta.
- A11y: focus/skip link, zoom dialog, pausa hero, viewport compatti; design mobile e selettori main preservati.
- Metadata/NotFound noindex e Product/BreadcrumbList descrittivi con cleanup. Nessuna informazione commerciale dedotta nel markup.
- QA: 428 test dominio nei due runtime, typecheck/lint/build, 28 scenari browser distinti, packaging Edge main. [Evidenze e limiti](STOREFRONT-MAIN-INTEGRATION.md).

## Prossimi gate e criteri

| Priorità | Attività | Criterio di accettazione / dipendenza |
| --- | --- | --- |
| P1 prima del lancio | Validazione Shopify/checkout staging | Query/varianti/disponibilità/valuta coerenti, errori/warnings e checkout sandbox autorizzato; nessun ordine reale. |
| P1 prima del lancio | SEO pubblica/HTTP | Dominio approvato, HTML crawler con dati pronti, canonical, veri status HTTP, regole sitemap confermate. Noindex DOM non è HTTP 404. |
| P1 commerciale | Policy, pagamenti, consegne | Dati/URL approvati dal referente; nessun fallback commerciale inventato. |
| P2 da progettare | Risultati progressivi | Faccette/conteggi/sort globali e semantica main dimostrati equivalenti; niente limite 1.000. Misure reali oltre alle fixture. |
| P2 da valutare | Discovery membership / best | Verificare risorse con >50 collezioni e definire ranking vendite; mantenuto il fallback main senza dati generati. |
| P2 QA | Script npm misto Node/Deno | Proposta separata per usare il runner corretto nello script/CI; tutti i file già eseguiti localmente senza disabilitazioni. |
| Approvazione tecnica | Pin API/SSR/prerender/indice | Compatibilità completa e ADR costi/complessità/rollback; nessuna infrastruttura introdotta in questa fase. |

**READY FOR PR locale ≠ pronto al lancio.** Nessun push, merge, PR, deploy o servizio live modificato. I gate precedenti rimangono aperti dove richiedono staging/decisioni del referente.

## 16 dicembre 2026 · OG-TODO-01 · Colori della pianta

**Priorità operativa prima della revisione massiva di Marco.** Il [catalogo in produzione](https://onlinegarden.it/collections/all) integra la selezione manuale separata di fioritura e fogliame nell’Admin e un unico filtro Colore nel catalogo. Il formato resta disponibile come dato commerciale. [Stato, mapping e prove](release/og-todo-01/README.md).

**MARCO_OPERATIONAL · Rilascio tecnico completato il 16 dicembre 2026.** [Admin V4](https://onlinegarden.it/admin/products) e [filtro Colore](https://onlinegarden.it/collections/all) attivi. Edge `product-admin-api` da `9f6a3a2`, migrazione 0034 e frontend pubblicato [`9f3ca62`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/9f3ca6211e62f1f4195d82caa5cb6f0c27610024). Titolare con 25 chiavi, Marco con 30. Collaudo reale del titolare su Woodbridge da 24 cm con due ricevute Shopify verificate. Consumo agente Lovable di 3,0 crediti. Accettazione formale distinta dal rilascio. [Verbale, verifiche e rollback](release/og-todo-01/README.md). OG-TODO-02 e biblioteca botanica rinviati. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

[Verbale storico dell’import in attesa di autorizzazione](https://github.com/Rosin355/your-e-commerce-blueprint/blob/f801be92414ecf48097b8cc437b71b9336f14bd7/docs/ECOMMERCE-UX-ROADMAP.md). Il mandato definitivo del titolare ha superato quel blocco.

### Cronologia precedente al nuovo mandato del titolare

Il candidato [`648ab48`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/648ab48970cd237fe18bd53b8a480e1a0ec2fbab) completa la preparazione di API, modifica SQL e permessi nominativi. **BLOCKED al preflight del 16 dicembre, 14:34 UTC.** L’attivazione tecnica è autorizzata a condizione di verificare la versione attiva, il pacchetto ripristinabile e il deploy selettivo di product-admin-api. Accesso di gestione negato. Nessuna modifica al servizio. Il collaudo commerciale resta separato. Il refactoring OG-TODO-02 resta rinviato.

**Evoluzione futura · Biblioteca botanica.** Valutare una raccolta consultabile di riferimenti botanici con fonti e revisioni. Nessuna implementazione, tabella o automazione in questa fase.

## 15 dicembre 2026 · Backlog storico prima della promozione di OG-TODO-01

Richiesta del titolare: conservare traccia delle due attività per una fase successiva. Non sono stati eseguiti interventi applicativi. Nessuna variazione al SAL ufficiale.

### OG-TODO-01 — Filtro Colore nel catalogo e selezione manuale Admin

- Rimuovere dalla UI pubblica del catalogo la faccetta **Formato**, oggi composta da combinazioni di diametro vaso e altezza pianta; non rimuovere i dati commerciali, le opzioni delle varianti o il formato dalla PDP e dall’Admin.
- Introdurre la faccetta **Colore** con pallini cromatici e nomi leggibili/accessibili, selezionabili anche da tastiera; supportare più colori ove appropriato. La scelta del cliente deve filtrare i prodotti effettivi del catalogo, con conteggi coerenti e compatibilità con gli altri filtri.
- Nell’Admin prodotto consentire a Marco di assegnare manualmente uno o più colori da una palette predefinita tramite pallini. Chiarire prima dell’implementazione se la classificazione riguarda il fiore, il fogliame o entrambi; non confondere l’attributo editoriale con una variante commerciale acquistabile.
- Proposta tecnica da verificare: riutilizzare eventuali metafield strutturati esistenti, definire una tassonomia stabile dei colori (valori normalizzati), mapping Admin → Shopify → catalogo e modalità di compilazione dei prodotti già presenti. Nessuna assegnazione AI automatica richiesta. Nessuna migrazione o scrittura autorizzata ora.
- Criterio di accettazione futuro: un colore salvato e sincronizzato esplicitamente dall’Admin rende reperibile il prodotto mediante il filtro pubblico corrispondente; gli articoli non classificati restano accessibili senza filtro. Preservare SKU, prezzo, inventario, varianti, PDP e comportamento degli altri filtri.

### OG-TODO-02 — Revisione tecnica e refactoring generale

- Pianificare una revisione sistematica del codice dopo la fase Admin V4: individuare difetti, vulnerabilità, duplicazioni, codice obsoleto, complessità e opportunità di miglioramento, senza presupporre che esistano falle già accertate.
- Ambiti proposti: React/TypeScript e componenti UI, catalogo/filtri e performance, Edge/API e contratti dati, autorizzazioni Admin, RLS e gestione segreti, sincronizzazione Shopify e idempotenza, AI/consumi, accessibilità e responsive, dipendenze, test e CI.
- Prima produrre inventario e piano prioritizzato per rischio, impatto e costo; poi refactoring incrementale in commit separati con regressioni e rollback. Preservare le funzionalità live e il workflow approvato. Nessuna riscrittura indiscriminata.
- Stato storico delle due attività al 15 dicembre 2026 · **TODO / DEFERRED**, da avviare solo su richiesta esplicita. Nessun audit, deploy, Publish, migrazione, generazione AI o modifica Shopify nell’ambito di questa registrazione.

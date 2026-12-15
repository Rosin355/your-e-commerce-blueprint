# Admin Marco V4 · AI Product Workspace

15 dicembre 2026 · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%

## Stato di rilascio

| Stato | Implementato | Prove offline | Distribuzione | Operatività osservata |
|---|---|---|---|---|
| ADMIN_V4_UX_READY | Sì | PASS | Preview | Apertura autenticata, archivio, storico e fonti visibili |
| AI_SINGLE_FIELD_OPERATIONAL | Sì, 20 campi botanici | PASS | Interfaccia in preview | Non attestata con una generazione reale |
| AI_FULL_SHEET_ENABLED | Sì, 20 voci e 4 SEO | PASS | Interfaccia in preview | Pulsante abilitato sulla scheda reale, nessun invio al modello |
| AI_SHOPIFY_MAPPING_READY | Sì, entro le destinazioni ammesse | PASS | Preview | PASS del titolare solo su `custom.short_intro` nella versione pubblicata |
| EDGE_C2_LIVE | RC1 disponibile | PASS | BLOCKED | Marker precedente |
| ADMIN_V4_LIVE | Sì | PASS | BLOCKED | Produzione V3 |

## Versioni e perimetro

- GitHub `codex/ripresa-admin-marco-20261214` dalla base `6bd7947cf5f8af589372d5a89139cb6e3b09f479`. Implementazione `59160efa719c7394cac53f6c2101b35c70bec23b`, correzione formato `2ae24dc59bec15e49f12dc4d8f76edcb5717f09d`.
- [Lovable](https://lovable.dev/projects/95cad199-55fd-4870-9d5c-a2653edf88f5) su `codex/navbar-categorie-footer`. Integrazione selettiva `c0b0f434d6cf10c280f742f870f94161345c8d98` e correzione `9595698347000c359208985acb018c9544e3c602`. Verifiche Git e Lovable sul delta, otto file Admin. Albero `src/adminv2` identico al candidato. Test e documenti sul ramo di sviluppo.
- Ultima pubblicazione confermata `59d7096d7ea13cc4195a3e6b2246fc446eb5779e`, deployment V3 `e565535c-5373-5a57-88fc-456a32f6eada`. Bundle `index-QGcQKjn_.js` osservato sul dominio pubblico e su Lovable. Nessun deployment ID V4. L’indicatore di progetto già pubblicato si riferisce anche alla V3.
- Nessun delta su storefront, account clienti, pagamenti, autenticazione, configurazioni o funzioni nel branch collegato. Nessuna modifica a DNS, database, grant, ruoli, JWT, RLS, quote, checkout o segreti.

## Uso e confini dei dati

Dall’elenco prodotti e dall’archivio si apre la scheda unificata degli articoli ordinari idonei. Restano compatibili i collegamenti espliciti `?botanica=1`, `?gestione=1`, `?catalogo=1`, i trasferimenti con revisione e le bozze private di prodotti nuovi. Profili senza permesso, varianti e prodotti tecnici mantengono i percorsi esistenti.

L’intestazione usa il prodotto identificato e i dati di catalogo autorizzati. Nove gruppi raccolgono descrizione breve, estesa, caratteristiche, specifiche, cura, calendario, origini, FAQ e SEO. La modifica diretta del catalogo resta distinta dal documento botanico versionato. Vedi la [guida per Marco](../../editor-step1/GUIDA-MARCO.md) e la [matrice dei campi](MAPPING-AI-SHOPIFY.md).

L’operatore può integrare gli appunti con i dati già presenti, selezionando quelli verificati. Identità e concessioni limitano le letture. Gli appunti del vivaio, i testi di catalogo e le proposte del modello hanno origini distinte. I dati catalogo sono candidati alla conferma. Nessuna ricerca automatica o conferma implicita di fatti commerciali. Il [file autorizzato Woodbridge](c2/appunti-woodbridge.txt) si usa localmente con controllo SHA-256, ID, SKU, GID e nome botanico. Non è incorporato nel bundle pubblico. La versione con fonti aggiuntive rimane esclusa.

Una generazione completa utilizza una sola azione `marco_generate` con SEO. Una rigenerazione specifica un solo `target` botanico. Il blocco delle richieste concorrenti conserva gli altri campi e gli errori non provocano ripetizioni automatiche. Sono distinti riscontri, decisioni dell’operatore e testo modificato. Selezione multipla inizialmente vuota, limitata a proposte inalterate con riscontro, senza avvisi e con fonti. Tossicità esclusa dalla selezione multipla. Le decisioni aperte restano nella sessione. Le proposte accettate conservano originale, riferimenti e avvisi. Le risoluzioni richiedono motivazione.

Il salvataggio botanico usa `marco_save` con versione attesa. Revisione e stato pronto richiedono conferme distinte. Il trasferimento rilegge la versione pronta, prepara solo i campi scelti e mantiene manuali i mesi. L’invio è separato dal salvataggio interno. Apre il confronto tra destinazioni e valori, richiede spunte esplicite e un’unica conferma finale. La procedura esistente rilegge versione, identità, permessi e hash per ciascun campo. Gli invii multipli sono sequenziali. In caso di esito incerto controllare le ricevute già prodotte e rileggere i campi prima di decidere come procedere.

## Riscontro del titolare e prova in preview

**PASS del titolare il 15 dicembre 2026** sul percorso Admin → Shopify → PDP per `custom.short_intro` del prodotto Hibiscus syriacus ‘Woodbridge’, `OG_124436-02`, `gid://shopify/Product/15357626253652`. La conferma è precedente alla distribuzione della V4. Il riscontro favorevole di Marco sulla soluzione AI non equivale ad accettazione della V4.

[Preview autenticata del prodotto](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/products/295f278c-e74f-4305-a35b-e3f7aa259146). Verificati immagine da 800 px, titolo, nome botanico, SKU, stato Shopify, revisione 2, versione 1 recuperabile, dieci dati di catalogo, nove sezioni, ritorno dall’archivio sullo stesso ID e nessuno sforamento a 1608 px. Nessun clic di generazione o scrittura. Il pannello segnala una stima parziale dei costi storici. Dopo la propagazione di `9595698`, la testata della preview autenticata mostra «Vaso 24 cm» accanto allo SKU, ricavato dalla riga Diametro vaso. Riscontro in Chrome su Woodbridge a 390, 768, 1280 e 1440 px, nove sezioni presenti e zero pixel di overflow orizzontale in tutti i casi.

## Prove e schermate

- Typecheck e build Vite superati sia sul ramo di sviluppo sia sulla composizione del frontend con sorgenti backend precedenti. Avvisi non bloccanti relativi a Browserslist, classi ambigue e dimensioni dei chunk.
- 104/104 test Node con rete disabilitata su contratto, contesto, selezione, autorizzazioni, serializzazione, mapping e casi senza permessi. 7/7 test Deno a rete negata sul workspace e sul contratto AI.
- 38/38 Playwright nelle suite `marco-v4`, `marco-botanico`, `workflow-guided`, `marco-ordinario` e `pdp-description`. Fixture isolate. Confermati controlli tastiera e larghezza, proposta singola, conservazione delle altre proposte, selezione e rifiuto, salvataggio, storico, trasferimento, riepilogo senza selezione iniziale e arresto prima dell’invio. Verificati i percorsi precedenti e la lettura delle descrizioni pubbliche.
- Le immagini sono acquisizioni locali con dati sintetici per evitare di includere informazioni personali negli allegati. [390 px](v4/workspace-390.png) · [768 px](v4/workspace-768.png) · [1280 px](v4/workspace-1280.png) · [1440 px](v4/workspace-1440.png).

## Backend e consumi

Candidato C.2 `1216b338ec00950968b24d63b9c0ca40672edefd`, verificati 38 moduli, lock e configurazione del [pacchetto](ADMIN-UX-AI-V3.md#pacchetto-edge-e-ripristino). Attesi `MARCO_EDITOR_PROMPT=C`, `google/gemini-3-flash-preview`, marker `marco-validator-v2-c2-rc1-20261214`. OPTIONS ha restituito HTTP 200 con `marco-botanical-e49f512-20261130-zero-budget`. Il marker osservato non identifica univocamente prompt, modello o configurazione UAT. Nessuna attestazione di C.2 in esercizio.

Il test dimensionale per 24 chiavi stima circa 1.158 token nel caso ordinario e 2.175 nel caso esteso. Il limite operativo resta 2.000. Una proposta di 2.500 token coprirebbe il caso esteso con margine, subordinata a decisione esplicita e valutazione delle quote. Costo incrementale non determinabile con i dati disponibili. Conservati il controllo del troncamento e il rifiuto delle risposte incomplete senza retry. Nessuna generazione Gemini, nessun credito di sviluppo per messaggi all’agente Lovable e nessuna scrittura Shopify in questa attività.

## Impedimenti e ripristino

Il titolare consente il normale rilascio GitHub/Lovable anche se la piattaforma ridistribuisce funzioni invariate, con codice e configurazioni preservati. Accetta il rischio residuo sul backup Edge. Ripristino esatto non verificato. Nessuna nuova esportazione, richiesta al supporto o richiesta a pagamento.

1. La revisione automatica ha respinto il push dei cinque sorgenti Edge perché l’autorizzazione riconosciuta copriva la precedente richiesta Lovable e non il push capace di attivare deploy automatici. Occorre la conferma esplicita per applicare esclusivamente il [delta RC1](ADMIN-UX-AI-V3.md#pacchetto-edge-e-ripristino) al ramo collegato. Prima del push ricontrollare la HEAD e l’assenza di generazioni in corso. Verificare poi marker e `editorRuntime` senza eseguire generazioni.
2. La revisione automatica ha respinto il Publish per il suo impatto sull’hosting di produzione. Occorre autorizzare il Publish Lovable della revisione V4 comprensiva del formato. In alternativa il titolare può usare **Publish** nel progetto sulla revisione indicata e attendere lo stato pubblicato. Nessun tentativo di aggirare i rifiuti.

Per annullare la preview dopo autorizzazione rileggere la HEAD e invertire solo i due commit frontend, prima `9595698` poi `c0b0f43`. Conservare le eventuali modifiche successive. Controllare il delta rispetto a `59d7096` prima di pubblicare. Nessun rollback necessario in produzione in questa fase. Nessun ripristino dati.

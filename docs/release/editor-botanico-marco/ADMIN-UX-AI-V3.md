# Admin Marco · Revisione V3 e validatore botanico V2

14 dicembre 2026 · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%

## Aggiornamento del 15 dicembre 2026

Il titolare ha confermato il percorso Admin → Shopify → PDP per `custom.short_intro` di Woodbridge. **PASS** limitato a questo campo. Restano distinti il collaudo della versione pubblicata e l’accettazione della V4 da parte di Marco. La decisione del 15 dicembre consente ridistribuzioni di funzioni invariate e supera il precedente requisito di isolamento assoluto. Confermato il rischio residuo sul ripristino esatto. Per autorizzazioni, stato e prossimi passi prevale il [verbale V4](ADMIN-V4-AI-PRODUCT-WORKSPACE.md).

**ADMIN_V4_LIVE · EDGE_C2_LIVE** · La V4 ha sostituito la V3 in produzione con `0c8c8c9`. Il 15 dicembre 2026 alle 12:01:38 UTC Lovable Cloud ha confermato HTTP 200 con `X-Admin-AI-Version: marco-validator-v2-c2-rc1-20261214`. Il rilascio infrastrutturale è completo. Gli impedimenti descritti nel verbale storico sono riferiti alla fase precedente.

Il seguito è il verbale storico della V3 del 14 dicembre.

## Rilascio operativo · 14 dicembre 2026

**ADMIN_V3_LIVE · EDGE_C2_DEPLOYED — BLOCKED · READY_FOR_SHOPIFY_UAT — BLOCKED**

Il titolare ha approvato personalmente layout, menu Bozze salvate, archivio, navigazione tra campi e organizzazione dell’editor botanico. Collaudo di Marco ancora aperto. Base di consegna GitHub `f4a71b3e678c36bcbf020a0c15fcc3f2fb3e010c` sul branch `codex/ripresa-admin-marco-20261214`. L’autorizzazione del titolare supera il precedente requisito di export. Nessun ulteriore tentativo. Il pacchetto Git `6c2809c` rimane disponibile con rischio residuo accettato. **Ripristino esatto del backend operativo non verificato.**

### Frontend pubblico e controlli di esercizio

- [Progetto Lovable](https://lovable.dev/projects/95cad199-55fd-4870-9d5c-a2653edf88f5) e GitHub `codex/navbar-categorie-footer` concordi su `59d7096d7ea13cc4195a3e6b2246fc446eb5779e`. Produzione precedente `bc4acf18c5a0e06b8dfe4d89d4ff73fcd6259db7`, bundle `index-BGbKgeoR.js`. Confronti Lovable e Git coincidenti, nessuna modifica concorrente incompatibile.
- Il [confronto completo](https://github.com/Rosin355/your-e-commerce-blueprint/compare/bc4acf18c5a0e06b8dfe4d89d4ff73fcd6259db7...59d7096d7ea13cc4195a3e6b2246fc446eb5779e) comprende 15 file in `src/adminv2` e `src/integrations/supabase/previewAuthStorage.ts`, già presente da `113d2578`. Quest’ultimo protegge le comunicazioni dell’iframe di preview tramite identificatori e controllo della finestra padre. Sul dominio pubblico resta il percorso di archiviazione locale. File preservato integralmente. Nessun delta su storefront, Trust, menu, PDP, footer, pagine legali, pagamenti, carrello, checkout, Customer Accounts, funzioni Edge o migrazioni.
- Pubblicato prima il frontend già compatibile con il contratto precedente per mantenere separato il rilascio del backend. Deployment `e565535c-5373-5a57-88fc-456a32f6eada`, inizialmente in attesa, poi **Pubblicato** nella cronologia Lovable su `59d7096`. [Dominio pubblico](https://onlinegarden.it/) e [dominio Lovable](https://ecom-blueprint-gen.lovable.app/) servono `index-QGcQKjn_.js`. Riscontrati `admin-operational-core-CDKs6Tp8.js`, `MarcoDraftsPage-CSf-bEF3.js` e `ProductDetailPage-DOLLCu7B.js`. Le 28 funzioni attive mostravano le stesse date di aggiornamento prima e dopo il Publish. Nessuna ridistribuzione Edge osservata. Due avvisi di sicurezza già visibili nel pannello prima del Publish restano da qualificare. Nessuna protezione disabilitata.
- Sessione staff esistente su [Bozze salvate](https://onlinegarden.it/admin/bozze-editoriali). Visibili nuova scheda e due voci Woodbridge. [Scheda in catalogo](https://onlinegarden.it/admin/products/295f278c-e74f-4305-a35b-e3f7aa259146?botanica=1) aperta alla revisione 2, **Da completare**, versione 1 nello storico, ritorno al prodotto riuscito. L’editor segnala **Formato non disponibile**. Verificati 24 cm e SKU nel catalogo. Pulsante AI disponibile, salvataggio disabilitato senza modifiche. Nessun recupero storico o salvataggio reale durante il rilascio. Il titolare aveva già verificato salvataggio e riapertura. Restano da provare salvataggio e permessi effettivi dopo C.2.
- Riscontro Shopify in sola lettura, prodotto attivo `gid://shopify/Product/15357626253652`, SKU `OG_124436-02`. Metafield `custom.short_intro` di tipo `multi_line_text_field` valorizzato e corrispondente alla descrizione breve sulla [PDP](https://onlinegarden.it/products/hibiscus-syriacus-woodbridge-ibisco-rosa-carminio-vaso-24cm). Proposta, permesso effettivo di sincronizzazione sul campo, conferma personale, ricevuta e rilettura dopo l’invio ancora aperti. [Procedura e controlli](../../editor-step1/GUIDA-MARCO.md).
- Rollback frontend da autorizzare separatamente. Rileggere la HEAD e invertire selettivamente il delta Admin necessario, preservando `previewAuthStorage.ts` e le modifiche successive. L’inversione dei quattro file di `59d7096` torna all’editor precedente con archivio, come provato in preview. Per rimuovere l’intero delta Admin dalla produzione precedente confrontare i 15 percorsi con `bc4acf1`. Ricollaudare in preview prima di un nuovo Publish. Evitare Restore globale per gli effetti sulle [funzioni Edge](https://docs.lovable.dev/features/edge-functions).

### Impedimento unico al rilascio C.2

In questo progetto il salvataggio del codice può attivare deploy automatici. Il gestore disponibile non garantisce che l’applicazione dei cinque file e il comando nominativo distribuiscano esclusivamente `product-admin-ai`. Per rispettare il perimetro autorizzato l’agente ha interrotto l’operazione prima di modificare il progetto. **Nessun deploy, nessuna nuova revisione backend, nessuna ricevuta Edge.** HEAD invariata.

- Integrità confermata sull’[archivio RC1 e manifest](#pacchetto-edge-e-ripristino) di `1216b338ec00950968b24d63b9c0ca40672edefd`. I controlli aggregati in sola lettura su `marco_editor_usage` alle 19:59 e 20:05 di Roma e prima della richiesta hanno rilevato zero operazioni `reserved` o `dispatched` aperte. Ripetere immediatamente prima di un rilascio effettivo.
- Una sola richiesta all’agente Lovable, `umsg_01m9tza0f9f5e87385bm4t3tmj`, **1,3 crediti di sviluppo**. Il gestore ha segnalato che `git apply` non è ammesso. La sola verifica su una copia esterna al progetto con `patch -p1` ha restituito 38 moduli su 38 uguali al manifest, lock e configurazione invariati. Solo la funzione prevista importa i due moduli condivisi nel grafo Edge. Questo verifica la compatibilità del delta, senza garantire il perimetro dell’automatismo Cloud.
- OPTIONS dopo l’arresto, HTTP 200 con `X-Admin-AI-Version: marco-botanical-e49f512-20261130-zero-budget`. Marker storico riutilizzato. SHA Edge attiva, prompt, modello, override e quota disponibile non attestati dalla risposta. Nessuna prova negativa o autenticata attribuita a C.2.
- Zero generazioni Gemini, nessuna nuova prenotazione AI, nessuna scrittura Shopify o dati editoriali, nessuna modifica di credenziali, grant, ruoli, RLS o quote. Nessuna migrazione o modifica a `product-admin-api`.

### Procedura Lovable per il gestore Cloud

1. Nel progetto sopra indicato chiedere al gestore Cloud di garantire una preparazione isolata dei sorgenti e la distribuzione per nome del solo `product-admin-ai` sul progetto `iekwvvihjwghosqdxrdi`. Se il salvataggio può ridistribuire altre funzioni, fermarsi e richiedere il deploy isolato al supporto Cloud. L’unica richiesta a pagamento è stata utilizzata. Un’altra richiesta all’agente e l’eventuale metodo alternativo di applicazione devono essere autorizzati prima dell’uso.
2. Rileggere HEAD, modifiche concorrenti e stato funzioni. Verificare che siano ancora compatibili con il manifest e che non vi siano operazioni AI pendenti. Usare il pacchetto RC1 e un metodo consentito dal gestore. Confrontare 38/38 moduli, lock e configurazione prima della distribuzione. Conservare JWT, segreti, impostazioni e `MARCO_EDITOR_PROMPT=C`. Nessuna applicazione globale del TOML, nessun altro deploy o Publish.
3. Acquisire ricevuta, revisione e data. Confrontare l’elenco delle altre funzioni prima e dopo. Richiedere OPTIONS con `marco-validator-v2-c2-rc1-20261214`, rifiuto di `marco_list` senza sessione e apertura privata autenticata. Nella risposta `marco_open` verificare `editorRuntime.prompt="C.2"` e `geminiFlash=true`, corrispondente a `google/gemini-3-flash-preview`. `UAT` indica la presenza di `MARCO_C_UAT`. Fermarsi per qualsiasi difformità o valore mancante.
4. Su una bozza privata autorizzata controllare salvataggio, riapertura, storico, permessi, sospensione e residui giornaliero e mensile. Solo dopo questi riscontri il titolare può avviare personalmente una generazione, una richiesta con massimo 2.000 token di output e nessun retry. In caso di anomalia sospendere le prove. Se necessario valutare con il titolare il ripristino nominativo dalla baseline Git verificando autenticazione e contratti dopo il rilascio. Nessun ripristino dei dati o cambio di prompt come surrogato del rollback.

L’allegato tecnico si ricostruisce dal branch di consegna con il comando seguente. SHA-256 atteso `86effd311f4543a961c58900b6620313bbb1a2112d38a52d786007e591aefcfa`. Il file contiene il manifest seguito dal delta. Il comando produce un file locale senza applicarlo.

```sh
rc=1216b338ec00950968b24d63b9c0ca40672edefd
base=59d7096d7ea13cc4195a3e6b2246fc446eb5779e
(cat "docs/release/editor-botanico-marco/c2/candidate/product-admin-ai-$rc.tar.json" && echo && git diff --full-index "$base" "$rc" -- supabase/functions) > admin-c2-delta.txt
shasum -a 256 admin-c2-delta.txt
```

### Woodbridge · fonti e copertura

Il titolare autorizza il riuso e la trasmissione al gateway delle sole [19 righe del vivaio](c2/appunti-woodbridge.txt) per la prossima prova manuale. [Versione estesa per valutazione](c2/woodbridge-uat-fonti.txt) con le stesse 19 righe e altre 10. Nessun invio al gateway. Non concatenare i due file. Le integrazioni richiedono approvazione separata prima della trasmissione.

Sintesi e traduzione italiana di fatti selezionati dagli articoli sotto indicati, © rispettivi autori, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Conservare attribuzioni, riferimenti, licenza e indicazione delle modifiche per il riuso pertinente. Prima della pubblicazione predisporre le attribuzioni necessarie e verificare ogni testo. Gli indici partono da zero.

| Indici e fonte | Perimetro dell’evidenza |
|---|---|
| 19–23 · [G25 · Gao, Yan e Zhang, Plants 2025, 14, 2909](https://www.mdpi.com/2223-7747/14/18/2909) | Malvaceae, origine cinese, durata del fiore e fioritura della specie in Asia orientale. Per Woodbridge fiore semplice rosa intenso con occhio, tabella 4. Nessuna estensione del calendario asiatico all’Italia. |
| 24–25 · [S21 · Sánchez-Hernández et al., Plants 2021, 10, 1876](https://www.mdpi.com/2223-7747/10/9/1876) | Fino a 3 m e foglie spesso trilobate per la specie. Altezza e larghezza adulte della cultivar da documentare. |
| 26 · [P24 · Poljaković-Pajnik et al., Insects 2024, 15, 694](https://www.mdpi.com/2075-4450/15/9/694) | Afide *Aphis gossypii* osservato su *H. syriacus* a Novi Sad. Nessuna diagnosi sull’esemplare. |
| 27–28 · [X23 · Xiao et al., Agronomy 2023, 13, 828](https://www.mdpi.com/2073-4395/13/3/828) | Bombi per la specie, fruttificazione rara per Woodbridge nella prova della tabella A2. Evitare generalizzazioni sulla fertilità. |

Irrigazione estiva e concimazione primaverile sono indicazioni del vivaio per la specie. Esposizione, usi in giardino e comparsa dei boccioli derivano dagli appunti della cultivar. Restano scoperti habitat naturale, potatura, malattie, tipo di frutto e tossicità. Lasciare vuoti i dati senza fonte. Per le FAQ verificare esposizione (12–13), irrigazione (17) e concimazione (18). Per la SEO usare nome botanico, cultivar e colore documentato, rispettare 60 caratteri per titolo, 160 per descrizione e cinque espressioni distinte. Nessun cambio di URL.

Prova locale a rete esclusa con risposta fittizia vuota, 2.450 caratteri utili, 29/29 riferimenti conservati, zero esclusioni, 24 chiavi e riserva tecnica teorica di 18.140 inclusi 2.000 di output. La riserva teorica della versione da 19 righe è 16.889. Nessun addebito Gemini. SHA-256 estensione `94ac1121ac8bc0fe941b88f91bf4ea3058f353bddc53c440ebcb722e1bb73299`.

---

Le sezioni successive documentano la precedente fase di preview e le prove locali. Per decisioni, consumi e stato operativo prevale il verbale di rilascio sopra riportato.

## Integrazione V3 · 14 dicembre 2026

**MARCO_V3_PREVIEW_READY · Edge C.2 BLOCKED · BOTANICAL_TEST_CONTEXT PARTIAL · UAT_AUTH_PENDING**

Lovable e GitHub sul branch `codex/navbar-categorie-footer` hanno confermato prima `6c2809c336e949649e5b0376869d7fab51ca003b` e poi `59d7096d7ea13cc4195a3e6b2246fc446eb5779e`. Il confronto Lovable e quello Git coincidono. Avanzamento diretto di un commit, +280/−165, limitato a questi percorsi in `src/adminv2`.

| File | Scopo |
|---|---|
| components/MarcoBotanicalEditor.tsx | Stato della revisione e gestione proposte |
| components/MarcoFieldReview.tsx | Campo singolo e motivi opzionali |
| components/SourceWarningReview.tsx | Avvisi generali |
| pages/ProductDetailPage.tsx | Contesto del prodotto nell’Admin |

Origine `dd3c7536de48fe407c361efc1874d0cc4b98b198`, adattamento `159f5a81cfb50d40eca6d3d6942e8501baa7acde`. La classificazione facoltativa degli avvisi è tipizzata anche localmente. Compila con i tipi della preview. `src/adminv2` identico al candidato. Archivio, navigazione, permessi, database, funzioni, storefront e blob di autenticazione `a18aa5cbf743fb8e4584f3a8a851e77edc15eec2` invariati rispetto al parent. Nessun merge fra le due linee. Nessuna modifica a main.

**Ripristino preview** · Rileggere la HEAD. Se necessario invertire solo `59d7096` sul ramo collegato, controllando eventuali modifiche successive nei quattro percorsi. In prova su indice temporaneo l’applicazione inversa del diff ha prodotto esattamente l’albero di `6c2809c`, navigazione inclusa. Nessun revert inviato.

**Costi di questa fase** · Zero richieste all’agente Lovable e zero generazioni Gemini. Nessuna prenotazione AI, nessun credito di generazione richiesto. Nessuna scrittura sulla bozza reale, su Shopify o sul database. Nessun Publish, deploy Edge, ambiente nuovo o modifica di quote, grant e RLS. I consumi storici riportati sotto appartengono a prove precedenti.

## Compatibilità e prove attuali

- Typecheck e build Vite superati sulla composizione della preview e sul candidato. Avvisi su Browserslist, classi Tailwind e dimensione chunk. Test Node con rete disabilitata 93/93, Deno 7/7 con rete negata. Test Playwright `marco-botanico` e `workflow-guided` con flag editor attivo e risposte locali, 22/22 per ciascuna composizione. [Schermate della copia di preview](#prove-e-schermate) con dati sintetici. Nessuna prova personale attribuita a Marco.
- Replay delle 24 chiavi della [trascrizione](../../../scripts/tests/fixtures/woodbridge-2026-12-14.json) con provider iniettato in `generateMarcoSheet` di ciascuna revisione. Vecchio contratto senza classificazione e con etichetta **Verifica del campo**, nuovo contratto con motivi tipizzati e `promptRevision`. In entrambi i casi una richiesta intercettata, nessuna sincronizzazione, accettazione di Irrigazione, salvataggio, validazione di documento e fonti, riapertura privata. La trascrizione rappresenta l’output osservato, non contiene la risposta HTTP integrale del servizio attivo. La compatibilità live con sessione staff resta da confermare.
- Bozza nuova con appunti di prova, identità ed etichetta distinte, salvataggio e riapertura senza AI. Archivio, filtri, uscita con modifiche pendenti, storico, permessi, avviso generale deduplicato, evidenziazione locale, accettazione e rifiuto. A 390, 768 e 1280 px nessuno sforamento della pagina nelle prove dell’editor.
- Storefront isolato con dati intercettati a 390, 768, 1280 e 1440 px. Home, recensioni, tastiera, PDP compresa variante lunga, rapporto 345:361, miniature, zoom, pagamenti, carrello, checkout simulato, accesso anonimo Admin, footer e cinque URL legali. Scorrimento laterale nullo nei controlli. Risorse esterne bloccate dal laboratorio e avviso React su una proprietà DOM, senza eccezioni pagina.
- Suite aggiuntiva sul candidato `eb792e8` superata, 24/24 fra editor e PDP e 4/4 casi guidati di confronto Shopify simulato. Il supporto di prova isolato PDP falliva anche sulla baseline per assenza del provider React Query richiesto dai pagamenti. Ripristinato il contesto con query disabilitate nei soli test. I controlli di Dalia e Yucca ora aprono la scheda Coltivazione prima di verificare la guida. Nessuna modifica applicativa allo storefront.

## Pacchetto Edge e ripristino

[Archivio RC1](c2/candidate/product-admin-ai-1216b338ec00950968b24d63b9c0ca40672edefd.tar.gz) e [manifest](c2/candidate/product-admin-ai-1216b338ec00950968b24d63b9c0ca40672edefd.tar.json) dal commit `1216b338ec00950968b24d63b9c0ca40672edefd`. SHA-256 `d53c10c9db4dd175b5cae14195e2aa89ce109130fe0806f8220d6d7dcc91edf5`. [Riferimento Git precedente](c2/git-baseline/product-admin-ai-6c2809c336e949649e5b0376869d7fab51ca003b.tar.json) con SHA-256 archivio `af7e6a417c1dd450491bf76d79b99fd9b3c4f843b3242f6f744f2b740f742675`. Entrambi ricostruiti, estratti, confrontati file per file con Git e controllati con Deno e lock congelato. Ciascuno comprende 38 moduli, lock e configurazione del repository. Il secondo documenta la baseline Git. L’identità col codice attivo resta da dimostrare.

```sh
python3 scripts/package-admin-catalog-edge.py --function product-admin-ai 1216b338ec00950968b24d63b9c0ca40672edefd /tmp/og-c2-verifica
node scripts/test-edge-function-packaging.mjs
```

Rispetto a `6c2809c` cambiano solo `_shared/admin-ai-evidence.ts`, `_shared/marco-sheet.ts`, `product-admin-ai/{index,marco-sheet,marco-workspace}.ts` sotto `supabase/functions`. Su 28 entry point locali esaminati ricorsivamente con `auditFunctionGraph`, solo `product-admin-ai` raggiunge i due moduli condivisi. `product-admin-api` ha 46 moduli e nessun import tra funzioni sorelle. Le verifiche coprono anche gli altri percorsi editoriali della stessa funzione. Lato client il modulo delle evidenze è usato da customerArticle, ArticleRevisionPanel, DraftSheetAssistant e CustomerDraftEditor, oltre ai tipi di adminApi ed EditorialDiagnostics. Il contratto Marco è usato da editor, archivio, avvisi e trasferimento catalogo. I due moduli condivisi in preview restano quelli precedenti.

**Blocco operativo** · OPTIONS prima e dopo l’import, HTTP 200 in eu-central-2, `X-Admin-AI-Version: marco-botanical-e49f512-20261130-zero-budget`. Lo stesso identificatore compare con [ricevute diverse](rilascio-marco-shopify-20261203/VERBALE.md). Lettura e lista funzioni negate dal connettore, CLI 403. La vista Lovable disponibile non ha fornito il bundle attivo. Nessuna deduzione su versione, JWT o configurazione live dal solo marker.

Il titolare ha successivamente accettato il rischio sul ripristino senza ulteriori esportazioni. Si applica la [procedura aggiornata](#procedura-lovable-per-il-gestore-cloud).

## Contesto privato e capienza

[Appunti pronti per il controllo del vivaio](c2/appunti-woodbridge.txt) · [checklist del titolare e di Marco](../../editor-step1/GUIDA-MARCO.md) · [test di trasporto](../../../scripts/tests/marco-private-context.test.ts). Il titolare ha autorizzato le 19 righe per la prossima prova manuale. Le dieci integrazioni bibliografiche restano separate e soggette alla sua valutazione.

Fonte interna OG, revisione 2 del 14 dicembre 2026, campo `notes` della [copia storica](../../../scripts/tests/fixtures/woodbridge-2026-12-14.json). Il codice A identifica l’indice originario a partire da zero. Ogni riga riporta l’ambito biologico e il riferimento. Le fonti esterne, i testi delle proposte, il formato commerciale, le promesse e la tossicità sono esclusi. La sigla nel testo è un riferimento per la revisione umana. Il parser conserva la stringa e non applica controlli formali di licenza o tassonomia.

| Indici nuovi | Frammento originale | Contenuto |
|---|---|---|
| 0–1 | OG-R2-A01 | Specie e nome comune |
| 2–6 | OG-R2-A02 | Identità e fiore della cultivar |
| 7–8 | OG-R2-A09 | Uso della cultivar in giardino |
| 9–11 | OG-R2-A10 | Fogliame della cultivar |
| 12–15 | OG-R2-A11 | Luce e boccioli della cultivar, senza inferire date di apertura |
| 16 | OG-R2-A12 | Rusticità della cultivar senza soglie precise |
| 17–18 | OG-R2-A15 | Indicazioni del vivaio per la specie su acqua e concimazione |

SHA-256 TXT `b174fc750dc7841539e89ba3bb67e30da6369a7e088f95201a8850f7143c522b`. Il percorso esistente accetta 12.000 caratteri e fino a 64 righe da 12 a 500 caratteri. Usare una frase per riga. Duplicati, righe spezzate o esclusioni possono alterare gli indici. Prova con nome esatto, etichetta separata, `factsFromText`, `analyzeFacts`, input C.2 e documento serializzato. 19 righe, 19 frammenti contro 18 storici, nessuna esclusione. Riscontro Irrigazione 17 e Dettagli del fiore 3–4. Modificare gli appunti richiede una nuova corrispondenza.

La richiesta simulata completa con SEO e senza testo precedente ha limite tecnico di input 14.889 (byte serializzati più 1.024), riserva teorica 16.889 con output 2.000. Nessuna stima del saldo attuale. Il prompt pianifica tutte le 24 chiavi prima di scrivere. Prima una frase per campo tecnico documentato, poi fino a tre FAQ complete e quattro campi SEO, infine breve in due frasi e lunga in due paragrafi da 100–140 parole totali. Le lacune hanno testo e indici vuoti.

Simulazione dimensionale con tutte le chiavi, tre coppie FAQ e 19 indici distinti. 483 parole sintetiche, 4.337 byte e circa 1.158 token. Caso esteso oltre le indicazioni, 1.047 parole, 8.147 byte e circa 2.175 token. Resta valido anche il precedente caso da 2.292. Rapporto storico 1.407 token ogni 5.271 byte, senza tokenizer remoto. Il test di carico usa riempitivi che non attestano qualità o supporto fattuale. Con `finish_reason=length` il test intercetta un solo invio e verifica lo stop. Nessun retry o incremento automatico. Il limite operativo può essere inferiore se imposto dalla prenotazione.

## Proposta tecnica per una biblioteca riutilizzabile

Progetto futuro, senza nuovi servizi, tabelle o migrazioni. Oggi il trasferimento resta manuale.

1. Preparare file JSON versionati in Git per i soli fatti abilitati, con indice locale per genere, specie, eventuale ibrido e cultivar. Conservare nome originario e nome canonico. Normalizzare spazi, maiuscole e virgolette per la ricerca. Un sinonimo richiede una mappatura convalidata. In caso di ambiguità mostrare le identità candidate, nessuna scelta automatica.
2. Associare a ogni fatto ID stabile, proprietà, valore, unità, ambito, organo, clima e fase, riferimento puntuale, data, attribuzione, versione, responsabile della verifica e scadenza. Registrare separatamente diritti di consultazione, riuso, invio al gateway e pubblicazione. Escludere per impostazione predefinita i diritti assenti, revocati o scaduti. Mantenere i materiali riservati fuori dal bundle del browser.
3. Cercare per corrispondenza esatta i fatti approvati della cultivar, poi i fatti di specie applicabili marcati come tali. Mai ereditare valori da altre cultivar. Tenere dati di lotto e prezzi fuori dal contesto. Raggruppare per proprietà e condizioni omogenee. Scartare duplicati, isolare conflitti e mostrare le proprietà mancanti da chiedere al vivaio. Nessun completamento implicito di dati sensibili.
4. Proporre la selezione a Marco con fonte e data. Dopo conferma del vivaio, comporre localmente le righe, simulare il parser, associare indice, ID e versione alla revisione e richiedere conferma esplicita. Conservare l’impronta dell’elenco approvato nel verbale versionato e i riferimenti negli appunti già supportati.
5. Cache locale per identità, versione dell’indice e versione dei diritti, invalidata a ogni modifica, revoca o scadenza. Riesaminare i permessi prima di ogni invio. Ricerca e anteprima locali con zero inferenze. Al clic autorizzato una sola richiesta, stima preventiva sul payload finale, consuntivo dai token della ricevuta e dalle tariffe disponibili. Se manca il prezzo segnare costo sconosciuto. Niente richieste aggiuntive per le lacune.

## Cronologia precedente alla V3 in preview

I riferimenti seguenti a `6c2809c`, al candidato e ai consumi Lovable descrivono la fase precedente. Per l’esercizio fanno fede le sezioni sopra.

| Stato | Perimetro verificato |
|---|---|
| ADMIN_DRAFT_PREVIEW_READY | Solo navigazione in [preview](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/bozze-editoriali). Il browser ospitato richiede accesso staff. UAT_AUTH_PENDING. |
| AI_VALIDATOR_V2_OFFLINE_READY | Solo candidato GitHub. Riproduzione di una risposta storica e casi negativi sintetici, senza inferenza. |
| BOTANICAL_CONTEXT_PARTIAL | Dossier di consultazione verificato per ambito. Restano limitazioni su tossicità, dati della cultivar e diritti di riuso. |
| MARCO_EDITOR_UX_V3_READY | Editor del candidato collaudato localmente. Nessuna accettazione personale attribuita a Marco. |

## Tracciabilità

Branch `codex/ripresa-admin-marco-20261214`, base `2d5e10506b5cfc8fa160db3f6ba889d536b0161c`. [Diagnosi e trascrizione iniziali](DIAGNOSI-HIBISCUS-2026-12-14.md). Il candidato e la preview hanno storie diverse.

| Intervento | SHA | Contenuto |
|---|---|---|
| Navigazione conservata | `a4544eb0655fb4630f81757311cb83f0514bfc14` | Menu, permessi, pulsante e archivio |
| Validatore | `2389e45b924b35535489be83baecdb2ea5be4332` e `1e899021baa0334fb90ac8cd72fbc8a24e1af2d1` | Misure, polarità, domande, pertinenza e motivi di controllo |
| Prompt | `d258181ba79a9e09fde466f5596ad595f9785f5d` | Variante C.2 |
| Dossier | `95275600683481b766ce4c0778b1d45f51f8bc67` | Solo laboratorio |
| Interfaccia | `de6f1f2804c3c9b35eb9421dc5bb3f42446dbd5b` | Revisione a campo singolo |
| Test | `948af96f16c5f7c9a2ba61ed83af294fba945b6d` | Riproduzione, permessi e browser |

Lovable ha applicato la sola patch fra `71bb6f5592f6516ed145fe46394f4f1bba219ae5` e `6c2809c336e949649e5b0376869d7fab51ca003b`. Il primo è il parent diretto del secondo. Git conferma 4 file, +103/−57 righe. Nessuna differenza in `src/adminv2` fra preview e navigazione originale. Blob auth invariato `a18aa5cbf743fb8e4584f3a8a851e77edc15eec2`. Lovable ha indicato 1,8 crediti per l’operazione di sviluppo. Nessuna generazione Gemini dell’app, scrittura sul prodotto reale, modifica di ruoli o quote, scrittura Shopify, migrazione, Publish o deploy Edge.

- **Solo preview**, sotto `src/adminv2/` rispetto alla HEAD precedente, `components/AdminShell.tsx`, `lib/flags.ts`, `pages/MarcoDraftsPage.tsx`, `pages/ProductsPage.tsx`.
- **Solo candidato**, sotto `src/adminv2/`, `components/MarcoBotanicalEditor.tsx`, `components/MarcoFieldReview.tsx`, `components/SourceWarningReview.tsx`, `pages/ProductDetailPage.tsx`.
- **Backend candidato**, sotto `supabase/functions/`, `_shared/admin-ai-evidence.ts`, `_shared/marco-sheet.ts`, `product-admin-ai/marco-sheet.ts`. Il tipo facoltativo di classificazione degli avvisi è condiviso col frontend.
- **Laboratorio** in `scripts/browser/{marco-botanico,workflow-guided}.spec.ts`, `scripts/tests/woodbridge-diagnostic.test.ts`, `scripts/tests/marco-prompt-c-uat_test.ts` e [dossier locale](../../../scripts/offline/editor-qualita/botanical-context.ts).

## Archivio e permessi

Il server richiede editor, grant catalogo attivo, edit su description e scritture interne abilitate. Il flag server dell’editor resta vincolante. Il predicato client usa il contesto restituito dal server e il flag di rilascio. Il titolare risulta Admin **ed** Editor con grant attivo, edit, description e drafts, verificati con una SELECT di soli booleani. Admin da solo non basta. Nessun permesso aggiunto. Per le bozze private valgono anche abilitazione e proprietà della bozza.

La lista ordina per modifica decrescente. Nome e stato filtrano solo i 30 elementi della pagina corrente. Non sono disponibili ricerca globale, SKU, data di modifica o stato Shopify nel risultato di marco_list. Il collegamento riapre il prodotto con `?botanica=1` oppure la nuova bozza privata con `?bozza=<id>`.

## Woodbridge prima e dopo

Stessa [fixture](../../../scripts/tests/fixtures/woodbridge-2026-12-14.json), immutata. Prima riprodotta con i tre test del commit di base, poi con il nuovo validatore. Non si tratta di una seconda risposta del modello.

| Controllo | Prima | Candidato |
|---|---:|---:|
| Frammenti ammessi su 18 | 17 | 18 |
| Falso conflitto vaso 24 cm e altezza commerciale circa 50 cm | 1 | 0 |
| Avviso globale Woodbridge | 1 ripetuto in 24 schede | 0. Un conflitto sintetico duplicato appare una sola volta |
| Polarità spuria della fonte 15 su irrigazione e concimazione | presente | assente |
| Domande neutre segnalate | 3 | 0 |
| Risposte FAQ ancora da controllare | 3 | 3 |
| Con riscontro / da verificare / mancanti | 1 / 16 / 7 | 1 / 16 / 7 |
| Titolo, descrizione, espressioni chiave, slug | 61, 160, 6, 28 | originali conservati, titolo e parole chiave da correggere |

Misure convertite in millimetri, con organo, asse, fase e condizione di crescita. Intervalli disgiunti sulle stesse coordinate restano conflitti. Le negazioni terminano ai confini della proposizione, anche ai due punti. Le FAQ vengono divise in coppie. Le domande neutre riconosciute non diventano affermazioni, mentre i presupposti, le risposte e i temi sensibili restano sotto controllo. Le regole linguistiche sono euristiche e possono richiedere revisione umana. La rusticità non prova la provenienza. La valutazione di pertinenza segnala il testo improprio in Origine e habitat.

Il sistema distingue conflitti globali, fonti insufficienti, pertinenza, riformulazioni, formato e controlli sensibili. Lo stato descrive la proposta originale, senza certificare il testo modificato. La validazione conserva tutti i 24 originali e gli indici citati. L’operatore resta responsabile delle correzioni, della verifica delle fonti e della revisione esplicita.

## Prompt C.2 e capienza

[Codice con C.1 e C.2](../../../supabase/functions/product-admin-ai/marco-sheet.ts). Conservato il prompt base B. C.1 chiedeva 350–500 parole nella sola descrizione lunga quando possibile. C.2 assegna indicativamente 450–550 parole complessive e 100–140 alla lunga. Priorità ai fatti distinti e alle coppie FAQ complete. Mancanze esplicite con testo e indici vuoti. SEO entro 60/160 caratteri, massimo cinque espressioni distinte e slug ASCII solo suggerito. Identificativi, prezzo, stock e formati commerciali protetti restano fuori dai suggerimenti.

`promptRevision` restituisce B o C.2 per la richiesta corrente. Il formato persistito `online-garden-marco@1` resta compatibile e non attesta la variante usata da vecchie bozze. Il selettore rimane `MARCO_EDITOR_PROMPT=C`. Verificare anche l’eventuale override UAT prima del rilascio. Modello atteso `google/gemini-3-flash-preview`, massimo 2.000 token di uscita. Una sola richiesta per azione. Nessun recupero automatico in caso di troncamento.

Il JSON storico ricostruito pesa 5.271 byte per 1.407 token di uscita registrati. Il test di carico riempie le sezioni con parole ripetute per misurare soltanto la dimensione. A parità di densità ipotetica la scheda compatta da 4.667 byte vale circa 1.246 token e quella ricca da 8.585 circa 2.292. **Il limite può essere superato.** La stima proporzionale non sostituisce il tokenizer Gemini e non valuta la qualità. La riserva preventiva sulla fixture passa da 16.246 a 17.616 unità per C.2, distinta dal consumo consuntivo. Ricalcolarla dopo ogni cambiamento degli appunti.

## Dossier Woodbridge e futura biblioteca

Il progetto dispone di appunti manuali, testi di catalogo selezionati, frammentazione con indici stabili, esclusioni, citazioni ed evidenze salvate. Il gateway osservato invia appunti e schema di risposta senza strumenti di ricerca web. Nessuna ricerca botanica automatica è stata aggiunta. Il dossier locale del 14 dicembre 2026 contiene 16 voci, di cui 12 consultabili per la revisione e 4 trattenute. Sono riferimenti tecnici per controllo umano.

| Campo | Ambito e riscontro |
|---|---|
| Famiglia e origine | Specie accettata Hibiscus syriacus L., Malvaceae, Cina meridionale e Taiwan, bioma prevalentemente temperato. [POWO 2026, Royal Botanic Gardens, Kew](https://powo.science.kew.org/taxon/560890-1), [attribuzione POWO](https://powo.science.kew.org/cite-us). Nessuna conclusione sulla provenienza del lotto. |
| Misure massime e fiore | La [RHS per Woodbridge](https://www.rhs.org.uk/plants/91031/hibiscus-syriacus-woodbridge/details) indica un intervallo di 1,5–2,5 m sia per altezza sia per espansione. Fiore fino a 10 cm di larghezza. Condizioni di riferimento britanniche. |
| Malattie e parassiti | [RHS per la cultivar](https://www.rhs.org.uk/plants/91031/hibiscus-syriacus-woodbridge/details) menziona possibile oidio, raramente armillaria e, in serra, possibili afidi, cocciniglie e mosche bianche. Nessun trattamento proposto. |
| Periodo di potatura | La [scheda RHS](https://www.rhs.org.uk/plants/91031/hibiscus-syriacus-woodbridge/details) assegna il gruppo 1. La [guida del gruppo](https://www.rhs.org.uk/plants/types/trees/trees-shrubs-light-pruning) suggerisce interventi leggeri se necessari fra fine inverno e inizio primavera. Confermare le condizioni locali. |
| Frutto e insetti | [NC State Extension](https://plants.ces.ncsu.edu/plants/hibiscus-syriacus/) descrive per la specie capsule deiscenti a cinque valve e visite di api e farfalle. Evitare garanzie di fruttificazione o attrattività della specifica cultivar. |
| Tossicità | La [lista ASPCA per cani](https://www.aspca.org/pet-care/animal-poison-control/dogs-plant-list) comprende la specie fra quelle non tossiche per cani. Campo escluso dalla preparazione automatica. Mancano evidenze specifiche sufficienti per dichiarazioni generali su cultivar, parti della pianta o altri soggetti. |
| Vivaio | Vaso da 24 cm e circa 50 cm alla consegna sono dati del lotto. Il soprannome “Mughetto arboreo” negli appunti resta non verificato. Tutte e tre le voci sono escluse dal contesto botanico verificato. |

Il prototipo conserva identità tassonomica, cultivar, SKU se necessario, proprietà e valore, unità, ambito, origine della fonte, riferimento, attribuzione, data, affidabilità e destinazione d’uso. Separa i valori discordanti e rifiuta il trasferimento fra cultivar diverse. La futura biblioteca potrà versionare i fatti per identità e proprietà, richiedere conferma del vivaio, registrare scadenza, diritti di riuso e responsabile della revisione, quindi fissare per ogni generazione un elenco immutabile di riferimenti. Nessuna tabella creata. Tutte le fonti esterne sono limitate alla consultazione. Nessuna licenza commerciale generale presunta, nessuna immagine o scheda esterna copiata. Prima di ogni import automatico verificare termini di accesso, licenza per singolo dato, attribuzione, eventuali limiti di richiesta e autorizzazione alla trasmissione al gateway.

## Prove e schermate

Le schermate sono state riacquisite sulla composizione di preview 59d7096. Cinque PNG coincidono byte per byte con le immagini precedenti. Aggiornata la testata a 768 px. Seguono i risultati storici del primo ciclo.

- Typecheck e build Vite superati. Avvisi non bloccanti su Browserslist, classi Tailwind ambigue e chunk oltre 500 kB.
- Preview `6c2809c` ricostruita da Git, 16/16 test browser con API simulate. Sessione ospitata ferma su **Accesso personale Online Garden**. Nessuna credenziale usata.
- Candidato con rete esclusa nei test logici, 91/91 Node e 7/7 Deno. Il test del corpo di richiesta mantiene la firma B e verifica la firma C.2, modello, limite e singola prenotazione.
- Browser locale con sessioni sintetiche, 20/20 fra editor e trasferimento guidato. Archivio e revisione su 390, 768, 1280 px. Prove di navigazione da tastiera, filtri, decisioni temporanee, conflitto e recupero storico, mancato invio. Catalogo e flusso Shopify simulato 35/35 in modalità classica e 4/4 casi guidati.
- Storefront a 390 e 1440 px con dati intercettati. Home, recensioni, PDP con variante lunga, rapporto 345:361, miniature, zoom, pagamenti, carrello, checkout simulato, footer e cinque percorsi legali. Scorrimento laterale nullo nei controlli.

| Larghezza | Testata e revisione | Campo singolo |
|---|---|---|
| 390 | [Scheda](v3/scheda-390.png) | [Editor](v3/editor-390.png) |
| 768 | [Scheda](v3/scheda-768.png) | [Editor](v3/editor-768.png) |
| 1280 | [Scheda](v3/scheda-1280.png) | [Editor](v3/editor-1280.png) |

Immagini di laboratorio con Yucca e dati simulati. I conteggi nelle immagini non rappresentano Woodbridge. [Archivio desktop](bozze-2026-12-14/bozze-1280.png) e [mobile](bozze-2026-12-14/bozze-390.png).

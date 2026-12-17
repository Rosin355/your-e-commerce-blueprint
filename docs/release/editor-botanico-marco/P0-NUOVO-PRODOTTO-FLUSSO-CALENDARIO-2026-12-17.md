# P0 — Flusso nuovo prodotto Marco: bozza, calendario e Shopify (17 dicembre 2026)

## Produzione · 17 dicembre 2026

**P0_NEW_PRODUCT_WORKFLOW_LIVE · P0_NEW_PRODUCT_CALENDAR_LIVE · P0_PRIVATE_DRAFT_NAVIGATION_LIVE**

| Riferimento | Riscontro |
| --- | --- |
| SHA approvato e pubblicato | [`cea0e91a9a8c8273ed1b1506a180719e2ff9694a`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/cea0e91a9a8c8273ed1b1506a180719e2ff9694a) |
| Deployment Lovable | `cd0e47ef-3454-58ce-8096-c8fb08a06bf6` |
| Prima risposta aggiornata osservata | 17 dicembre 2026, 14:03:34 CET · 13:03:34 UTC |
| Bundle principale | `index-Dh7KveFv.js` |
| Ripristino frontend | `2461c2079982941aa49a8c9d89d2452e8a0cb3ca` · deployment precedente `59a23baa-3164-54a4-bb8c-2b99869ea303` · `index-DCSfXjzL.js` |

### Prove del rilascio

- Prima del Publish, HEAD GitHub del ramo collegato e revisione Lovable identiche allo SHA autorizzato. Il confronto con il genitore ha confermato solo nove file in `src/adminv2`. Un solo Publish frontend tramite Lovable. Nessun intervento su Edge, SQL, permessi, Gemini o Shopify.
- La cronologia mostra «P0 · Nuovo prodotto, calendario e bozze private Admin V4» come pubblicato. Il pannello segnala «Il tuo sito web è aggiornato». Durante la propagazione il dominio ha temporaneamente servito la versione precedente. Tra le 14:03:43 e le 14:03:47 CET, homepage, catalogo Admin, nuovo prodotto e archivio privato hanno risposto HTTP 200 con lo stesso identificativo della richiesta di Publish. Anche il dominio nativo, seguendo il reindirizzamento, ha restituito la nuova versione.
- Controlli mirati nel browser con la sessione del titolare. In [Nuovo prodotto](https://onlinegarden.it/admin/products/new) sono visibili Scheda botanica, Dati prodotto e calendario, Salvataggio catalogo interno e Creazione DRAFT Shopify. Calendario aperto con 12 mesi per ciascuno dei quattro periodi. Nessun mese modificato o dato salvato.
- Dal catalogo la ricerca «Yucca rostrata» passa a [Bozze private](https://onlinegarden.it/admin/bozze-editoriali?private=1) conservando il testo. Nessun risultato personale per il titolare. Il [collegamento alla bozza di Marco](https://onlinegarden.it/admin/products/new?bozza=56ca4d0b-85a5-46f0-85c0-9915fdd7f562) apre il percorso e nega correttamente l’accesso all’account del titolare. Nessuna regressione evidente nelle viste controllate.
- Rilettura del database prima e dopo il Publish e dopo il controllo del collegamento. Proprietario Editor invariato, stato `ready`, revisione 5 presente nello storico, 19 testi compilati, impronta dell’intero documento identica, nessuna operazione di catalogo associata. L’apertura positiva dal profilo di Marco e il primo utilizzo commerciale restano da verificare separatamente. La suite del candidato non è stata rieseguita.

### Ripristino in produzione

Se autorizzato, ripristinare il frontend precedente tramite la revisione di riferimento. Se nel frattempo sono entrate altre modifiche, annullare selettivamente il solo delta P0, controllare il confronto e pubblicare il frontend risultante. Verificare l’identificativo della nuova distribuzione, l’accesso Admin e l’integrità delle bozze. Nessun ripristino di dati, grant o funzioni Edge.

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Storico del 17 dicembre 2026 · Candidato in preview

**P0_NEW_PRODUCT_WORKFLOW_READY · P0_NEW_PRODUCT_CALENDAR_READY · P0_PRIVATE_DRAFT_NAVIGATION_READY**

| Riferimento | Riscontro |
| --- | --- |
| Produzione di riferimento | `2461c2079982941aa49a8c9d89d2452e8a0cb3ca` |
| Branch di lavoro | `codex/p0-nuovo-prodotto-marco-20261217` |
| Codice e fixture | `97b50fda298c8cab5a05d6ff1ce2a3583d141e46` |
| Preview Lovable · 13:37 CET | `cea0e91a9a8c8273ed1b1506a180719e2ff9694a` su `codex/navbar-categorie-footer`, stato `ready` |
| Accessi preview | [Nuovo prodotto](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/products/new) · [Bozze private](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/bozze-editoriali?private=1) |

Import selettivo dei soli nove file in `src/adminv2`. Confronto di `src` identico al candidato. Controllati direttamente nella revisione Lovable il pulsante di prosecuzione, la lettura del calendario, il filtro privato e il pulsante DRAFT. Prima e dopo, onlinegarden.it serve lo stesso identificativo di distribuzione `59a23baa-3164-54a4-bb8c-2b99869ea303` e `index-DCSfXjzL.js`. Nessun Publish, deploy Edge, migrazione, scrittura sul catalogo reale, intervento su grant o chiamata Gemini. Invariati storefront, checkout, colori, FAQ, varianti esistenti e backend C.2.

### Riscontri reali in sola lettura

- Yucca rostrata del caso sotto riportato, proprietario Editor nominativo, scheda privata `ready` alla revisione 5, 19 testi compilati e zero avvisi di fonte irrisolti. Prima e dopo l’import coincidono impronta dell’intero documento, revisione, stato e presenza della versione nello storico. Nessuna operazione di catalogo con lo stesso autore e la stessa chiave. I due omonimi di novembre, uno `LOCAL_DRAFT` e uno `VERIFIED_DRAFT`, sono distinti dalla scheda di dicembre. Lo SKU identifica il prodotto commerciale, il nome da solo può essere ambiguo.
- Marco resta Editor. Entrambi i profili nominativi attivi hanno `drafts`, `edit`, `sync` e i quattro campi del registro. Lo storico dell’Editor contiene anche una creazione verificata. Nella sessione disponibile del titolare è visibile «Nuovo prodotto». Nessun blocco nominativo riscontrato. Nessuna impersonificazione o scrittura per provare le capability.
- La disponibilità runtime dipende da `canAuthorDraft`, `canSaveDraft`, `canSendDraft`, `canRecover` e dalla proprietà dell’operazione. La risposta corrente della sessione personale di Marco e il flag di invio Shopify non sono stati verificati direttamente. I grant da soli non certificano la disponibilità commerciale.

### Percorso e protezioni

1. `marco_list` mantiene lato server il filtro proprietario per le bozze senza prodotto. `marco_open` verifica il proprietario anche da URL diretto. Ricerca e filtro privato leggono le pagine autorizzate da 30 record, eliminando duplicati. L’archivio può richiedere più richieste in presenza di molte schede.
2. La CTA controlla proposte, modifiche e avvisi. Da `reviewed` attende la conferma e la risposta `ready`. Da `ready` usa la revisione esistente. `MarcoCatalogTransfer` rilegge l’associazione e rende esplicita la scelta dei testi. Prima di salvare si ricontrollano revisione e collegamento. Una modifica concorrente rilevata blocca l’invio. La rilettura e il salvataggio restano due operazioni distinte.
3. `preview_new_product` verifica SKU e dati commerciali. Il salvataggio richiede conferma, approvazione server e chiave della bozza privata. La RPC esistente riconcilia la richiesta per autore e chiave. `save_new_product` apre il prodotto restituito con il riferimento dell’operazione. Una scheda già associata rimanda al prodotto esistente.
4. `get_product_operations` espone riepilogo, proprietà e stato. Nel percorso guidato servono SKU coincidente, autorizzazioni, revisione botanica completata quando richiesta e stato locale. La conferma esplicita avvia `create_shopify_draft`. Il blocco del doppio clic si aggiunge al controllo atomico esistente `admin_claim_draft`. Per `IN_FLIGHT` o `NEEDS_RECONCILIATION` usare `recover_shopify_draft`. Nessuna seconda creazione automatica e nessuna pubblicazione.

### Matrice Admin → Shopify del calendario

| Etichetta | Registro e chiave in draft.botanical | Metafield prodotto |
| --- | --- | --- |
| Fioritura | periodo_di_fioritura | custom.periodo_di_fioritura |
| Messa a dimora | periodo_di_messa_a_dimora | custom.periodo_di_messa_a_dimora |
| Raccolta | periodo_di_raccolta | custom.periodo_di_raccolta |
| Potatura | periodo_ottimale_di_potatura | custom.periodo_ottimale_di_potatura |

Definizioni lette nel registro attivo. `FieldEditor` e `toggleMonth` usano l’elenco esistente. Nessuna proposta automatica dei periodi. Prima del salvataggio interno solo i mesi vengono conservati in `sessionStorage` per account e bozza nella scheda corrente, senza testi o conferme. Con memoria browser indisponibile rimangono in React durante il passaggio. Non sono salvati nella revisione botanica remota. La conferma di ogni chiave viene annullata alla modifica. Il backend esistente normalizza i mesi e usa il proprio formato testuale per Shopify. Nessuna nuova definizione.

### Collaudo e limiti

- Typecheck e build Vite superati. Fixture `scripts/browser/marco-nuovo-prodotto.spec.ts` con API locali simulate, 13 casi per motore, 26/26 superati su Chromium e WebKit. Il percorso a 390 e 1280 px controlla anche l’assenza di overflow. Coperti ripresa, fonti, revisione, conferma e persistenza mesi, ricerca oltre i primi 30 record, diniego ad altro account, prodotto associato, avvisi irrisolti, SKU occupato o discordante, revisione cambiata, salvataggio interrotto, doppio clic, annullamento, invio disabilitato e riconciliazione.
- Safari macOS nativo con fixture locale separata. Verificati apertura, revisione 5, Calendario e CTA. Il controllo remoto era disattivato e la finestra ha perso il focus durante l’interazione. Il percorso completo è verificato su WebKit. Nessuna prova fisica su iPhone.
- Confronto aggiuntivo della suite storica `marco-botanico.spec.ts` su Chromium. Tre passati e sei falliti sia sulla baseline sia sul candidato. Le attese riguardano il controllo SEO, la casella Irrigazione e il link Nuova scheda botanica nei test dei consumi. Nessun aggiornamento opportunistico dei test preesistenti.
- Alla preparazione del candidato, il collaudo personale, la creazione Shopify e il Publish erano separati. Il successivo rilascio frontend è documentato sopra. La preview può usare servizi reali. Evitare conferme commerciali durante la sola verifica dell’interfaccia.

### Ripristino

Annullare il solo commit `cea0e91a9a8c8273ed1b1506a180719e2ff9694a` con un commit inverso sul ramo di preview e controllare il confronto dei nove file Admin con la baseline, preservando eventuali modifiche successive. Nessun ripristino dati o backend. Chiudere la scheda elimina le selezioni temporanee non salvate. Conservare separatamente i mesi verificati prima di cambiare versione.

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Segnalazione iniziale e analisi storica

**Stato iniziale OPEN · analisi basata su screenshot reale e codice frontend. Nessun fix o deploy eseguito.** Baseline produzione: `2461c2079982941aa49a8c9d89d2452e8a0cb3ca`. Conservare PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## Caso reale riproducibile

L'Editor Marco sta creando una scheda *Yucca rostrata* nella pagina `/admin/products/new?bozza=56ca4d0b-85a5-46f0-85c0-9915fdd7f562` (ID bozza letto dallo screenshot dell'utente; confermare dal backend prima di usarlo nelle scritture). Screenshot del titolare del 17 dicembre ore 12:47 italiane: Revisione 5, descrizione breve presente e modificabile; sotto 'Segna come revisionata' si legge 'La bozza resta privata nell’Admin' e 'Le modifiche non sono ancora state inviate a Shopify'. In navigazione catalogo non la trova, ma compare fra le bozze private. Manca calendario dei mesi in questa vista.

### Riscontri da codice

- `src/adminv2/pages/NewProductPage.tsx` instrada il nuovo prodotto al `MarcoBotanicalEditor` quando la query NON contiene `gestione` (linee 45–54 alla baseline).
- `MarcoBotanicalEditor.tsx` per `productId=null` propone collegamento 'Continua alla compilazione della nuova bozza' soltanto quando `canTransfer`; URL di seconda fase `/admin/products/new?gestione=1&bozza=<id>&revisione=<versione>` (linee 355–356 e 405–419). 'Segna come revisionata' non crea automaticamente il prodotto.
- In `NewProductPage.tsx`, modalità `gestione=1`, la sezione **Calendario** esiste (linee 318–355) ed è costruita dalle definizioni `periodo_*` del registro; la creazione interna avviene con `save_new_product` e la separata creazione `create_shopify_draft` dopo esplicita conferma (linee 102–127 e 420–469).
- La sincronizzazione campi nel workspace V4 richiede un prodotto Shopify già mappato e identità verificata; non vale per bozza botanica privata.

## Obiettivi UX/operativi

1. **Percorso leggibile end-to-end:** un wizard guidato o CTA persistente 'Continua alla creazione del prodotto', con step e differenza esplicita fra 'Bozza botanica privata', 'Prodotto salvato nell’Admin', 'DRAFT Shopify verificato', 'Prodotto pubblicato'. Dopo 'Segna come revisionata' mostra prossimo passo, non un vicolo cieco. Preservare fase separata 'Pronta per sincronizzazione' se richiesta dalla policy.
2. **Ricerca senza confusione:** la ricerca del catalogo distingue i prodotti da bozze botaniche senza far pensare che la bozza sia scomparsa. Aggiungere link/risultato chiaramente etichettato di bozza privata nello spazio autorizzato (o ricerca integrata), con filtro proprietario e isolamento utenti; NON renderla prodotto pubblico o accessibile ad altri account per errore. Solo dopo `save_new_product` il prodotto interno entra nella lista catalogo secondo le regole esistenti.
3. **Calendario mesi nel percorso guidato:** presentare la selezione manuale dei mesi di fioritura, potatura ecc. come step richiudibile del nuovo prodotto; conservare i valori attraverso la transizione fra fase botanica e `gestione=1`. Riutilizzare `FieldEditor`, `toggleMonth` e le definizioni runtime `periodo_*`; non inventare mesi da Gemini e non creare mapping nuovi senza verifica. Richiedere conferma delle fonti.
4. **Creazione DRAFT Shopify**: esporre chiaramente il pulsante dopo salvataggio/anteprima del prodotto interno con controllo dei permessi Editor, SKU univoco, dati commerciali obbligatori, idempotency key e ripristino `recover_shopify_draft` se la risposta è incerta. Nessuna pubblicazione LIVE automatica, nessun bypass di verifica o autorizzazioni.
5. **Bozza reale intatta:** revisione 5 e tutti i testi, fonti, decisioni e avvisi conservati; non ripetere generazioni Gemini, non sovrascrivere o clonare in modo silenzioso, nessuna duplicazione Shopify. La nuova scheda può richiedere SKU, prezzo, varianti, formato e categoria prima di crearla (operatore autorizzato). Distinguere il normale flusso di aggiornamento di un prodotto esistente da quello di creazione DRAFT.
6. **Accessi e qualità:** verificare con Editor Marco e Admin; stati loading/error/partial, mobilità Safari/iOS, responsive. Controlli mirati con fixture, nessuna riscrittura dell'Admin V4.
7. **Documentazione:** aggiornare `docs/PROJECT_STATUS.md`, `docs/editor-step1/GUIDA-MARCO.md`, `docs/editor-step1/DESIGNER.md`, questo verbale e matrice Admin→Shopify. Distinguere controlli sintetici da prove effettive.
 
## Procedura provvisoria precedente al candidato

Salvare la revisione 5; completare 'Segna come revisionata' e successivo stato di preparazione, quando disponibile; usare la CTA `Continua alla compilazione della nuova bozza`, oppure la pagina `/admin/products/new?gestione=1&bozza=<id>&revisione=5` dopo avere salvato e verificato lo stato corrente; compilare dati prodotto e il gruppo Calendario, confermare i dati con fonte, eseguire anteprima e 'Salva bozza nell’Admin'; solo dopo esplicita conferma creare `DRAFT Shopify`. Non cliccare ripetutamente in caso di risultato incerto; verificare stato con 'Recupera stato senza ricreare'. Creare DRAFT non pubblica il prodotto nel sito.

## Ambito e criteri di chiusura

**P0 / nessun Publish, deploy Edge, migrazione, AI o scrittura commerciale nell'ambito della sola registrazione.** La correzione frontend in preview può riusare i backend esistenti. Se si scopre una capability reale mancante per Marco, verificare e correggere solo quella; mai dare ruolo Admin per sbloccare. Un collaudo di creazione DRAFT Shopify reale richiede SKU e prodotto espressamente concordati e deve distinguersi dalle fixture. `P0_NEW_PRODUCT_WORKFLOW_READY` solo se i tre problemi sono coperti; `P0_NEW_PRODUCT_LIVE` solo dopo distribuzione e verifica.

Hotfix FAQ del 17 dicembre separato: produzione `2461c20`, documentazione `docs/release/editor-botanico-marco/HOTFIX-FAQ-2026-12-17.md`. FAQ della Gaura ancora da inviare dopo controllo di sicurezza dell'ultima risposta. Non confondere con Yucca rostrata in creazione.

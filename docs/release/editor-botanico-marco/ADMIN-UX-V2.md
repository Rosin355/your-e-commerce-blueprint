# Admin Marco UX V2 — verbale di preflight, 5 dicembre 2026

**BLOCKED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

Questo è il verbale del mandato condizionato, non il documento candidato recuperato da GitHub. Non è stato importato o ricostruito il candidato `193a14018b274ca360b9a7a0cf273d30688127a3` del branch `codex/admin-marco-ux-v2`.

## Riscontri effettivi

- Checkout locale pulito, HEAD `50cf869`, import parità `a91ea42` nella cronologia.
- GET pubblico `https://onlinegarden.it/`: HTTP 200, bundle `/assets/index-zrzhSjSU.js`.
- Oggetto candidato non presente nel checkout; nessun recupero/import avviato dopo l'arresto al gate obbligatorio.
- Lo strumento di deploy permette di indicare i nomi delle funzioni, non leggere o ripristinare una versione distribuita identificata.
- Le istruzioni Cloud e la documentazione ufficiale non attestano un recupero dell'artefatto runtime e un ripristino indipendente della sola `product-admin-api`. Non è stata acquisita una versione dal pannello di gestione: accesso a tale controllo non disponibile agli strumenti della sessione.
- Un digest sorgente, un commit Git o il ripristino generale della cronologia non soddisfano il requisito imposto dal titolare.

## Impedimento concreto

Non posso attestare la versione Edge attiva recuperabile e garantire la procedura di ripristino isolato. Il mandato impone in questo caso BLOCKED senza distribuire. Non è una dichiarazione che il ripristino sia impossibile sulla piattaforma: è il limite di accesso e verifica di questa sessione.

## Registro versioni

| Voce | Precedente | Nuova |
| --- | --- | --- |
| Import Lovable | `a91ea42`, HEAD locale `50cf869` | Nessuno |
| Frontend pubblico | `index-zrzhSjSU.js`, verificato in questa sessione | Nessuno; invariato |
| `product-admin-api` | Release parità documentata; ID/versione runtime recuperabile non acquisiti | Nessun deploy |
| `product-admin-ai` | V1 secondo il precedente verbale; non interrogata in questa sessione | Nessun deploy |
| Policy AI e grant | Nessuna nuova lettura database effettuata | Nessuna modifica |

## Collaudi non eseguiti

Nessun test simulato del candidato né collaudo reale UX V2 eseguito, perché il preflight obbligatorio precede import e distribuzione. Typecheck/build non avviati manualmente; non vi sono modifiche applicative.

Dopo il superamento del gate restano: confronto selettivo candidato/base, assenza di migrazioni/grant nuovi, capability autentiche Marco sulle sei destinazioni, token 0 per campo autorizzato assente, diniego motivato del titolare senza grant specifico, identità/GID e privilegi commerciali invariati. Solo dopo esito positivo della Edge sarebbe consentito il Publish. Restano quindi anche Toast/Island senza duplicazioni, campi vuoti, preservazione dei testi, riepilogo di selezione, leggibilità 390/1280 px e PDP Dalia/Yucca. Nessuna sessione personale usata e nessun collaudo Marco dichiarato completato; nessuna password richiesta.

## Operazioni e rollback

Eseguite solo letture locali, lettura della pagina pubblica e consultazione documentazione. Aggiornati soltanto questo verbale, `docs/PROJECT_STATUS.md`, guida Marco e roadmap. Zero chiamate AI, zero scritture Shopify, zero scritture DB, zero SQL, zero deploy, zero Publish; nessuna modifica a quote, budget, grant, configurazioni, prodotti, design, catalogo o checkout. Nessun rollback eseguito o suggerito come generale. Non è disponibile una ricevuta sufficiente per il rollback Edge richiesto.

Fonti ufficiali consultate: https://docs.lovable.dev/features/edge-functions e https://docs.lovable.dev/features/projects/history . La cronologia generale non è una procedura di rollback isolato attestata per questo mandato.

## Sblocco rilascio — verifica del 5 dicembre 2026

**BLOCKED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Verifica alle 10:25 UTC, base locale `5ccafa5`; nessuna implementazione UX V2 ripetuta.

### Metodo ufficiale e accesso

La Management API documenta GET `/v1/projects/{ref}/functions/{function_slug}/body` per recuperare il corpo della funzione. Richiede scope OAuth `edge_functions:read` oppure permesso del token fine-grained `edge_functions_read`. Tentativo in sola lettura senza credenziali di gestione: **HTTP 401**, risposta `No access token provided`. Non è un diniego al titolare né un errore della funzione applicativa: manca l'accesso di gestione nella sessione dell'agente.

CLI disponibile `2.121.0`, ma nessun token di gestione disponibile per `functions download`. Non sono state utilizzate chiavi applicative come credenziali di gestione, né cercate credenziali fuori dagli accessi autorizzati. Il backend risulta attivo e gestito da Lovable Cloud. Gli strumenti consentono deploy selettivo per nome, non recupero del corpo o dell'identificativo della versione distribuita. La documentazione Lovable distingue il sorgente nel repository dall'artefatto distribuito e non documenta un token Cloud per questo download.

### Confronto alternativo e completezza

`git diff a91ea42 HEAD -- supabase/functions/product-admin-api supabase/functions/_shared supabase/config.toml` è vuoto. La copia sorgente di riferimento è quindi ancora quella dell'import parità `a91ea42`, documentato nel verbale `50cf869`; quest'ultimo registra deploy selettivo, digest **sorgente** abbreviato `99beb8e9…e2b2d5` e diniego 401 per token invalido. Non registra un bundle scaricato, un hash remoto o una capability autenticata riletta. Queste evidenze non provano l'identità del sorgente con la funzione oggi operativa.

Sono presenti import locali nella cartella della funzione e in `_shared`, oltre a dipendenze ESM `@supabase/supabase-js@2.49.8`. La configurazione locale non contiene un blocco specifico per product-admin-api né un import map specificato. I sorgenti utilizzano flag di scrittura, catalogo, canary, approvazione operativa, bozze e sincronizzazione; i valori runtime e la configurazione effettivamente distribuita non sono stati esportati o attestati. Nessun segreto incluso nei documenti. Senza recupero remoto non si possono certificare inclusione dei moduli, import map, dipendenze e versione runtime del pacchetto precedente. Non è stato creato un archivio etichettato falsamente come rollback verificato.

### Registro deploy e rollback

| Elemento | Prima | Dopo questa verifica |
| --- | --- | --- |
| Sorgente di riferimento | `a91ea42`, verbale `50cf869`, base documentale `5ccafa5` | Invariato |
| Copia verificata della release Edge operativa | Non acquisita | Non acquisita |
| ID/versione Edge runtime | Non disponibile | Nessun deploy; non disponibile |
| Bundle pubblico | `index-zrzhSjSU.js` | GET pubblico conferma `index-zrzhSjSU.js`; nessun Publish |
| Candidato UX V2 | `193a14018b274ca360b9a7a0cf273d30688127a3` | Non importato |

Metodo previsto di ripristino selettivo: ricollocare **solo** la cartella precedente verificata product-admin-api e i suoi moduli condivisi necessari, mantenere configurazione non segreta compatibile e segreti già gestiti da Cloud, poi richiedere deploy con `function_names: ["product-admin-api"]`; nessun SQL, nessun deploy product-admin-ai e nessun rollback generale. Dopo il ripristino verificare autenticazione, capability in sola lettura e lettura prodotto, senza AI o scritture Shopify. **Questa è una procedura condizionata, non un ripristino certificato o eseguito**: mancano il pacchetto operativo verificato e la sua configurazione runtime.

**Singolo ostacolo concreto:** accesso autorizzato al download del sorgente e della configurazione della product-admin-api effettivamente distribuita non disponibile agli strumenti di questa sessione; le evidenze alternative non ne provano l'identità. Il solo deploy per nome è disponibile, ma non supera il gate di completezza del rollback richiesto.

### Test e operazioni

Eseguiti: GET ufficiale di recupero (401), controllo presenza dell'accesso senza lettura di valori segreti, consultazione documentazione, confronto sorgenti Git e lettura bundle pubblico. Nessun test applicativo pertinente a questi soli aggiornamenti documentali. Build/typecheck non avviati manualmente; nessun codice modificato.

Non eseguiti: import e verifica SSNTL, collaudi UX V2, Toast/Island, token prima scrittura, sei sezioni, inizializzazione campo vuoto, diniego motivato e riepilogo Shopify; sessione personale Marco non usata. Guida operativa invariata perché il percorso reale non cambia.

Zero chiamate AI, zero scritture Shopify, zero scritture DB/SQL, zero deploy/Publish; quote, budget, policy V1, grant, Yucca gloriosa, cronologia, collegamento Shopify, design, catalogo e checkout non modificati.

Fonti: https://supabase.com/docs/reference/api/v1-get-a-function-body ; https://docs.lovable.dev/features/edge-functions ; https://docs.lovable.dev/integrations/git-sync-overview .

## GO Lovable Cloud — rilascio tecnico 5 dicembre 2026

**PARTIAL · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Rilascio tecnico eseguito; collaudo personale ancora PENDING. Il GO successivo del titolare supera il precedente gate: accettato esplicitamente che il rollback selettivo non garantisca il runtime precedente esatto. Nessun nuovo tentativo di gestione/download 401/403.

### Import e perimetro

Candidato `193a14018b274ca360b9a7a0cf273d30688127a3`, parent parità `5ccec7aa18b84e9f64ab6d04da03227de0b87462`, verificati con Romesh's GitHub API HTTP 200. Archivio del commit recuperato in staging temporaneo, senza importare metadata repository. Import funzionale selettivo **`53c25d3`**, base `809dd21` e precedente import `a91ea42` conservati.

Importati 26 file funzionali/test/configurazione del delta; esclusi i verbali candidati, la guida e DESIGNER da sostituzione cieca e il test prompt C fuori perimetro. Aggiornamenti locali circoscritti: ombra feedback come token globale senza cambiare gli altri valori; superficie Island con token semantici; narrowing del valore generato e dei bounds nel test invece di nuove non-null assertion. Nessuna migrazione, grant o policy modificati. Nessun file storefront, catalogo pubblico, account o checkout modificato. Conservati file esclusivi Lovable e configurazione esistente. product-admin-ai e `_shared` invariati.

SSNTL Toast/Island importati come sorgente candidato, namespace in components.json, Sonner **2.0.8**, Hugeicons React **1.1.10**, core-free-icons **4.4.0**, installati con bun e lockfile npm candidato preservato. Un solo Toaster nel root, notifiche delle operazioni aggregate; salvataggio, confronto e invio restano separati, nessun invio automatico.

### Registro deploy e frontend

| Voce | Prima | Dopo |
| --- | --- | --- |
| Import | `a91ea42`, documentazione `809dd21` | `53c25d3` |
| Frontend pubblico | `index-zrzhSjSU.js` | **`index-DPXfc3X1.js`**, GET e browser pubblico verificati |
| Dettaglio Admin | `ProductDetailPage-CN0ciNPo.js` documentato | **`ProductDetailPage-BT2RrywJ.js`**, riferimento nel bundle servito |
| product-admin-api | Sorgente parità in `a91ea42`, digest abbreviato `99beb8e9…e2b2d5`; ID runtime non acquisito | Deploy tool SUCCESS; SHA sorgente/settings **`8aec3fb57be1f2ae523ce09446b38fd3cf60f24faea9aac33df1b6f2e64172fe`**; ID/versione runtime non restituiti |
| product-admin-ai | Versione già operativa | **Non distribuita**, sorgenti invariati |

Il checksum restituito dal deploy è dei file/settings inviati, non un hash binario remoto. Publish richiesto dopo controlli Edge; prima lettura ancora sulla baseline durante propagazione, poi nuovo bundle verificato effettivamente su onlinegarden.it.

### Prove effettuate

- Node offline **51/51 PASS**: missing-field/token 0, token mancante negato, concorrenza, grant nominativi, motivazione role_forbidden, destinazione custom.care_info, trasferimenti, permessi preesistenti. Nessun accesso a provider nei test.
- Deno **7/7 PASS** lifecycle con provider sintetici chiusi; `deno check product-admin-api/index.ts` PASS. Inizialmente invocato quel test col runner Node incompatibile (Deno undefined), poi eseguito correttamente con Deno. Nessun test live di mutazione.
- Compilazione automatica frontend **build OK**; build/typecheck del progetto non avviati manualmente. Il gate automatico non ha segnalato errori. Nessun typecheck manuale separato attestato.
- Suite browser JS: **non eseguibile** (Chromium headless shell richiesto dal runner non installato). Fallback Python Playwright sul browser disponibile: **PASS a 390 e 1280 px**. Campo assente/token 0 salvato solo in fixture, zero sync; sei destinazioni, apertura campo vuoto e Annulla; riepilogo unico Shopify, destinazione e conferma disabilitata senza selezione; successo singolo, Island con due operazioni e rimozione al termine, errore persistente oltre sei secondi, Alt+T, chiusura 48px, assenza overflow ed errori JS. Le operazioni sintetiche AI non contattano alcun provider.
- Edge live: token invalido **401 Token non valido o scaduto**; senza token **401 Token mancante**. Disponibilità e gate verificati, non capability nominative live. Sessione `--self` non disponibile (nessun account Auth corrispondente nella sessione); nessuna creazione utente, impersonazione o variazione permessi eseguita.
- Storefront live: catalogo con prodotti, **Dalia Glory** titolo/foto/specifiche/calendario e nessun overflow a 390/1280; Yucca generica pubblica distinta, descrizione HTML presente desktop/mobile. Accesso clienti raggiunge la pagina di login Online Garden; login personale non eseguito. Carrello locale con Dalia, quantità e subtotale verificati. Checkout navigato con **cartCreate intercettato e risposta sintetica**, per rispettare zero scritture Shopify; checkout remoto/ordine non eseguiti.
- **Yucca gloriosa**: HTML congelato verificato integralmente offline a 390/1280, **32 blocchi, 15 titoli**, paragrafi e formattazione preservati. Il percorso `/products/yucca-gloriosa` non è il suo indirizzo live e restituisce prodotto non trovato; non dichiarato regressione. Indirizzo esatto non presente nei riferimenti disponibili/sitemap. Lettura del GID via connettore Shopify negata (token online scaduto o mancante); nessun retry o riconnessione. Continuità live esatta quindi **PENDING**, non sostituita dalla prova Yucca generica.

### Ripristino migliore disponibile, non garantito

Sorgenti precedenti conservati nei commit `a91ea42` / `809dd21`; nessun rollback eseguito. Per ritirare UX V2 ripristinare selettivamente i soli file frontend/configurazione/dependency cambiati in `53c25d3` da `809dd21` e rimuovere i nuovi file UX, mantenendo verbali e file non coinvolti; ripubblicare. Per Edge ripristinare solo capabilities.ts e serializers.ts da `809dd21` (gli altri file della funzione e `_shared` non sono cambiati), quindi deploy **solo product-admin-api**. Non toccare DB, AI, grant, quote o cronologia. Rileggere autenticazione, capability e prodotto senza mutazioni. Configurazioni/segreti Cloud mantenuti, nessuna credenziale esportata. Questo ripristina il riferimento sorgente precedente, **non certifica il runtime precedente esatto**, rischio accettato nel GO.

### Controlli mancanti e limiti

Marco/titolare personali: capability live, token iniziale con grant reale, diniego reale senza grant e visualizzazione Admin autenticata restano PENDING per sessioni non disponibili; non bloccano il rilascio tecnico secondo il GO. Yucca gloriosa live resta PENDING per indirizzo non acquisito e connessione Shopify scaduta. Nessun test di salvataggio reale prodotto effettuato. VoiceOver/iPhone fisico e checkout remoto non verificati.

## Fix 5 dicembre · notifiche, ricerca e titolare
Le letture `marco_costs` automatiche non generano successi; la query condivisa elimina il doppio caricamento avviso/pannello. Solo «Aggiorna» esplicito emette una ricevuta, errori persistenti e nessun retry automatico dei consumi. Catalogo: Island condivisa durante le richieste effettive, debounce 350 ms, AbortSignal e cache per utente/query, risultati precedenti non sostituiscono quelli nuovi; niente ricevute di successo sulle letture. Indicatori anche per dettaglio e fonte prodotto, nessun secondo Toaster.

Migrazione `0033_owner_botanical_six_fields`: solo titolare Admin+Editor, sei chiavi aggiunte; predicato RPC nominativo conserva grant edit e Admin, consente prima scrittura con versione 0. Marco invariato. Nessun deploy delle Edge (in particolare product-admin-ai), AI o Shopify. [Matrice](fix-notifiche-hud/MATRICE-PERMESSI.md), [snapshot](fix-notifiche-hud/SNAPSHOT.md), [verbale e rollback](fix-notifiche-hud/VERBALE.md).

Node 34/34, banco PostgreSQL su socket locale e browser sintetico desktop/mobile PASS; build automatica OK. Sessione personale riconosciuta al preflight ma non più disponibile al collaudo, quindi endpoint capability/browser reali restano non verificati. Controlli DB e calcolo capability con definizioni reali non equivalgono a sessione browser reale. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.
Publish richiesto da `6ab944e`, in propagazione; ultimo bundle pubblico osservato `index-DPXfc3X1.js`, nuovo asset non attestato.
Verifica successiva conclusa: **`index-Bz0gXnwG.js`** pubblico con `ProductsPage-BxPWk1Bm.js`, `MarcoDraftsPage-Cq2fMtih.js`, `adminApi-ag9Ou4CS.js`; HUD ricerca e controllo explicit presenti nel chunk servito. Resta solo il collaudo personale dei sei campi.

**Zero chiamate AI, zero scritture Shopify, zero ordini, zero SQL/migrazioni, zero cambi grant/policy AI V1/quote/budget.** Nessuna pubblicazione commerciale, nessuna modifica SKU/prezzi/inventario/varianti, nessun rollback generale. Guida Marco aggiornata sul solo percorso effettivamente rilasciato.
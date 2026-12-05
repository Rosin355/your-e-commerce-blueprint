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
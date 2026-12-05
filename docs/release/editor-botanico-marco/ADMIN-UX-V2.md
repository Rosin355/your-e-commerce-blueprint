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
# Workflow guidato Marco + PDP — verbale Lovable

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Mandato del titolare: import e Publish esclusivamente frontend dopo preflight positivo; niente Edge, SQL, grant, Gemini o scritture Shopify.

## Preflight e versioni

- Repository `Rosin355/your-e-commerce-blueprint`, candidato `1b614445fa39ecc9880dc3f760030c81325b5b71`, parent `193a14018b274ca360b9a7a0cf273d30688127a3` verificato tramite Romesh's GitHub API.
- Baseline sorgente `9e38c1b66499b0bac4d05d9100bb55dbcbd49301`; bundle pubblico `index-Bz0gXnwG.js`, riverificato il 9 dicembre 2026. Nessuna versione pubblica successiva rilevata.
- Import selettivo salvato in `dc7efce4f560de92bbce8f52822aedd66d76e0ae`: 9 file frontend, 3 test candidato e 1 test end-to-end aggiuntivo; nessun merge globale. Il controllo stringa generata già presente è preservato. Notifiche/HUD, archivio e permessi della release corrente non sono sovrascritti.
- `98dd81b` modifica automatica della piattaforma al supporto sessione preview: non è parte del delta candidato e non è stata modificata dall’agente.

## Percorso verificato

La guida usa stato reale della bozza, proposte aperte, modifiche locali e capability. Le evidenze sono inizialmente chiuse. Il ritorno mantiene l’ID prodotto e aggiunge la revisione solo se pronta e trasferibile. Il modulo catalogo riceve esclusivamente i testi accettati, non `generated`. Preparazione, salvataggio interno e invio Shopify sono separati. Le caselle di invio partono vuote; un esito incerto impedisce la ripetizione dalla stessa conferma. Il DRAFT di un prodotto nuovo richiede azione separata.

## Prove effettive

| Prova | Esito |
|---|---|
| Chromium botanica/PDP/Toast/Island | 24/24 PASS |
| Confronto approvato, esito incerto e valore vuoto | 3/3 PASS, solo risposte sintetiche |
| Percorso completo modifica → salva → revisiona → pronta → stesso prodotto → prepara → salva → confronto Shopify chiuso senza invio | 1/1 PASS, dati sintetici; ID invariato e proposta non approvata esclusa |
| DRAFT separato nel percorso legacy | 1/1 PASS, simulato; nessuna pubblicazione |
| Node proiezione botanica e sanitizzazione | 14/14 PASS |
| Consumi automatici silenziosi, receipt esplicita, cancellazione/race ricerca, Island | Python desktop 1280/mobile 390 PASS |
| Admin reale titolare | Accesso, ricerca Yucca, apertura prodotto e scheda botanica dello stesso ID PASS in sola lettura; nessun salvataggio |
| Marco reale | Non eseguito: serve la sessione personale di Marco |
| Compilazione automatica | Ultima voce build OK; nessuna build manuale |

Il primo avvio browser JS non trovava Chromium 1255; eseguito con Chromium già installato, senza cambiare dipendenze/app. Le fixture del test aggiuntivo sono state completate per le letture archivio/ricevuta e il selettore del textbox; nessun codice prodotto è stato cambiato per far passare i test.

Suite Node generale: 772 PASS / 21 FAIL sul candidato; baseline eseguita nella propria cartella 773 PASS / 20 FAIL. La differenza è il test sorgente che presume `article className` contigui, mentre il candidato aggiunge ID/focus prima di className. Aggiornato solo quel matcher per ammettere attributi intermedi. I 20 fallimenti precedenti riguardano test storici e handler Deno/jsr non eseguibili dal loader Node; non si dichiara verde la suite generale e non si correggono backend fuori mandato.

## PDP reali e fixture

Yucca gloriosa: `/products/og-draft-3b789753-cc7f-4ac9-8080-ad3f2b4567e8`.
Dalia Glory: `/products/dalia-glory-bulbi-da-fiore-per-grandi-fioriture-estive`.

Prima del Publish, entrambe le PDP pubbliche verificate a 390 e 1280 px: titoli corretti, descrizione presente, zero overflow. Hash HTML renderizzato baseline Yucca `934c8c80542ed77a9a031f49cf42c6219362dd880dbca2b9b8c4f05bd8b357a2`; Dalia `54c448f61e71eb099ceda8ed4d0110230fb2d201a057e0f1cd11574c86a35e4e`.
Fixture preview entrambe a 390/1280: larghezza 358px mobile, 640,6875px desktop (72ch), interlinea 28px su 16px, zero overflow; sanitizzazione/HTML e calendario preservati. Catture osservate nel sandbox, non confuse con prove dell’account Marco.

## Publish e limiti

Publish non ancora richiesto in questo verbale. Nuovo bundle da registrare solo dopo lettura effettiva di `onlinegarden.it`. Collaudo personale di Marco e salvataggi reali restano fuori dalle prove effettuate. Una pubblicazione frontend non equivale alla pubblicazione commerciale di un prodotto.

## Rollback esclusivamente frontend

Riferimento ripubblicabile: `9e38c1b`, bundle `index-Bz0gXnwG.js`. Ripristinare esclusivamente i 9 file frontend del delta (inclusa rimozione di WorkflowGuide, assente in baseline) e ripubblicare; non ripristinare l’intero repository, DB, Edge, grant o configurazioni. Verificare di nuovo Admin, catalogo, due PDP e carrello. Nessun rollback eseguito.
## Gate finale pre-Publish — 11/12/2026 — RELEASE_GATE_BLOCKED

- Produzione (letta da Lovable): `3b30b581c9ed9e71816cd71ad9976f64fa91e924`, pubblicata 10/12/2026 19:26:18 UTC, pubblica; modifiche non pubblicate presenti.
- Candidato preview: `b742fd1`. Delta codice vs produzione: 10 file (8 Admin/WorkflowGuide, CategoryNavigation, productDescription.css); nessun file di carrello, checkout, auth, `src/lib/shopify.ts`, Edge o migrazioni.
- Rollback: `3b30b58` (versione pubblicata). Selezionabilità in Cronologia versioni non verificabile dall'agente: da confermare dal titolare. `eea309d` NON è punto di rollback.
- Workflow Marco: **UAT_AUTH_PENDING** — nessuna sessione autenticata disponibile; nessun salvataggio, trasferimento o riepilogo Shopify reale eseguito.
- Mega-menu: 6/1/4/1/2/1 card e link Rose specifici, dal collaudo `b742fd1` (non ripetuto).
- Yucca gloriosa: Storefront API (sola lettura) → `gid://shopify/Product/16064564724052`, handle `og-draft-3b789753-cc7f-4ac9-8080-ad3f2b4567e8`, GID coincidente con PARITA-DALIA. PDP preview a 390 px: titolo visibile, nessun overflow, nessun errore. Distinta da Gloriosa superba/rothschildiana.
- Limite: connessione Admin Shopify scaduta; nessuna scrittura Shopify.
- Nessun Publish, deploy Edge, migrazione, AI. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

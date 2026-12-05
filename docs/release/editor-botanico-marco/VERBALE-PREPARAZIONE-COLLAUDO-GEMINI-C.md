# Verbale · Preparazione collaudo Gemini C su bozza Yucca (3 dicembre 2026)

**PREPARATO · NON ATTIVATO · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Nessuna chiamata Gemini, deploy, Publish, migrazione, scrittura DB o Shopify.

| Controllo | Esito |
|---|---|
| Bozza | `42ff1821-a568-4582-9a27-09ed79f1400a` «Yucca filamentosa», `created_by` = UUID titolare `7c7cf913…` (pinnato in 0025), `product_id` NULL, stato `incomplete`, revisione 1, 1 versione. Privata: SÌ |
| Dataset | Archivio banco da GitHub `63e5010`, SHA `65f8a8ca…0437`; 28 fatti, 5 fonti; hash fatti `b0d54493…8f88` = guardia server |
| Appunti | `collaudo-gemini-c-bozza/APPUNTI-YUCCA-28-FATTI.txt`, SHA `4573a41b…e03c`; 28 righe, `factsFromText` restituisce esattamente i 28 fatti. Non inseriti nella bozza |
| Prompt C | Edge pubblicata legge `MARCO_EDITOR_PROMPT === 'C'`; `MARCO_C_UAT` non impostato, quindi il percorso ordinario non passa dal ramo UAT locale. Attivazione da fare con secret `MARCO_EDITOR_PROMPT=C`, non applicata |
| Quota | SQL `APRI-QUOTA-NOMINATIVA.sql` / `CHIUDI-QUOTA-NOMINATIVA.sql` preparati, non eseguiti. Budget attuale: botanica 0/0, generici 0/0, nessun trial |
| Costo | Storico 0,010831 crediti (2.377 in / 1.409 out). Stima nuovo invio 0,011–0,025 crediti (tetto con 2.000 token output). Nessun massimale vincolante per richiesta |

## Impedimento
`product_generations = 1` e la bozza ha già una prenotazione `sheet` inviata il 30/11 (pool ordinario). `marco_editor_reserve` conta tutte le prenotazioni `sheet` sul target: la quota nominativa da sola verrebbe rifiutata (zero invii, nessun costo). Serve decisione: alzare temporaneamente `product_generations` a 2 (parametro globale, mitigato da quote 0/0 e trial vincolato) oppure usare una nuova bozza.

## 3 dicembre 2026 · Nuova bozza «Yucca filamentosa — Collaudo AI C»

**NON CREATA DALL'AGENTE · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il titolare ha scelto una nuova bozza invece di modificare il limite per bozza. L'agente non ha una sessione reale del titolare: gli strumenti disponibili userebbero un token generato al posto suo, cioè un'impersonazione, e una scrittura SQL diretta salterebbe il percorso Admin. Creazione affidata al titolare: `/admin/products/new` → Scrivi a mano → nome «Yucca filamentosa — Collaudo AI C» → appunti `collaudo-gemini-c-bozza/APPUNTI-YUCCA-28-FATTI.txt` (SHA `4573a41b…e03c`) → Salva bozza. Vecchia bozza, limiti, quote 0/0, prompt B e permessi invariati.

Nota: il ramo UAT locale accetta solo il nome esatto «Yucca filamentosa», ma non è attivo in produzione. La quota nominativa ordinaria non controlla il nome.

## 3 dicembre 2026 · Verifica sola lettura nuova bozza

**READY_FOR_SINGLE_GENERATION · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Bozza `bce01e5a-bb39-4da9-b378-7df25f49ad63` «Yucca filamentosa — Collaudo AI C», salvata dal titolare 18:55:47 UTC: `created_by` `7c7cf913…` (titolare), `product_id` NULL, stato `incomplete`, revisione 1, 1 versione. Appunti identici al file del commit `cb9f637` (SHA `4573a41b…e03c`); 28 fatti, impronta `b0d54493…8f88`. Prenotazioni AI sulla bozza: 0. Budget: botanica 0/0, generici 0/0, nessun trial, `product_generations` 1, output 2.000. Secret `MARCO_EDITOR_PROMPT` e `MARCO_C_UAT` assenti: prompt B attivo. Nessuna scrittura.

## 3 dicembre 2026 · Attivazione server prompt C

**PROMPT_C_ACTIVE (configurazione) · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Impostato secret `MARCO_EDITOR_PROMPT=C` (unica scrittura). La Edge pubblicata legge il valore a ogni richiesta (`marco-workspace.ts`, `=== 'C'`), senza deploy. Verifica: bozza `bce01e5a…` invariata (revisione 1, `updated_at` 18:55:47 UTC), 0 prenotazioni sulla bozza, budget botanico 0/0, generici 0/0, nessun trial; AI Gateway 0 richieste dalle 18:00 UTC. Prompt effettivo non osservabile dal runtime senza una richiesta; rollback: eliminare il secret per tornare a B.

## 3 dicembre 2026 · Apertura quota nominativa

**QUOTA_READY_NO_SEND · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Precontrollo: bozza `bce01e5a…` del titolare, `product_id` NULL, revisione 1, 0 prenotazioni; `MARCO_EDITOR_PROMPT=C`. Aperta alle 19:00:29 UTC: botanica 1/1, trial attore `7c7cf913…`, bozza `bce01e5a…`, scadenza **2026-12-03 20:00:29 UTC**. Generici 0/0, `product_generations` 1, output 2.000. Chiusura automatica: `marco_editor_reserve` (0028) riporta la botanica a 0/0 e la scadenza a `-infinity` nella stessa transazione della prima prenotazione valida, prima dell'invio; verificata sul codice, non eseguita. Rollback: `collaudo-gemini-c-bozza/CHIUDI-QUOTA-NOMINATIVA.sql`. Zero chiamate Gemini.

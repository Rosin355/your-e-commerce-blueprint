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

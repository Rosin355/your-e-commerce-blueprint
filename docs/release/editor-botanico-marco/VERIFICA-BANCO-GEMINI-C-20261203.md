# Verifica recupero banco Gemini C · 3 dicembre 2026

**RECUPERO ORIGINALE · ZERO GEMINI · GENERAZIONE NON ABILITATA · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

## Pacchetto

- Repository: `Rosin355/your-e-commerce-blueprint`
- Ramo `codex/fase-6-collaudo-reale`, commit `edf880b94b5eb660fe31a52cd3b1554c200e5f46` (testa del ramo al momento della verifica)
- Percorso: `docs/release/editor-botanico-marco/BANCO-GEMINI-C-20261203.tar.gz`
- Blob Git `49cf5db4a7904509c2d3f95e72a446a9da0842a3`, 77.717 byte
- SHA-256 scaricato via API GitHub: `65f8a8ca860994cfa3393da4f350feac43f03d835c398bd34c7ac081af1d0437` = valore del rapporto Fase 6
- Copia privata identica (stesso SHA-256) in `/mnt/documents/.lovable/marco-c-preparation/banco-source.tar.gz`
- Nessuna ricostruzione necessaria; questo ramo dedicato contiene lo stesso archivio, invariato.

## Controlli eseguiti (sandbox, ripristino in `/tmp/marco-c-bench`)

| Controllo | Esito |
|---|---|
| Sorgenti congelati | 21/21 SHA-256 come `source-manifest.json` e 21/21 blob Git identici al candidato `e2677ebedebda835e536e8c61eb9febd548e546e` |
| Hash fatti | `b0d5449342e1e6809ae4237df7f4a1b99d05b1c4a8b1d063c64c1b67461f8f88`, 28 fatti (guardia in `core.ts` e test) |
| Hash richiesta C | `c6314b36572aeb3fedd029a5d0990980aa22dd791b1de884235d224034fa6457`; `request.json` rigenerato byte-identico a quello archiviato |
| Modello | `google/gemini-3-flash-preview`, temperatura 0,2, `max_tokens` 2000 (invariato) |
| Isolamento | nessun client database/Auth/Shopify, nessun import esterno nei sorgenti; egress limitato a un solo POST `ai.gateway.lovable.dev/v1/chat/completions` |
| Blocco duplicati | lock atomico `wx` in `/mnt/documents/.lovable/marco-c-bench/<run>.lock`, mai cancellato; transport rifiuta il secondo invio (`DUPLICATE_SEND`) |
| Retry | `maxRetries: 0`, `retryWaitBudgetMs: 0`; errore → `GENERATION_FAILED_OR_UNKNOWN_DO_NOT_RETRY` |
| Autorizzazione | `authorization.json` assente: `--run-once` respinge prima dell'invio |
| Prove | `bun install --frozen-lockfile`, `bun bench.ts` (ai_calls 0), 6 test / 27 asserzioni PASS, typecheck PASS |
| Credenziali | nessuna credenziale, sessione o dato operativo nell'archivio |

## Storico invii

- Cartella lock/ricevute `/mnt/documents/.lovable/marco-c-bench/`: **inesistente** → nessun lock, ricevuta o risultato del run `marco-c-yucca-e2677eb-20261203-01`.
- Registro AI Gateway del progetto dal 2 dicembre 2026: **0 richieste**.
- Limite: il registro copre le chiamate attribuite al progetto; l'attribuzione di una chiamata SDK dal sandbox non è attestata. Le evidenze disponibili non mostrano invii precedenti, ma non costituiscono prova assoluta.

## Blocchi residui

- Massimale di spesa per singola richiesta non disponibile (stima 0,024931 crediti, non tetto).
- Generazione non autorizzata: serve autorizzazione esplicita del titolare prima di creare `authorization.json`.
- Il lock vive nello spazio privato file, separato da `/tmp`; il banco ripristinato in `/tmp` va riestratto se il sandbox si riavvia.
- UAT AI reale FAIL/PENDING. Nessun deploy, Publish, modifica Admin, database o Shopify.

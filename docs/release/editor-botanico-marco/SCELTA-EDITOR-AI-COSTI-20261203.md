# Editor AI: alternative OpenAI e Claude

3 dicembre 2026 · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## Domanda e conclusione

Il titolare chiede se sostituire Gemini con un modello OpenAI o Claude possa migliorare lunghezza e qualità delle schede, e quanto lavoro richieda. La priorità è editoriale, non economica.

Entrambe sono alternative tecnicamente possibili senza ricostruire l'Editor. Un modello diverso può migliorare stile, organizzazione, completezza e aderenza al formato; non è stato eseguito un confronto che dimostri la superiorità di uno dei due sulle schede botaniche italiane. La lunghezza va richiesta e supportata dal budget della risposta; un modello più capace può comunque essere conciso.

Per il cambiamento più contenuto al progetto, la prima opzione consigliata è OpenAI GPT-6.2 Sol tramite il gateway esistente, se il modello e il contratto richiesti sono abilitati sul progetto. L'opzione Claude è Sonnet 5.5 tramite API diretta Anthropic. Queste sono proposte, non selezioni già attivate.

## Cosa viene riutilizzato

Interfaccia, venti sezioni botaniche, quattro campi SEO del candidato, revisione e accettazione per campo, bozze, storico e controlli di accesso. L'adattatore deve restituire lo stesso contratto interno `suggested_value` / `proposal`. Il candidato SEO resta allo stato di rilascio documentato: questa nota non attesta un nuovo deploy.

La chiamata è concentrata in `product-admin-ai/provider.ts`. Il workspace registra modello e contatori token senza un elenco chiuso dei modelli nella RPC 0028. Il vincolo al modello Gemini presente nel workspace appartiene alla modalità locale `MARCO_C_UAT`, non al percorso ordinario quando tale ticket è assente.

La funzione provider è condivisa con altri suggerimenti Admin: l'implementazione dovrebbe limitare la nuova scelta al percorso botanico desiderato, evitando un cambiamento involontario di tutte le operazioni.

## Due percorsi

### OpenAI

Il codice attuale invia già una richiesta nello stile Chat Completions, con strumenti e argomenti JSON. GPT-6.2 Sol supporta Chat Completions, Responses, function calling e structured outputs. Il riuso del gateway è la strada più contenuta; l'API diretta richiede anche endpoint e credenziale OpenAI.

Vanno adattati soltanto i parametri accettati dal modello, la gestione del ragionamento e dell'output, i dati di consumo e gli errori. Non va assunto che i parametri Gemini siano tutti accettati. Non occorre incorporare il sito ChatGPT o la conversazione corrente nell'applicazione.

### Claude

Claude Sonnet 5.5 è documentato anche per la creazione di contenuti. La Messages API ha formato di richiesta, blocchi di risposta e contatori differenti. Per questo progetto si può usare l'output JSON nativo e riconvertirlo nel contratto dell'Editor.

Sonnet 5.5 rifiuta temperature e scelta forzata dello strumento, entrambe presenti nella richiesta corrente. Non basta sostituire endpoint e chiave. `output_config.format` offre la risposta strutturata; restano necessari il parser applicativo e la gestione di troncamenti/rifiuti.

Lovable documenta l'integrazione Claude nei progetti più recenti basati su TanStack Start; Online Garden è React/Vite. Per questo l'API Anthropic diretta è il percorso previsto nella stima, senza migrare il frontend.

## Limiti applicativi rilevati

- Timeout provider predefinito: 12.000 ms. Deve essere dimensionato consapevolmente per il modello e per una scheda più ricca.
- Nel provider il massimo viene ridotto a 2.000 token.
- La migrazione 0026 definisce anche il controllo SQL `output_tokens between 256 and 2000`. La sola modifica di una variabile non permette un limite maggiore.
- Ampliare l'output richiede quindi un cambiamento circoscritto al limite nel codice e al vincolo SQL, oltre alla relativa configurazione. Il formato delle bozze non deve cambiare.
- I limiti possono includere il ragionamento oltre al testo: devono essere adeguati al modello scelto.
- Quote e vincoli del collaudo sulla specifica bozza sono separati dal provider. Questo documento non li modifica né autorizza il riuso della generazione consumata.

Il precedente test C ha completato normalmente 1.409 token di output e conservato tutte le 158 parole della descrizione. Non dimostra che la brevità sia stata causata dal tetto o dal validatore.

## Stima di lavoro

Stima tecnica orientativa per uno sviluppatore che conosce il progetto, basata sui sorgenti al commit `46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea`. Comprende adattamento, istruzioni editoriali, limiti/timeout, verifiche mirate e preparazione del rilascio; non è una promessa di tempo calendario.

| Percorso | Lavoro attivo stimato |
| --- | --- |
| OpenAI tramite gateway esistente compatibile | 3–6 ore |
| API diretta OpenAI | 4–8 ore |
| API diretta Claude Sonnet 5.5 | 6–12 ore |

Accessi e credenziali disponibili, assenza di conflitti nuovi e contratto del gateway compatibile sono assunzioni della stima. Attese esterne, ampliamento dei requisiti, nuovi automatismi Shopify e un'eventuale riprogettazione del flusso ordinario di Marco non sono compresi. Le ore non costituiscono un preventivo economico.

Nessun nuovo banco di confronto è proposto. Le verifiche di integrazione devono restare limitate a risposta strutturata, gestione errori e conservazione delle bozze. Un giudizio di qualità sulla nuova generazione potrà essere espresso soltanto dopo averne letto il risultato.

## Attività svolte

Lettura di provider, workspace, schema condiviso e migrazioni 0026/0028; consultazione della documentazione ufficiale OpenAI, Anthropic e Lovable; aggiornamento documentale. Nessuna generazione reale, modifica applicativa, migrazione, configurazione, apertura quote, deploy o Publish.

## Fonti

- [Provider del progetto](https://github.com/Rosin355/your-e-commerce-blueprint/blob/46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea/supabase/functions/product-admin-ai/provider.ts)
- [Workspace del progetto](https://github.com/Rosin355/your-e-commerce-blueprint/blob/46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea/supabase/functions/product-admin-ai/marco-workspace.ts)
- [Vincoli del budget nella migrazione 0026](https://github.com/Rosin355/your-e-commerce-blueprint/blob/46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea/drizzle/migrations/0026_marco_editor_workspace_budget.sql)
- [OpenAI GPT-6.2 Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol)
- [OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [Claude Sonnet 5.5](https://platform.claude.com/docs/en/models/sonnet-5-5/overview)
- [Migrazione Claude Sonnet 5.5](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide)
- [Claude structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- [Modelli e compatibilità Lovable](https://docs.lovable.dev/features/ai-chat)

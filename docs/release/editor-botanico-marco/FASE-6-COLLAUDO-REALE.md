# Fase 6 · Una generazione reale di Yucca filamentosa

3 dicembre 2026 · **NO-GO** · **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

Il controllo riguarda la postazione disponibile e il candidato `e2677ebedebda835e536e8c61eb9febd548e546e`. Oggi manca un Admin UAT identificato in cui premere il pulsante. Nessuna generazione, simulazione del modello o spesa. Il risultato editoriale della prova Lovable resta aperto.

## Riscontri prima della prova

| Stato | Oggetto | Riscontro |
|---|---|---|
| BLOCCATO | Stack locale UAT | Supabase CLI 2.106.0 è installata. `supabase status` termina con codice 1 perché non raggiunge il daemon Docker. Nessun socket Docker nei percorsi standard verificati. La porta 127.0.0.1:54321 risponde a un processo CleanMyMac. Le porte locali 54322, 54323, 4174 e 5173 rifiutano la connessione. Non è stato individuato un URL Admin UAT utilizzabile. |
| NON VERIFICATO | Isolamento, runtime Edge, Auth e database | Nessuna istanza ispezionabile. Deno locale è disponibile. Restano da attestare Edge in esecuzione sul candidato, Auth locale, bozza privata, DB con soli dati di prova, RPC di prenotazione e ledger persistente. Il config Supabase del repository ha un identificativo diverso da `marco-c-uat`. Evitare avvii generici dal checkout. |
| NON VERIFICATO | Autorizzazione operatore | La shell non espone `MARCO_C_UAT`, `SUPABASE_URL` o `LOVABLE_API_KEY`. L’ambiente del processo Edge non è ispezionabile. Nessuna sessione o chiave è stata estratta. Senza ticket il comportamento applicativo è B. |
| PRONTO | Rete della postazione | Handshake TLS 1.3 con certificato verificato per `ai.gateway.lovable.dev:443`, senza HTTP. La raggiungibilità dal futuro container e l’abilitazione del modello per la sua credenziale restano da verificare. |
| NON VERIFICATO | Credenziale, quota e spesa | Nessuna attestazione verificabile per la credenziale UAT, il saldo, la quota residua o il costo massimo di questa chiamata. Lo schema inizializza a zero le chiamate giornaliere e mensili. Il valore effettivo è da leggere nel DB UAT. Nessun importo autorizzato per questa prova risulta dalla verifica. |
| PRONTO | Input e contratto del candidato | Contati offline 28 fatti, cinque riferimenti e venti titoli. L’impronta dell’oggetto canonico con i soli testi ordinati è `b0d5449342e1e6809ae4237df7f4a1b99d05b1c4a8b1d063c64c1b67461f8f88`, uguale alla guardia server. Il percorso C richiede `google/gemini-3-flash-preview`. Il provider usa il minore tra il plafond della prenotazione e 2.000 token di output. |
| PRONTO | Protezioni implementate | UUID di richiesta fissato dal server, prenotazione atomica prima del provider, rifiuto della chiave già usata e nessun retry applicativo. L’anteprima C viene intercettata prima della modifica del documento. Validatore, SEO, campi manuali e comportamento B conservati. L’effettiva installazione delle protezioni nel DB di prova resta da confermare. |
| NON VERIFICATO | Ricevuta reale | Il ledger prevede modello richiesto e riportato, token input/output, ragionamento e totale, se restituiti. Il provider intercetta `finish_reason=length` e segnala il troncamento. **Il motivo di arresto letterale non è persistito nel ledger né mostrato nell’Admin**. Per documentarlo su una risposta riuscita occorre una ricevuta autorizzata del gateway che lo esponga. |

**Condizione economica per sbloccare l’invio.** Il titolare indica per iscritto l’importo massimo approvato per una singola richiesta C. Il responsabile billing attesta privatamente che la credenziale dedicata può usare quel modello e che il massimo addebitabile rientra nell’importo, inclusi input, output, eventuale ragionamento, commissioni ed errori o timeout applicabili. Un plafond monetario vincolante o condizioni di fatturazione verificabili devono permettere di dimostrarlo. Saldo visualizzato, avviso di budget, limite tecnico dei token e proposta economica della vecchia coppia B/C sono insufficienti. Se questa verifica manca, mantenere NO-GO.

## Checklist personale · eseguire soltanto dopo lo sblocco

1. **Apri l’Admin UAT** all’URL locale comunicato dal gestore dopo la verifica dello stack. Oggi nessun URL è approvato. Chiedi che il gestore renda raggiungibile lo stack locale dedicato previsto dalla Fase 5, con una porta host libera per Kong se 54321 resta occupata. Il nome interno richiesto dalla guardia rimane invariato. Nessun nuovo progetto cloud è richiesto.
2. **Riconosci l’ambiente.** Il gestore verifica il processo che serve l’URL, il frontend con backend locale, l’Edge sul commit indicato, `SUPABASE_URL=http://supabase_kong_marco-c-uat:8000`, Auth e DB di prova separati, assenza di dati clienti e accesso al ledger. Entra con il solo operatore UAT già autorizzato. Il nome della pagina e un indirizzo localhost da soli non attestano l’isolamento.
3. **Seleziona la bozza privata salvata** indicata dal gestore mediante UUID e revisione. Deve appartenere all’operatore, avere nome esatto *Yucca filamentosa* ed essere priva di prodotto collegato. Confronta gli appunti con i 28 testi ordinati, inclusi i 12 contestuali che Marco deve confermare. Registra privatamente revisione, testi e SEO iniziali. [Dataset originale](../../../scripts/offline/editor-qualita/yucca.ts) · [Scheda di revisione delle fonti](REVISIONE-BOTANICA-YUCCA-FASE-3B.md)
4. **Fatti confermare l’autorizzazione prima del clic.** Il gestore confronta nel processo Edge il ticket con operatore, sessione verificata, UUID bozza, revisione, scadenza in millisecondi e chiave fissa mai prenotata. Verifica modello, impronta delle fonti, cap effettivo 2.000, quota residua per chiamata e token, e prova economica riferita alla credenziale. Nessun interruttore C è visibile nell’Admin. Nessun invio di prova. Se un controllo resta incerto, fermati.
5. **Premi una volta “Genera scheda con AI”.** In caso di timeout, errore, troncamento, risultato ordinario B o dubbio sull’invio, fermati. Non ripetere il clic né chiedere un nuovo ticket.
6. **Leggi “Collaudo editoriale C”.** Scorri le venti sezioni in sola lettura. Controlla completezza, eventuali vuoti giustificati e articolazione della descrizione lunga rispetto al riferimento B esistente.
7. **Verifica fonti, scarti e token.** Apri “Fonti citate” e, dove compare, “Testo prima della validazione”. Marco controlla ciascuna affermazione, qualificatori, unità e ripetizioni. Il gestore consulta in sola lettura la sola riga del ledger identificata dalla chiave del ticket e annota modello, esito e token ricevuti. Valori nulli restano sconosciuti. Per il motivo di arresto usa la ricevuta gateway se disponibile. Non dedurre il motivo da un esito OK o dal numero di token. La sufficienza dei 2.000 richiede una scheda completa e una misura reale.
8. **Premi “Chiudi il collaudo”.** Lascia la bozza senza salvare, revisionare, sincronizzare o pubblicare.
9. **Riapri la stessa revisione** e confronta testi, SEO e stato con la baseline. Il gestore controlla una sola prenotazione per la chiave e conserva la ricevuta. Registra separatamente esito tecnico e giudizio editoriale di Marco. In caso di differenze o metriche mancanti annota il limite.
10. **Disattiva C.** Il gestore chiude la finestra, rimuove il ticket dal solo processo UAT e riavvia l’istanza locale se necessario. Verifica fuori banda che la variabile sia assente. B torna il default. Conserva ledger e ricevuta senza una seconda generazione.

Il prossimo passo è rendere disponibile lo stack locale UAT dedicato con daemon raggiungibile. Anche dopo il ripristino, l’invio resta subordinato alle verifiche di isolamento, identità, quota e costo sopra indicate. [Percorso applicativo e rollback di Fase 5](FASE-5-ADMIN-PROMPT-C.md)

## Tentativo di sblocco sul Mac Apple silicon

La ricerca nelle applicazioni di sistema e utente, in Spotlight, nei percorsi Homebrew e nei socket dei runtime non ha individuato un motore container avviabile. La CLI Supabase restituisce errore sul daemon Docker. Come richiesto, il lavoro operativo si è fermato qui. Nessuna configurazione UAT creata, nessun container o frontend avviato, nessun URL Admin verificato.

Un bind temporaneo su loopback è riuscito sulle porte candidate 55321 (API/Kong), 55322 (PostgreSQL), 55323 (Studio) e 55173 (frontend). Le porte sono state subito rilasciate e andranno ricontrollate all’avvio. Nessuna porta assegnata e nessun intervento su CleanMyMac.

**Intervento manuale** — Installare Docker Desktop per Mac con Apple silicon se utilizzabile con licenza gratuita o già coperta. Aprire il DMG, trascinare Docker in Applicazioni e aprirlo. Per gli avvii successivi usare `open -a Docker`. Da un nuovo Terminale, `docker info --format '{{.ServerVersion}}'` deve restituire la versione del server. Per arrestare Docker Desktop usare **Quit Docker Desktop** dal suo menu. [Istruzioni ufficiali Docker](https://docs.docker.com/desktop/setup/install/mac-install/)

I comandi di avvio e arresto dello stack dedicato restano da verificare dopo la disponibilità del daemon e della directory UAT isolata. Lanciare Supabase dal checkout corrente userebbe la configurazione di un altro progetto. **Isolamento runtime non verificato · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**


## Verifica diretta da Lovable · 3 dicembre 2026

**NO-GO nel percorso applicativo disponibile. Zero generazioni; nessuna modifica di produzione. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

- Checkout Lovable effettivo: `codex/ai-product-editor-v3-20261127`, `cf134f830fb8f09b445ae8fc7ce6a0a5529f8ee2`, pulito. Non è il candidato C. Nessun cambio ramo o merge. Il candidato `e2677ebedebda835e536e8c61eb9febd548e546e` e il runbook `c6776710d71678ed04effa145ccc0646358561ae` sono stati letti da GitHub senza integrarli.
- Lo strumento Cloud è collegato alla stessa istanza configurata nel client. La Preview corrente non è un ambiente di prova separato: Auth, database, Storage e `product-admin-ai` sono operativi condivisi. Il percorso applicativo genera una prenotazione e aggiorna il ledger, anche senza salvare il prodotto. Non è stato invocato. Shopify è una connessione reale, non una sandbox; non è stato contattato.
- Il candidato consente C soltanto con ticket server valido e URL interno dello stack locale `marco-c-uat`. In sua assenza usa B; un ticket su Cloud viene respinto. Nessuna variabile cambiata, identità simulata o protezione aggirata.
- La documentazione ufficiale distingue Draft con backend proprio e Draft condivise, ma secrets e servizi collegati mantengono valori live. Non è stata creata alcuna Draft o altra istanza. Una Preview frontend non certifica isolamento. [Documentazione Drafts](https://docs.lovable.dev/features/drafts#which-backend-a-draft-uses)

### Modello e costo, senza inferenza

Il catalogo autenticato del workspace risponde `workspace_models: included` e include `google/gemini-3-flash-preview`, non deprecato, superficie `chat-completions`. Disponibilità di catalogo verificata; inferenza e qualità non provate. Credenziale gateway disponibile nel sandbox, mai esposta o copiata. È la credenziale del progetto/workspace, non una credenziale economica separata di UAT.

Tariffe correnti del catalogo in crediti: testo input `0,000001` per token, output `0,000006` per token, input cached `0,0000001` per token. Per testo senza cache: **costo = input_tokens × 0,000001 + output_tokens × 0,000006**. Il cap applicativo C è il minimo tra prenotazione e 2.000 token: a tariffa ordinaria 2.000 token output corrispondono a **0,012 crediti di sola uscita**, non al tetto dell'intera richiesta. Input, contabilizzazione del ragionamento e risultato reale vanno verificati; nessun costo complessivo vincolante attestato. La lettura dei limiti AI restituisce nessun limite configurato: non equivale a saldo o quota disponibili. Nessuna quota modificata.

Il provider rileva input/output/ragionamento/totale solo se presenti nella ricevuta; rileva il troncamento, non conserva `finish_reason` nel ledger o nella UI. Nessun numero di token reale è disponibile senza una generazione. Il cap 2.000 può essere insufficiente per venti sezioni e una lunga da 350–500 parole; non è stato aumentato. Il timeout applicativo non annulla necessariamente l'addebito; nessun retry autorizzato.

### Unica strada alternativa proposta, non implementata né autorizzata all'invio

Un banco effimero **nel sandbox Lovable**, senza backend applicativo e senza nuovo cloud, potrebbe richiamare la composizione C esportata dal candidato, contratto `suggested_value`, parser e validatore originali, su 28 fatti e cinque riferimenti congelati. Nessun import di client DB/Auth/Shopify, nessun workspace RPC, nessuna modifica della guardia o della produzione. Userebbe il gateway reale e i crediti dello stesso workspace: isolamento dei dati applicativi, **non della spesa AI**. Un solo invio autorizzato, chiave fissa e blocco persistente locale prima dell'invio, nessun retry, conservazione della ricevuta nel sandbox e risultato in sola lettura. Preparazione e verifica del banco restano da autorizzare; non si dichiara una schermata disponibile.

Questo percorso proverebbe prompt/provider/parser/validatore e venti sezioni, **non** Auth, prenotazione DB e flusso completo dell'Admin C. Nessuna URL locale fittizia o equivalenza con UAT end-to-end. La schermata dovrebbe mostrare testi, fonti, scarti, vuoti e token ricevuti, senza azioni di salvataggio/sync.

**Prossimo singolo passaggio:** autorizzare separatamente la preparazione di questo banco effimero senza invio AI. Prima della successiva autorizzazione alla singola generazione occorreranno payload congelato, prova del limite economico totale e verifica anti-duplicato. In assenza, mantenere NO-GO.

Documentazione aggiornata esclusivamente sul ramo `codex/fase-6-collaudo-reale`, tramite la connessione GitHub esistente, senza collegarla al runtime del progetto. Nessun Publish, deploy, migrazione, cambio permessi, scrittura applicativa o operazione Shopify.

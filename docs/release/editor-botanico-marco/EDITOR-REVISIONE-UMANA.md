# Editor botanico · Proposta, decisione per campo e salvataggio

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Candidato applicativo basato sull’Editor della Fase 5. La documentazione successiva di Fase 6 è conservata. Nessun aggiornamento ai prodotti pubblicati.

## Per Marco e per il design

Con **Genera scheda completa con AI** l’operatore riceve venti sezioni. La proposta e il testo attuale della bozza sono mostrati separatamente. Ogni proposta espone testo integrale, indici delle fonti, testi citati e motivi di verifica associati alla singola affermazione. Un dubbio botanico lascia visibili anche le risposte delle FAQ.

| Stato della proposta originale | Significato per il revisore |
|---|---|
| SUPPORTED | Il controllo trova riscontro diretto nelle fonti citate e nessun avviso sulle frasi. Anche questo campo richiede accettazione. |
| REVIEW_REQUIRED | Una fonte manca, un’affermazione è riformulata o la verifica scientifica segnala un problema. Confrontare organo, misura, condizioni, rusticità, sicurezza e trattamenti con le fonti. Una citazione risolvibile da sola è insufficiente. |
| MISSING | Il campo previsto dallo schema contiene testo vuoto. Può essere compilato a mano o rigenerato. |

**Accetta campo** trasferisce quel solo testo nella bozza in lavorazione. L’operatore può correggerlo prima di accettare, rifiutarlo o rigenerare il singolo campo. Le note accanto alla proposta riguardano il testo originario, anche durante la modifica. Le proposte pendenti sono temporanee. Cambiare pianta o appunti le invalida. Ricaricare la pagina le scarta. Una rigenerazione usa la normale quota AI.

**Salva bozza** conserva i campi accettati e le modifiche manuali. Per un campo accettato restano disponibili originale AI, testo deciso dall’operatore, avviso e fonti. Il salvataggio versionato registra l’attore e la revisione con il meccanismo esistente. Rifiuti e modifiche transitorie non producono una nuova versione. I valori manuali della SEO restano nella bozza. Revisione e futura sincronizzazione conservano le proprie azioni distinte.

## Contratto e protezioni

Il provider continua a richiedere lo strumento e la struttura `suggested_value` con venti chiavi, oppure la sola chiave richiesta in una rigenerazione. Ogni oggetto deve avere `text` e un array di indici interi `atoms`. Chiavi mancanti o estranee, markup, dati commerciali intercettati o payload malformati fanno fallire la proposta prima che raggiunga il documento. Un testo vuoto è valido; una chiave obbligatoria omessa è un errore strutturale. Gli indici non risolvibili generano un avviso. Il client riceve la proposta nell’involucro `proposal`; il percorso UAT nominativo preesistente continua a restituire `trialPreview` in sola lettura.

La proposta passa solo dai campi botanici consentiti. SKU, prezzo, inventario, varianti e SEO sono esterni allo schema. Nessun nuovo provider, grant, comando Shopify o migrazione. Il salvataggio continua a verificare revisione e proprietà. Il provider usa la prenotazione preventiva, il controllo dei duplicati e il limite di output esistenti.

## Qualità e limite dell’output

La regola delle 2–3 frasi si riferisce alla descrizione breve. Lo schema non assegna un budget uguale ai venti campi. C aggiunge alla fine del messaggio di sistema l’obiettivo di 350–500 parole nella lunga quando i fatti lo permettono. Nelle rigenerazioni delle altre sezioni viene omessa l’istruzione dedicata alla lunga. Il filtro conserva il testo originale, inclusi paragrafi, domande e risposte. Il riscontro diretto è deliberatamente prudente: una parafrasi valida può richiedere revisione.

La prova già registrata ha usato 1.409 token di output su 2.000, è terminata con `tool_calls` e ha prodotto 158 parole nella lunga. Il vecchio validatore aveva conservato 16 sezioni su 20. Questi dati non dimostrano che il tetto abbia causato la brevità. Per il candidato mantenere 2.000. Un eventuale aumento richiederebbe evidenza di troncamento, adeguamento concordato di provider e budget e autorizzazione economica. La qualità della futura generazione e la lunghezza effettiva restano aperte. [Verbale della generazione esistente](https://github.com/Rosin355/your-e-commerce-blueprint/blob/a5bd5f6/docs/release/editor-botanico-marco/ESITO-GENERAZIONE-GEMINI-C-20261203.md)

## Rilascio autorizzato e ritorno alla release precedente

1. Il titolare approva la revisione candidata e la finestra. Conservare gli identificativi della Edge e del frontend attivi. Attendere la chiusura delle bozze in lavorazione.
2. Distribuire insieme il frontend e la sola Edge `product-admin-ai` con i suoi moduli. Le due versioni dipendono dal nuovo involucro della risposta. Le bozze salvate mantengono il formato esistente.
3. Il server usa B per default. Solo al rilascio autorizzato impostare la configurazione server `MARCO_EDITOR_PROMPT=C` per il percorso ordinario. La configurazione nominativa `MARCO_C_UAT` resta riservata al banco isolato. Nessun parametro client seleziona il prompt.
4. Per ritornare al prompt B rimuovere la selezione C nel server e ricaricare il processo. Per ritornare anche al precedente flusso editoriale ripristinare insieme Edge e frontend della release attiva annotata al punto 1. Nessuna operazione di rollback sul database.

Verifiche tecniche sul candidato: typecheck frontend, build Vite, controllo tipi dell’entrypoint Edge, nove test di contratto e workspace a rete negata e tre prove Chromium con API locali intercettate. Le prove coprono integrità FAQ, stati editoriali, campi protetti, grant, conflitti, quota, proposta separata, accettazione, rifiuto, rigenerazione, SEO manuale e riapertura. Nessuna nuova chiamata AI.

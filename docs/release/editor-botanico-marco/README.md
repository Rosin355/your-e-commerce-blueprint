# Editor botanico di Marco

[Guida operativa di Marco, matrice Shopify e collaudo del candidato di consegna](CONSEGNA-MARCO-SHOPIFY.md)

Per il candidato successivo al collaudo Gemini C consultare la [guida alle quattro proposte SEO e alla revisione umana](SEO-REVISIONE-UMANA.md). Le sezioni seguenti documentano il candidato storico.

**Candidato della PR #83 per collaudo controllato. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** La base applicativa pubblicata è `5cc0374`, riconosciuta dal bundle `index-7EG2CTYO.js`. La testa di partenza `14944f2` aggiunge soltanto la ricevuta del Publish. Il prompt ufficiale proviene da `4d5f48a` su main. Il titolare ha riportato due UAT Yucca fallite, rispettivamente 2/15 fatti con 155 parole finali su 312 grezze e 4/15 con 198 parole finali. Per il secondo caso il numero di parole grezze è sconosciuto. [Verbale del motore pubblicato](../editor-v3-marco-2026-11-30/README.md) · [PR #79](https://github.com/Rosin355/your-e-commerce-blueprint/pull/79) · [PR #83](https://github.com/Rosin355/your-e-commerce-blueprint/pull/83)

## Esperienza di Marco

Da Prodotti si cerca l’identità esistente oppure si apre Nuovo prodotto. L’editor apre la bozza dello stesso ID e recupera il testo interno disponibile. Per una nuova scheda crea un identificativo editoriale, conservato nell’URL di lavoro. Il primo salvataggio esplicito la inserisce in Bozze salvate anche senza prezzo, SKU o variante. L’eventuale creazione di un prodotto commerciale segue il flusso catalogo separato.

Marco inserisce nome e appunti, sceglie **Genera scheda con AI**, legge le venti sezioni e può correggere ogni testo. La riscrittura riguarda soltanto la sezione scelta. I dati dubbi o mancanti hanno un avviso. Un errore di rete, di formato o di quota lascia aperta la bozza. **Salva bozza** registra una revisione interna e la rilegge. **Segna come revisionata** richiede una conferma esplicita. Un’ulteriore conferma può marcare la medesima revisione come pronta per una futura sincronizzazione. Modifiche successive riaprono la revisione. Il cliente del negozio continua a vedere la scheda già pubblicata. [Guida di Marco](../../editor-step1/GUIDA-MARCO.md) · [Desktop](anteprima-desktop.png) · [Telefono](anteprima-mobile.png)

## Contratto editoriale

Versione `online-garden-marco@1`. Il system prompt incorpora integralmente il testo originale, più le regole sulla provenienza, sulla risposta e sui campi estranei. Il test confronta il testo effettivamente inviato con la trascrizione in Git. Valgono i venti titoli nell’ordine originale, la breve in 2–3 frasi, il tono vivaistico e SEO informativo, e tre FAQ con risposte di 2–4 frasi quando le fonti lo consentono. [Prompt ufficiale](../../editor-step1/PROMPT-MARCO-ORIGINALE-2026-11-30.md)

Il tool restituisce un oggetto JSON `suggested_value`. Le chiavi sono i titoli della matrice. Per ogni titolo il valore ha la forma `{"text":"Testo della proposta","atoms":[0]}`. Una sezione senza dati ha testo vuoto e lista vuota. La revisione richiede soltanto la chiave indicata nel comando. Ordine e titoli visualizzati dipendono dal contratto locale. Una proprietà estranea o una risposta troncata producono un errore recuperabile. Le sezioni mancanti di un oggetto riconoscibile vengono segnalate. [Schema JSON costruito dal contratto](../../../supabase/functions/_shared/marco-sheet.ts)

La bozza conserva separatamente `notes`, `generated` (testo ricevuto), `texts` (testo di lavoro), `warnings`, `sourceWarnings`, `citations`, `evidence` e `promptVersion`. Il controllo semantico produce avvisi sulla prosa. Le contraddizioni della fonte vengono segnalate. Le proposizioni delicate senza sostegno e i dati commerciali rilevati restano fuori dalla proposta utilizzabile. La sezione resta editabile. I controlli di formato e lunghezza restano vincolanti. Il numero di fatti coperti non partecipa alla decisione di salvataggio. La keyword, il titolo SEO e la meta description risiedono in `seo`; i suggerimenti sono deterministici e modificabili, con limiti di 60 e 160 caratteri. La bozza accoglie fino a 12.000 caratteri di appunti. Per la generazione il server distribuisce le frasi in un massimo di 64 righe da 500 caratteri. Se una singola frase supera il limite, Marco riceve l’indicazione di dividerla. Il percorso storico mantiene il limite originale di 12 righe.

## Matrice delle venti sezioni

Ogni riga viene salvata **nel documento privato** `public.marco_editor_drafts.document.texts[titolo]` e nella corrispondente versione `marco_editor_versions.document`, anche se manca un campo dedicato in catalogo. I campi esistenti sotto sono destinazioni candidate per un passaggio successivo. Questo salvataggio non scrive in `product_current_values` e non apre la sincronizzazione. I riferimenti Shopify derivano dalle prove del registro del 28 novembre; il connettore non ha consentito una nuova lettura SQL in questa sessione. Una destinazione segnata «da verificare» richiede definizione, tipo, owner e grant effettivi prima di ogni futura proiezione. [Matrice storica verificata](../ai-editor-v3/README.md#candidato-integrato-e-uat-del-28-novembre-2026)

| Sezione nel documento Supabase | Campo Admin pertinente | Destinazione Shopify documentata o limite |
|---|---|---|
| Descrizione breve | `short_description` | `custom.short_intro` |
| Descrizione lunga e dettagliata | `description` | Campo prodotto `descriptionHtml` |
| Irrigazione | Paragrafo in `description` | Prosa in `descriptionHtml`; destinazione autonoma da verificare |
| Coltivazione | `description`; `difficolta_di_coltivazione` accetta un valore di dominio | Prosa in `descriptionHtml`; nessuna conversione in livello di difficoltà |
| Cura e manutenzione | Paragrafo in `description` | Destinazione autonoma da verificare |
| Malattie e parassiti | Paragrafo in `description` | Destinazione autonoma da verificare |
| Famiglia | Sezione editoriale | Destinazione autonoma da verificare |
| Origine e habitat | Sezione editoriale | Destinazione autonoma da verificare |
| Misure massime | Sezione editoriale | Dati dimensionali di variante esclusi |
| Temperature | Sezione editoriale | Destinazione autonoma da verificare |
| Fioritura | `periodo_di_fioritura` per mesi confermati | Prosa conservata separatamente dai mesi |
| Dettagli del fiore | `colore_fiore` copre il solo colore nel registro storico | Destinazione per l’intera sezione da verificare |
| Frutto (se presente) | Sezione editoriale | Destinazione autonoma da verificare |
| Tipologia foglia | `colore_foglia` copre il solo colore nel registro storico | Destinazione per l’intera sezione da verificare |
| Periodo di potatura | `periodo_ottimale_di_potatura` per mesi confermati | Nessuna conversione automatica dal testo ai mesi |
| Tossicità | Sezione editoriale | Destinazione autonoma da verificare |
| Curiosità | `curiosita`, manuale | `custom.curiosita`; l’ultimo audit citato registrava zero grant sul campo |
| Benefici | `key_benefits`, elenco | `custom.key_benefits`; conversione del testo in voci da revisionare |
| Attira insetti | Sezione editoriale | Destinazione autonoma da verificare |
| Domande frequenti (Q&A) | `faq`, coppie domanda/risposta | `custom.faq_prodotto`, JSON; conversione separata |

Il nome botanico usa il valore Admin disponibile all’apertura. La keyword resta nella bozza. Il catalogo ha `seo_title` e `seo_description` con destinazioni native `seo.title` e `seo.description`. Il passaggio dal foglio editoriale a campi sincronizzabili richiederà revisione del mapping e un’azione autorizzata distinta. La #78 conserva il suo candidato certificato per scrittura e rilettura dei metafield. [PR #78](https://github.com/Rosin355/your-e-commerce-blueprint/pull/78)

## Accesso, persistenza e ripristino di una scheda

Il frontend usa l’Edge `product-admin-ai` e l’autenticazione Admin esistenti. Il ruolo Editor con grant personale di modifica della descrizione abilita la lavorazione. La creazione richiede anche il grant bozze e la relativa abilitazione del progetto. La generazione richiede il grant AI, la definizione abilitata e la prenotazione SQL esistente. La dashboard amministrativa verifica il ruolo Admin lato server. Le tabelle usano RLS e ACL senza accesso diretto di anon o authenticated. L’AI non riceve campi commerciali dal database. I testi vanno inseriti come note botaniche prive di dati personali.

Per un prodotto esistente la chiave coincide con il suo UUID interno e il riferimento è univoco. Per una nuova scheda il documento appartiene al creatore. I prodotti inattivi e le varianti sono esclusi dalla generazione della scheda principale. Le versioni sono append-only per il percorso applicativo. L’originale disponibile viene congelato al primo salvataggio. Il servizio confronta la revisione attesa, inserisce lo storico nella stessa transazione e rilegge il documento. In caso di conflitto occorre riaprire la versione corrente. Per correggere una scheda, recuperare una versione precedente e salvarla come nuova revisione. Nessuna azione del workspace usa Shopify.

## Quota e dashboard

Le azioni AI del candidato prenotano in PostgreSQL, con `FOR UPDATE` sulla riga di configurazione condivisa. Prima dell’invio vengono controllati contatori UTC giornalieri e mensili, massimi di token riservati, generazioni per prodotto, riscritture per sessione autenticata e frequenza per operatore. Una chiave richiesta duplicata non può effettuare una seconda chiamata. L’identità della sessione è tratta dallo stesso bearer già verificato con Auth. La prenotazione per l’editor semplice passa anche dalla RPC esistente di autorizzazione della descrizione. I percorsi AI precedenti, quando è attivo il nuovo backend, usano lo stesso bilancio. Il solo cambio di finestra o il reload non rinnova la sessione Auth.

La riserva conta i byte UTF-8 del prompt/schema serializzati più 1.024 unità prudenziali per l’involucro e il limite di output della richiesta. Si tratta di un limite applicativo conservativo. Errori, timeout e richieste dall’esito incerto mantengono l’intera riserva fino alla chiusura del periodo. La capienza residua è quindi inferiore o uguale al plafond configurato. I limiti iniziali sono **zero chiamate/giorno e zero/mese**, 100.000 e 1.000.000 token riservabili, due generazioni per prodotto, tre riscritture per sessione e 2.000 token di output. Nessun aumento automatico. Un tetto raggiunto chiude le richieste AI e lascia attivi salvataggio e correzione manuale.

Il registro contiene orario UTC, UUID operatore, sessione e prodotto/bozza, operazione, id richiesta, modello richiesto e modello restituito se presente, inoltro, esito, input, output, ragionamento e totale riportati. I token di ragionamento sono una componente dell’output. I contenuti e le anagrafiche restano fuori dal registro di consumo. La dashboard distingue riserve, richieste inoltrate, dati riportati, capienza residua e schede revisionate. Tariffa monetaria verificata e addebito crediti Lovable per richiesta non sono disponibili; vengono mostrati come tali.

## Capacità di output e pilota proposto

Il tokenizer locale indicato dall’SDK Google per `gemini-3-flash-preview` usa il vocabolario Gemma 3 con SHA-256 `1299c11d7cf632ef3b4e11937501358ada021bbdf7c47638d13c0ee982f2e79c`. Le misure sotto riguardano solo gli argomenti JSON serializzati della risposta, su venti sezioni compilate artificialmente. La seconda e la terza ampliano la medesima fixture per misurare il limite. Il ragionamento del modello e l’involucro del gateway non sono misurati. [Tabella Google](https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py) · [Banco riproducibile](../../../scripts/marco-token-capacity.py)

| Parole sintetiche | Token JSON misurati | Margine rispetto a 2.000 |
|---:|---:|---:|
| 608 | 1.167 | 833 |
| 1.216 | 2.055 | −55 |
| 1.824 | 2.943 | −943 |

Mantenere una sola chiamata per click sul modello configurato. Il limite attuale consente il primo esempio e taglia il secondo già prima del ragionamento. Il servizio segnala `finish_reason=length` e conserva il lavoro precedente. La qualità ottenibile nel gateway reale richiede il pilota.

**Pilota proposto, ancora da autorizzare.** Dodici schede individuali: due arbusti da fiore, due sempreverdi da foglia, due erbacee, due rampicanti, due fruttiferi e due piante da vaso. Includere la Yucca come sempreverde, una fonte breve, una con informazioni discordanti e una scheda esistente revisionata. Il titolare seleziona gli ID. Marco lavora una scheda alla volta. Esempio di plafond per l’intera prova: 18 chiamate complessive, massimo sei in un giorno, 150.000 token riservabili al giorno, 450.000 nel mese, una generazione per prodotto, due riscritture per sessione, 2.000 output per chiamata. Prima di applicare valori mensili verificare eventuale consumo già iscritto nello stesso periodo. Questi limiti sono una proposta. Non è stato avviato alcun lotto.

Per ogni scheda registrare numero di sezioni utili/incomplete, errori botanici rilevanti, giudizio di Marco su chiarezza e correttezza, revisioni, esito del salvataggio, durata, token effettivi e troncamenti. Per una stima in crediti occorre un addebito attribuibile al pilota o un saldo isolato dagli altri consumi del workspace. Se manca tale prova lasciare il costo sconosciuto. Con 12 prodotti accettati, moltiplicare chiamate, token e crediti osservabili per prodotto per i 788 restanti; riportare anche la variabilità tra categorie. Scenario puramente illustrativo per 800 prodotti: una generazione e 0,25 riscritture medie per prodotto implicano 1.000 chiamate e al massimo 2.000.000 di token di output richiesti, più input. Il calcolo non esprime una tariffa né crediti effettivi.

## Rilascio e rollback selettivi

1. Il titolare autorizza un unico change indicando commit, finestra, destinatari e limiti. Il consenso ad abilitare il candidato e quello a spendere nel pilota sono due voci distinte. Lasciare le chiamate a zero in assenza della seconda. Il gestore registra baseline frontend e versione recuperabile della sola Edge AI e verifica che il ledger del progetto esistente termini a `0025`.
2. Applicare solo `0026_marco_editor_workspace_budget` col percorso Drizzle/Lovable del progetto esistente. Verificare quattro tabelle private, tre RPC, ACL e zeri iniziali. Distribuire solo `product-admin-ai` con il grafo dei suoi moduli, mantenendo modello, chiavi e timeout esistenti. Abilitare `MARCO_EDITOR_ENABLED=true`. Verificare dinieghi e salvataggio manuale con bozza tecnica. [Migrazione](../../../drizzle/migrations/0026_marco_editor_workspace_budget.sql)
3. Costruire il frontend con `VITE_MARCO_EDITOR_ENABLED=true`. Confrontare il delta con il portale pubblicato e conservare eventuali modifiche successive. Verificare in preview nome, venti sezioni, riapertura e due ruoli. Pubblicare solo il delta Admin approvato. Aprire i plafond del pilota esclusivamente con la sua autorizzazione specifica. Nessuna operazione Shopify durante il pilota.
4. Se occorre sospendere la spesa, portare subito a zero entrambe le quote di chiamata. Le bozze rimangono consultabili. Per ritirare l’interfaccia servire il frontend precedente o ricostruire con il flag disattivato. Ripristinare separatamente la sola Edge AI dalla baseline registrata se necessario. Prima del ritorno completo al vecchio percorso concordare il regime di spesa precedente: l’Edge V3 storica non incorpora la nuova contabilità. Preservare originali, revisioni, ledger e ACL. Non applicare DROP o un revert globale.

## Verifiche

Gli screenshot provengono da Chromium con sessione, testi e API sintetici. Le prove comprendono prompt originale, copertura delle venti chiavi, scrittura manuale, modifica isolata, riapertura della bozza, quote, dati mancanti, sessioni e grant. PostgreSQL 16.15 isolato ha eseguito il DDL candidato: con un solo slot e dieci connessioni concorrenti ha concesso una sola riserva. Provati anche tetti giornalieri/mensili per chiamate e token, prodotto, sessione, ACL, revisioni, idempotenza e conservazione dell’originale. Il cluster esegue anche la RPC di autorizzazione originale della migrazione 0017 su tabelle catalogo sintetiche. Un operatore privo di grant viene respinto senza prenotare; con grant Editor, la richiesta entra una volta in entrambi i registri. Il contratto e i dinieghi dell’Edge vengono esercitati in test separati.

Typecheck frontend, controllo Deno dell’entrypoint e build del candidato superati. Sul candidato la suite Node ha 750 successi, la suite Deno 149 successi e le due prove Chromium del nuovo percorso passano. La suite browser con la funzione disattivata ha 43 successi, tre errori riprodotti anche sulla base e salta le due prove dedicate alla funzione attiva. La suite Node nativa comprende cinque fallimenti riprodotti sulla base: il marker storico di versione e quattro casi PDP di caratteristiche/benefici. In Chromium legacy i due casi PDP e il vecchio assistente AI per descrizione esistente restano rossi. Queste anomalie restano aperte nel rispettivo ambito. La suite Deno completa richiede il resolver npm per il test archivio; il driver storico con `--no-npm` non lo carica. Il collaudo è stato ripetuto con il resolver attivo e senza permesso di rete delle funzioni testate.

Zero chiamate AI reali, zero operazioni Shopify, nessuna migrazione operativa, nessun deploy o Publish. La misura del consumo effettivo e l’accettazione personale di Marco restano pendenti.

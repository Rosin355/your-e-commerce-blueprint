# Fase 3 · Protocollo del confronto Gemini B/C sulla Yucca filamentosa

**2 dicembre 2026 · Preparazione offline completata · Spesa autorizzata oggi 0,00 € · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## Fase 3B · decisioni aperte al 2 dicembre 2026

**Il runner è pronto. Alla postazione manca la credenziale dedicata nell’ambiente di esecuzione e il fascicolo privato non è presente. Spesa autorizzata per generazioni reali: 0,00 €.** Il titolare può intanto decidere sui 28 fatti. Le dodici voci contestuali riportano il testo esatto, la fonte, il motivo del controllo e una possibile riformulazione. [Prospetto da approvare](REVISIONE-BOTANICA-YUCCA-FASE-3B.md)

### Quale prova economica si può ottenere

| Domanda | Riscontro operativo |
|---|---|
| Quanto costa il modello? | Il listino **Google Gemini Developer API Standard** indica, per milione di token, **0,50 USD** per testo in ingresso e **3,00 USD** per uscita, incluso il ragionamento. Lovable descrive tariffe in crediti basate sui costi del provider e mostra il costo della singola chiamata nell’attività AI. Non abbiamo ottenuto un prezzo Lovable onnicomprensivo e vincolante in euro per i due payload. [Google, Gemini 3 Flash Preview](https://aistudio.google.com/docs/pricing#gemini-3-flash-preview) · [Lovable, costi del gateway](https://docs.lovable.dev/introduction/credits-and-usage#ai-gateway-costs) |
| Quali crediti sono disponibili? | Lovable documenta per Free, Pro e Business un’assegnazione temporanea di 4 crediti AI mensili per workspace. Esaurita questa, può attingere ai crediti generali. Il saldo effettivo è consultabile in **Workspace settings → Plans & credit usage**. Il connettore disponibile ha confermato il piano del workspace, ma non ha restituito né saldo residuo né tariffa specifica del modello. [Assegnazione AI e ordine di consumo](https://docs.lovable.dev/features/ai#usage-and-pricing) · [Consultazione del saldo](https://docs.lovable.dev/introduction/credits-and-usage#view-your-credit-balance) |
| Esiste un massimale per singola credenziale? | Lovable documenta limiti di consumo anche per access token. La verifica della soglia avviene **dopo** la registrazione del consumo e può ammettere uno sforamento. Inoltre le chiavi API dello spazio di lavoro autenticano le richieste all’API gestionale mediante l’header `Lovable-API-Key`. Per l’inferenza Lovable documenta una chiave generata e gestita per progetto. Una chiave gestionale con limite non dimostra l’abilitazione del bearer richiesto dal runner. [Limiti e possibili superamenti](https://docs.lovable.dev/features/usage-limits-and-alerts#limitations) · [Chiavi API del workspace](https://docs.lovable.dev/features/api-keys) · [Chiave del gateway](https://docs.lovable.dev/features/ai#how-it-works) |
| Cosa succede dopo un errore? | Lovable indica che una richiesta rifiutata per rate limit (HTTP 429) non viene elaborata e che l’esaurimento dei crediti dà HTTP 402. Un timeout del client può interrompere una generazione già fatturabile. Per errori del server o di trasporto il costo resta sconosciuto fino alla ricevuta o alla riconciliazione nell’attività AI. Il runner registra il tentativo e si ferma. [Cancellazioni e rate limit](https://docs.lovable.dev/features/ai#canceled-requests) |

**Percorso più breve sul gateway previsto.** Ottenere da Lovable o dal responsabile del contratto una risposta unica, conservabile privatamente: «Per una credenziale di inferenza dedicata e autorizzata sulla postazione esterna, potete attestare un massimo onnicomprensivo in euro per ciascuna delle due richieste identificate nel manifesto, valido anche per timeout ed errori, con somma entro 1,00 €?». È utilizzabile anche un calcolo dimostrabile dalle condizioni contrattuali, come descritto nel protocollo. Alla data della prova le fonti pubbliche e gli strumenti di lettura disponibili non forniscono tale attestazione.

**Alternativa isolata sullo stesso gateway.** Usare, se disponibile per il test, un workspace Lovable Free separato da quello del negozio, con un suo progetto di prova, grant dedicato alla coppia e credenziale di inferenza propria. Il piano Free documenta l’esaurimento del servizio dopo i crediti disponibili e richiede un upgrade per acquistare ricariche. Prima di considerare questa strada eseguibile, verificare sul workspace di test saldo disponibile, assenza di fonti di addebito e condizioni che rendano **zero la responsabilità monetaria anche per la richiesta in corso**. Occorre anche un metodo supportato da Lovable per utilizzare la credenziale isolata sul runner esterno. Un grant condiviso nel workspace del negozio non offre questo isolamento. Al momento non è stato identificato un ambiente dedicato già utilizzabile con entrambe le condizioni. Senza prova si chiude qui la preparazione. [Esaurimento crediti](https://docs.lovable.dev/introduction/out-of-credits) · [Ricariche per piano](https://docs.lovable.dev/introduction/credit-top-ups) · [Gestione chiavi di progetto](https://docs.lovable.dev/features/ai#how-it-works)

**Se si vuole verificare soltanto la scrittura di Gemini.** Google documenta anche un percorso indipendente: progetto Google dedicato al test, chiave propria, piano Free senza account di fatturazione collegato e tetto monetario di 0 €. La tabella Standard del modello elenca input e output gratuiti nel Free Tier. Prima di scegliere questo percorso verificare l’accesso effettivo al modello nella quota gratuita del progetto e l’applicabilità dei termini all’uso previsto: Google richiede servizi a pagamento quando si mettono client API a disposizione di utenti nello Spazio economico europeo. Resterebbero da autorizzare il diverso canale e un runner specifico per esso. Il risultato misurerebbe Gemini direttamente e i crediti Lovable non sarebbero applicabili. La scelta non consente di usare il comando Lovable con una chiave Google. [Tariffa Google](https://aistudio.google.com/docs/pricing#gemini-3-flash-preview) · [Free Tier e billing](https://ai.google.dev/gemini-api/docs/billing) · [Termini Gemini API](https://ai.google.dev/gemini-api/terms)

### Ricevuta della postazione

- Ambiente verificato con Bash 5.3.9, Python 3.12.0, Git 2.50.1, Deno 2.9.5, `tar`, `shasum` ed entrambi gli oggetti Git locali. Le tre impronte ricalcolate con `plan` coincidono con il manifesto.
- Al percorso HTTPS delle generazioni, una sola **HEAD anonima** ha restituito **405 Method Not Allowed** con certificato TLS verificato. Il servizio risponde alla postazione. L’abilitazione del modello per la futura credenziale resta da attestare.
- **8/8 test del runner superati** con rete negata. Il preflight ha accettato il dossier sintetico valido e respinto i casi incompleti. Il controllo negativo sulla postazione, senza dossier né credenziale e con digest segnaposto, è terminato con `BLOCKED · MISSING_PRIVATE_FILE`. Zero POST al gateway.
- Eseguita una prova aggiuntiva di recupero in area temporanea. Dalle due risposte sintetiche già salvate, il comando `blind` ha ricostruito X, Y, i due moduli di giudizio e le fonti con contenuto identico, conservando l’assegnazione e senza alcun invio.
- Per leggere le future schede complete sulla postazione macOS, aprire dal Finder **Vai → Vai alla cartella** e inserire `~/.onlinegarden-gemini-bc-62680d6/run/blind/`. Confrontare `X.txt` e `Y.txt` prima di consultare la chiave custodita dall’operatore. I due JSON tecnici in `run/` conservano in privato le risposte grezze effettivamente ricevute. La coppia anonima è disponibile quando entrambi gli esiti sono validi.

## Domanda editoriale

A parità di informazioni e di modello, chiedere espressamente una descrizione lunga e documentata migliora la scheda che Marco può consegnare a un cliente? Il dato reale disponibile è la precedente risposta da 973 token di uscita. Le 369 parole conservate nella Fase 2 appartengono a una risposta sintetica. In questa fase non esistono due nuove schede Gemini, ricevute di addebito o voti di Marco. [Audit originale](AUDIT-AI-PRODUCT-EDITOR-2026-12-01.md) · [Confronto Google/Lovable](COMPARATIVA-GOOGLE-LOVABLE-2026-11-30.md) · [Risultati offline della Fase 2](TEST-QUALITA-AI-EDITOR-2026-12-01.md)

## Contratto congelato

B usa il prompt di Marco e il contratto della release. C aggiunge al messaggio di sistema il solo paragrafo sperimentale della Fase 2 per la descrizione lunga, con obiettivo indicativo di 350–500 parole quando le fonti lo permettono. Entrambi chiedono al gateway Lovable `google/gemini-3-flash-preview`, temperatura 0,2, massimo 2.000 token di uscita, timeout di rete 12 secondi, stessa pianta, 28 fatti nello stesso ordine, identico schema e stesso strumento obbligatorio per i venti titoli. La SEO resta fuori dalle richieste. Il runner confronta integralmente i due corpi serializzati dopo aver aggiunto a B il suffisso di C. Lovable elenca Gemini 3 Flash Preview fra i modelli di testo. Il modello effettivamente restituito andrà verificato su ciascuna ricevuta. [Modelli chat Lovable](https://docs.lovable.dev/features/ai-chat) · [Costruzione delle richieste](../../../scripts/gemini-bc/contract.ts)

| Oggetto | Riferimento |
|---|---|
| Fase 2, input e variante | `62680d61134d816e195525f5d3222dd681e4c07d` |
| Trasporto, parser e validatore della release | `d31c88177159b1a3d5ab81fb53c9e79eedac5ee9` |
| SHA-256 dataset, inclusi ID e metadati di provenienza | `0b1dfca47ae00233f54a9c708fe8f44b0039761c5a6955547a1620614c35cb62` |
| SHA-256 corpo B | `2fd61826c7753e0e25180b4058b4ea584101012a89d019c84c64b6d1f34df62a` |
| SHA-256 corpo C | `c6314b36572aeb3fedd029a5d0990980aa22dd791b1de884235d224034fa6457` |

## Verifica dei 28 fatti

Sono **28 fatti provenienti da cinque riferimenti pubblici**. Le righe mantengono l’ordine trasmesso. **D** indica una corrispondenza documentale diretta. **M** indica una corrispondenza con condizioni, misure, tassonomia o implicazioni di sicurezza per cui si richiede a Marco un controllo puntuale. Tutto il dataset richiede l’assenso di Marco prima della coppia. Una correzione cambia le impronte e richiede di ripetere la preparazione con entrambe le varianti. [Testo esatto delle 28 informazioni](../../../scripts/offline/editor-qualita/yucca.ts)

| # | ID | Riscontro e limite editoriale | Fonte, posizione | Esito |
|---:|---|---|---|:---:|
| 1 | identity | Genere Yucca, specie Y. filamentosa | NC State, intestazione e Attributes | D |
| 2 | evergreen | Sempreverde | RHS specie, Foliage | D |
| 3 | range | Origine documentata negli Stati Uniti sudorientali, senza affermare che siano l’unica area di origine | NC State, Description | D |
| 4 | rosette | Le rosette basali formano il cespo | UNF, Description | D |
| 5 | blade | Foglie rigide a spada | NC State, Quick ID Hints e Leaves | D |
| 6 | threads | Filamenti arricciati ai margini | RHS specie, descrizione iniziale | D |
| 7 | stem | Infiorescenza sopra il fogliame | UNF, Size | D |
| 8 | bells | Fiori penduli, campanulati, bianco crema | NC State, Description e Quick ID Hints | D |
| 9 | season | Tarda primavera–inizio estate nella fonte statunitense. RHS riporta tarda estate nel suo contesto | NC State, Description. RHS specie, descrizione | M |
| 10 | drainage | Buon drenaggio | RHS specie, Cultivation | D |
| 11 | panicle | Fino a 2 m, misura della pannocchia | RHS specie, descrizione iniziale | M |
| 12 | family | Asparagaceae in RHS e NC State. UNF e la guida USDA riportano anche la classificazione Agavaceae | RHS specie, Family. NC State, Description | M |
| 13 | habitat | Suoli sabbiosi costieri tra gli habitat | USDA, Habitat | D |
| 14 | sun | Pieno sole per la coltivazione all’aperto | RHS specie, Cultivation | D |
| 15 | water | Primo anno d’impianto durante l’attecchimento, senza dosi o frequenze | USDA, Establishment | M |
| 16 | drought | Tolleranza alla siccità a pianta attecchita | UNF, Care Instructions | M |
| 17 | feeding | Concime liquido bilanciato durante la crescita, indicazione **del genere in contenitore** | RHS guida, Container cultivation | M |
| 18 | prune | Possibile rimozione dello stelo dopo la caduta dei fiori, distinta dalla potatura dell’intera pianta | USDA, Management | M |
| 19 | aphids | Possibile presenza di afidi sulle infiorescenze | RHS specie, Pests | M |
| 20 | spots | Possibili macchie fogliari in siti con scarso drenaggio | USDA, Pests and Potential Problems | M |
| 21 | hardiness | Classe H5 riferita al sistema britannico, senza garanzia termica locale o in vaso | RHS specie, Hardiness | M |
| 22 | fruit | Capsula eretta | NC State, Quick ID Hints | D |
| 23 | pets | Nociva per cani e gatti se ingerita. Conservare specie animale e via di esposizione | RHS specie, Potentially harmful | M |
| 24 | moth | Impollinazione da falene specializzate | NC State, Description | D |
| 25 | accent | Utilizzo ornamentale isolato come esemplare focale | UNF, Care Instructions. NC State, Design Tips | D |
| 26 | rock | Interesse ornamentale del fogliame in giardini rocciosi | USDA, Establishment | D |
| 27 | size | Larghezza adulta 1–1,5 m secondo RHS, distinta da altezza o calibro di vendita | RHS specie, Max Spread | M |
| 28 | offset | Nuove rosette attorno alla prima | UNF, Description | D |

**Totale: 16 D e 12 M.** Fonti consultate il 2 dicembre 2026. Nessun dato commerciale del negozio entra nel dataset. [NC State Extension](https://plants.ces.ncsu.edu/plants/yucca-filamentosa/) · [RHS, specie](https://www.rhs.org.uk/plants/19164/yucca-filamentosa/details) · [RHS, coltivazione in vaso](https://www.rhs.org.uk/plants/yucca/growing-guide/) · [USDA NRCS, Plant Guide](https://plants.sc.egov.usda.gov/DocumentLibrary/plantguide/pdf/cs_yufi.pdf) · [University of North Florida](https://www.unf.edu/botanical-garden/plants/yucca-filamentosa.html)

## Limite economico e prova preventiva

**Tetto proposto per l’intera coppia: 1,00 € onnicomprensivo.** È una scelta prudenziale del protocollo, non una tariffa del modello. Il titolare può autorizzare un importo inferiore. Oggi il massimo spendibile è zero.

Lovable documenta che la contabilizzazione precede la valutazione dei limiti e che anche una richiesta interrotta può comportare addebiti. Un allarme, il saldo, un limite di 2.000 token, un prezzo Google isolato o una schermata di un limite Lovable non dimostrano un massimo monetario per le due richieste. [Limiti e possibili superamenti](https://docs.lovable.dev/features/usage-limits-and-alerts) · [Contabilizzazione AI e richieste annullate](https://docs.lovable.dev/features/ai#usage-and-pricing)

Il responsabile billing deve acquisire privatamente una **prova applicabile all’effettiva credenziale di test** che stabilisca il massimo imputabile a B e C. Sono utilizzabili massimi vincolanti del fornitore oppure un calcolo conservativo interamente riproducibile con condizioni di fatturazione vincolanti. In quest’ultimo caso documentare tutti gli input fatturabili (prompt e schema inclusi), l’output e ogni eventuale reasoning, commissione, imposta, conversione crediti/valuta e arrotondamento per eccesso. La prova deve valere fino alla fine della coppia anche per errori e timeout. Se manca un fattore necessario, il gate rimane chiuso. Non è stato reperito un massimale contrattuale specifico di questo account.

Il responsabile controlla autenticità e ambito della prova. Il titolare approva, per un’unica postazione designata, le impronte delle richieste, della credenziale e della prova e la somma dei due massimi. Il runner verifica i digest, la scadenza UTC e gli importi in centesimi interi prima di abilitare l’invio. Deve valere **massimo B + massimo C ≤ importo approvato ≤ 100 centesimi**. L’impronta lega il programma al documento esaminato; verificare il contenuto e la validità commerciale dell’evidenza rimane responsabilità del titolare e del verificatore. [Controllo implementato](../../../scripts/gemini-bc/gate.ts)

## Procedura operativa

Requisiti: Bash, Python 3, Git con i due oggetti indicati in tabella e Deno 2 (verificato con 2.9.5). Eseguire i comandi dalla radice del checkout. Il launcher usa una directory temporanea e le revisioni locali. La modalità predefinita è `plan`. Nessun comando di preparazione apre la rete.

**1. Preparazione ripetibile, senza credenziali**

```sh
bash scripts/gemini-bc/run.sh plan
bash scripts/gemini-bc/run.sh test
```

**2. Dopo l’assenso di Marco, predisporre il fascicolo privato una sola volta**

```sh
bash scripts/gemini-bc/run.sh init
```

La directory fissa `.onlinegarden-gemini-bc-62680d6` si trova nella home dell’account del sistema operativo, fuori da Git. Directory private 0700, file 0600. Il modello di `approval.json` nasce con stato pendente e budget zero. L’operatore deve usare l’unica postazione concordata anche in caso di interruzione.

- Fornire al processo esclusivamente la credenziale gateway dedicata già autorizzata, tramite il gestore locale di credenziali, nella variabile `OG_YUCCA_BC_GATEWAY_KEY`. Evitare chat, repository, cronologia shell e chiavi applicative di produzione. `bash scripts/gemini-bc/run.sh credential-id` legge soltanto quella variabile e restituisce la sua impronta in locale.
- Salvare il documento finanziario verificato nel file privato `billing-evidence` con modo 0600. In `approval.json` valorizzare `bindingEvidenceSha256`, `credentialSha256`, `maximumAllInCents.B/C`, `approvedCents`, `currency=EUR`, `validUntilUtc` in UTC con suffisso Z, `evidenceVerifiedBy`, il riferimento dell’approvazione botanica e quello dell’autorizzazione del titolare. Lasciare intatte le impronte del manifesto. Su macOS si può calcolare ogni digest con `shasum -a 256` sul file interessato.
- Solo se le relative condizioni sono provate e autorizzate impostare `scope=EXACT_REQUESTS_INCLUDING_ERRORS_TIMEOUT_FEES_TAX_FX`, `singleStation=true` e `authorization=ONE_BC_PAIR_NO_RETRY`. Il titolare verifica il dossier finale e approva il digest SHA-256 degli esatti byte di `approval.json` attraverso il canale concordato. Una modifica successiva invalida il digest autorizzato.

**3. Solo dopo l’autorizzazione esplicita della coppia**

Sostituire il segnaposto con i 64 caratteri **ricevuti dal titolare**. Il primo comando rivalida il dossier con rete disabilitata. Il secondo, da eseguire una sola volta dopo `PREFLIGHT_OK`, è l’unico comando con accesso al gateway.

```sh
approved_sha='DIGEST_APPROVATO_DAL_TITOLARE'
bash scripts/gemini-bc/run.sh preflight "$approved_sha" &&
bash scripts/gemini-bc/run.sh run-bc "$approved_sha"
```

Il runner prenota atomicamente la coppia sul disco prima di contattare il gateway e registra ogni tentativo prima della POST. Invia B e passa a C soltanto con B valida. L’endpoint è fisso, la rete è limitata al gateway HTTPS e i redirect sono respinti. Errore HTTP, timeout, output troncato, modello non attestato, risposta non valida o contratto incompleto rendono la coppia inconcludente. La prenotazione persiste dopo un crash o un secondo avvio. Non cancellare o copiare lo stato per riavviare. Se entrambe le risposte erano già state salvate, il comando offline `blind` può completare il fascicolo anonimo senza richiamare il modello. [Invio e arresto](../../../scripts/gemini-bc/pair.ts) · [Launcher isolato](../../../scripts/gemini-bc/run.sh)

**4. Valutazione e consuntivo, nuovamente offline**

Solo l’operatore accede alla directory `run/`, che contiene risposte grezze, contatori, ricevute e chiave di anonimizzazione. Consegnare a Marco esclusivamente il contenuto di `run/blind/` tramite il canale privato concordato. X e Y sono assegnati casualmente. I file di testo comprendono i venti titoli e la prosa conservata. Le schede non contengono modello, variante, tempi o costi. Marco restituisce i due moduli di giudizio compilati prima dell’apertura della chiave. [Gestione risultati privati](../../../scripts/gemini-bc/main.ts)

```sh
bash scripts/gemini-bc/run.sh score
bash scripts/gemini-bc/run.sh reconcile
```

## Misure e valutazione

| Misura | Provenienza e trattamento |
|---|---|
| Testo grezzo e validato | L’operatore conserva privatamente il corpo della risposta ricevuta, anche se il JSON è invalido, e per gli output leggibili le versioni di ciascuna sezione prima e dopo il validatore di release. Un timeout senza corpo resta tale. |
| Parole e lacune | Conteggio per spazi bianchi su prosa grezza e conservata, differenza in parole, stato della chiave assente, vuota o con testo e ultimo avviso del validatore. I titoli e lo schema non entrano nelle parole. |
| Fatti e affermazioni | Gli indici del modello sono registrati come **citazioni**. Marco annota ogni proposizione del testo conservato, anche quando una frase ne contiene più di una. Stati: `SUPPORTED` con ID del dataset, `UNSUPPORTED`, `UNCERTAIN`, `NO_CLAIM` con nota. `score` controlla copertura della revisione e calcola fatti distinti su 28, fatti omessi, affermazioni senza supporto e incerte per sezione e scheda. Finché Marco non completa la revisione, queste misure restano aperte. |
| Ricevuta tecnica | Identificativo richiesta se fornito, modello restituito, motivo di fine, token input/output se disponibili, istante UTC e latenza dalla POST alla lettura del corpo. L’assenza di un contatore è registrata come `null`. |
| Crediti Lovable | L’operatore confronta la singola ricevuta con l’attività AI del gateway, per ID se disponibile, altrimenti per modello e istante su un canale isolato. Compila `B-billing.json` e `C-billing.json` con crediti effettivi e riferimento della prova. Una corrispondenza ambigua resta `null`. `reconcile` mantiene il totale sconosciuto se manca la prova di un tentativo. [Attività e costo per richiesta](https://docs.lovable.dev/features/ai#monitor-ai-usage-and-activity) |

Per ciascuna scheda Marco assegna sette voti interi da **1 a 5**. Il valore 1 indica un difetto che richiede riscrittura, 3 una scheda utilizzabile dopo correzioni, 5 una scheda pronta su quella dimensione. Valutare **italiano**, **accuratezza botanica**, **approfondimento**, **leggibilità**, **utilità commerciale per chi sceglie la pianta**, **ripetizioni** (5 = nessuna ripetizione inutile), **completezza delle sezioni**. Motivare il giudizio con un esempio concreto. [Modulo e calcolo delle misure](../../../scripts/gemini-bc/review.ts)

**Criteri proposti prima della prova.** Le due ricevute devono attestare lo stesso modello, una risposta completa e il rispetto del massimale dimostrato. Per considerare C candidata a un successivo collaudo: zero affermazioni non supportate, assenza di incertezze sensibili non risolte, copertura dei fatti e numero di sezioni utili almeno pari a B, miglior voto di approfondimento e almeno 4/5 per accuratezza e qualità dell’italiano. Marco motiva eventuali sezioni lasciate vuote e indica preferenza o parità. La lunghezza da sola non determina accettazione. Una sola coppia non dimostra ripetibilità sull’intero catalogo.

## Prove di preparazione e stato

Otto test del runner hanno usato esclusivamente trasporti sintetici con rete negata. Coprono parità dei payload con la Fase 2, autorizzazioni e importi, misure, timeout e troncamento, errori del gateway e di schema, mancato secondo invio dopo B inconcludente, esito di C fallita, revisione semantica, concorrenza, riavvio e assegnazione anonima. Ripetuti anche i 13 test del banco Fase 2. [Test del runner](../../../scripts/gemini-bc/pair_test.ts)

**Gate reale chiuso.** Servono conferma di Marco, prova economica vincolante riferita alla credenziale dedicata e autorizzazione successiva del titolare. La preparazione non ha letto credenziali di produzione, attivato quote o coinvolto Admin, Supabase e Shopify. Le bozze, le ricevute e l’evidenza privata di fatturazione restano fuori da GitHub.

## Seguito del 3 dicembre 2026

Il committente ha riferito il confronto manuale B/C su Gemini 3.1 Flash Lite. Le verifiche offline sul contratto Lovable, il limite dei 2.000 token e il piano per una prova singola sono registrati nel [rapporto di Fase 4](FASE-4-PROMPT-C.md).

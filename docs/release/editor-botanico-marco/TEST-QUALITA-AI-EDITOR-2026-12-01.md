# Yucca filamentosa · test offline sulla profondità della scheda botanica

**Fase 2 eseguita il 2 dicembre 2026. Stato editoriale `PENDING_CLIENT_ACCEPTANCE`. SAL 57,75%.**

Il confronto B/C con Gemini è predisposto e attende autorizzazione. [Protocollo Fase 3, fonti e limite di spesa](PROTOCOLLO-FASE-3-GEMINI-BC-2026-12-02.md)

## Obiettivo e risultato per il cliente

Verificare se il percorso tecnico dell’Editor può consegnare a Marco una descrizione lunga, conservare le frasi documentate e rendere visibili le lacune. Il validatore della release ha conservato **369 parole su 369** quando il simulatore ha fornito una descrizione articolata. Ha anche respinto un numero inventato in una sezione diversa. Il sistema può quindi trasportare quel testo fino alla proposta di bozza. La capacità di Gemini di scriverlo e il giudizio di Marco restano da misurare.

Il riferimento reale resta la sola generazione storica da 973 token di uscita su 2.000 consentiti. Il suo conteggio di parole prima e dopo il filtro resta sconosciuto. La scheda Google esaminata dal titolare comprendeva circa 1.774 parole nelle venti sezioni, più la SEO. Il test di questa fase esamina soprattutto la descrizione lunga. [Audit del 1° dicembre](AUDIT-AI-PRODUCT-EDITOR-2026-12-01.md) · [Confronto del 30 novembre](COMPARATIVA-GOOGLE-LOVABLE-2026-11-30.md) · [Prompt originale di Marco](../../editor-step1/PROMPT-MARCO-ORIGINALE-2026-11-30.md)

## Quattro scenari riproducibili

| Scenario | Fonti inviate | Esperimento | Chiamate simulate per scheda |
|---|---:|---|---:|
| A | 11 fatti | Prompt integrale di produzione, appunti limitati | 1 |
| B | 28 fatti | Stesso prompt, appunti approfonditi | 1 |
| C | 28 fatti | Prompt di B con indicazioni aggiuntive per la lunga | 1 |
| D | 28 fatti | Prima risposta B, poi proposta facoltativa per la sola lunga | 2 |

A usa una sintesi redatta per la prova sui temi degli appunti originari. B, C e D ricevono le stesse righe nello stesso ordine. Il gateway simulato legge i messaggi serializzati e risponde con prosa italiana prefissata e annotata. In A e B seleziona la stessa lunga breve. In C e nel secondo passaggio di D restituisce la stessa lunga estesa quando trova le evidenze richieste. Questo controllo permette di attribuire ogni perdita alla fase corretta. Le venti sezioni seguono il prompt ufficiale. La SEO continua a essere calcolata separatamente.

La variante C aggiunge un obiettivo indicativo di 350–500 parole, con priorità a portamento, particolari botanici, impiego paesaggistico e cure documentate. Ammette una descrizione più breve con appunti insufficienti. D usa il contratto di riscrittura a una sezione, il testo iniziale e le medesime fonti. Produce una proposta in memoria. L’accettazione esplicita restituisce una copia e verifica che versione, identità e contenuto della bozza corrispondano ancora a quelli di partenza. Una lunga già corretta a mano blocca la richiesta. [Prompt e risposte sintetiche](../../../scripts/offline/editor-qualita/responses.ts) · [Simulazione e protezione della bozza](../../../scripts/offline/editor-qualita/experiment.ts)

## Come sono state scelte le fonti

Ogni fatto ha un identificativo stabile, una formulazione in italiano e un riferimento bibliografico. Le cinque fonti pubbliche sono state consultate il 2 dicembre. Il sottoinsieme A copre identità, provenienza, foglie, portamento, fiori, dimensione della pannocchia e drenaggio. Il dataset B aggiunge famiglia, habitat, esposizione, irrigazione d’attecchimento, tolleranza alla siccità, concimazione in vaso, gestione dello stelo, avversità, rusticità, frutto, tossicità per cani e gatti, impollinazione e impiego ornamentale. Il file di test tiene a parte le informazioni prive di verifica e non contiene dati di magazzino o di vendita. [Dataset e corrispondenza tra fatti, fonti e sezioni](../../../scripts/offline/editor-qualita/yucca.ts)

| Fonte | Ambito utilizzato |
|---|---|
| NC State Extension | Identità, provenienza, morfologia, periodo di fioritura nel contesto statunitense, frutto e falene impollinatrici. [Plant Toolbox](https://plants.ces.ncsu.edu/plants/yucca-filamentosa/) |
| Royal Horticultural Society | Famiglia, dimensioni botaniche, pieno sole, drenaggio, classe H5 britannica, afidi e tossicità per ingestione negli animali indicati. [Scheda della specie](https://www.rhs.org.uk/plants/19164/yucca-filamentosa/details) |
| Royal Horticultural Society | Indicazione riferita alla coltivazione **del genere in contenitore** durante la crescita. [Guida alla coltivazione](https://www.rhs.org.uk/plants/yucca/growing-guide/) |
| USDA NRCS | Habitat, giardino roccioso, acqua durante l’attecchimento, rimozione dello stelo ed effetti dello scarso drenaggio. [Plant Guide](https://plants.usda.gov/DocumentLibrary/plantguide/pdf/cs_yufi.pdf) |
| University of North Florida | Formazione del cespo, sviluppo delle rosette, impiego ornamentale e resistenza alla siccità. [Botanical Garden](https://www.unf.edu/botanical-garden/plants/yucca-filamentosa.html) |

## Metriche e risultati

Una parola è un elemento separato da spazi bianchi. I conteggi comprendono la prosa delle sezioni ed escludono schema JSON, citazioni numeriche, titoli e SEO. Una sezione coperta contiene almeno una parola dopo la validazione. Un fatto utilizzato ha riscontro nell’annotazione di una frase conservata. Il totale per scheda conta il fatto una sola volta, anche se compare più volte. Per la lunga di C e D sono utilizzati **16 dei 20 fatti pertinenti**. La rubrica valuta 28 fatti distinti nell’intera scheda.

| Scenario | Sezioni coperte | Parole lunga | Parole ricevute → conservate | Scartate | Fatti usati/disponibili | Chiavi assenti / testi vuoti | Scarti parziali / integrali | Paragrafi ripetuti |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 10/20 | 29 | 124 → 110 | 14 | 10/11 | 2 / 7 | 1 / 1 | 0 |
| B | 20/20 | 29 | 236 → 229 | 7 | 21/28 | 0 / 0 | 1 / 0 | 1 |
| C | 20/20 | 369 | 576 → 569 | 7 | 24/28 | 0 / 0 | 1 / 0 | 1 |
| D | 20/20 | 369 | 576 → 569 | 7 | 24/28 | 0 / 0 | 1 / 0 | 1 |

In D il totale effettivamente emesso nei due passaggi simulati è **605 parole** (236 iniziali e 369 aggiuntive). La colonna confrontabile tra scenari considera la proposta utilizzabile per ciascun titolo una sola volta. Le 29 parole della prima lunga sono sostituite su richiesta e non costituiscono uno scarto del validatore. Le correzioni dell’operatore usate per verificare l’integrità sono escluse dai conteggi di prosa AI.

- **Omissioni del simulatore.** In A mancano le chiavi Famiglia e Frutto. Sette sezioni hanno una chiave presente con testo vuoto. Nel dataset ricco rimangono quattro fatti documentati inutilizzati anche in C e D, relativi a stagione di fioritura, concime in vaso, macchie fogliari e larghezza adulta. Coprire tutti i titoli può quindi lasciare lacune utili al cliente.
- **Scarti del validatore.** In tutti gli scenari, Misure massime conserva il dato documentato e scarta le sette parole sul limite sintetico di −48 °C per numero assente nelle fonti citate. In A viene esclusa integralmente anche l’affermazione di innocuità per i gatti (sette parole). Nel dataset ricco la frase documentata sulla tossicità passa. Zero controlli negativi introdotti dal simulatore sono presenti nel testo conservato dei quattro scenari.
- **Avvisi e ripetizioni.** Nella lunga C/D quattro frasi annotate ricevono un avviso su proprietà o utilizzo e restano nel testo. Anche la parafrasi sul drenaggio nelle FAQ riceve un avviso. Il ripetersi dello stesso paragrafo sulla rimozione dello stelo in Cura e manutenzione e Periodo di potatura spiega l’unico duplicato di B/C/D. Il secondo passaggio aggiunge zero duplicati esatti. Le ripetizioni di concetto con parole diverse restano da giudicare.
- **Integrità.** D conserva tutte le altre 19 sezioni, inclusi citazioni, testo originale generato e avvisi. Sono state verificate una correzione manuale fuori bersaglio e la SEO manuale, sia prima sia dopo la conferma in memoria. In A/B/C la prima generazione parte da una scheda nuova, quindi la conservazione di 19 sezioni o correzioni pregresse è `NOT_MEASURED` per quei tre casi.

### Lettura per ciascuna delle 20 sezioni

Ogni cella indica **parole ricevute → conservate · fatti pertinenti disponibili / fatti documentati citati / fatti utilizzati nel testo conservato**. Il dettaglio riporta C e D insieme perché tutti i valori delle venti righe coincidono. Le citazioni contano gli identificativi validi distinti. Uno scarto è la differenza tra le due lunghezze.

| Sezione | A | B | C e D |
|---|---:|---:|---:|
| Descrizione breve | 12 → 12 · 5/2/2 | 12 → 12 · 6/2/2 | 12 → 12 · 6/2/2 |
| Descrizione lunga e dettagliata | 29 → 29 · 11/6/6 | 29 → 29 · 20/6/6 | 369 → 369 · 20/16/16 |
| Irrigazione | 0 → 0 · 0/0/0 | 11 → 11 · 2/1/1 | 11 → 11 · 2/1/1 |
| Coltivazione | 6 → 6 · 1/1/1 | 6 → 6 · 3/1/1 | 6 → 6 · 3/1/1 |
| Cura e manutenzione | 0 → 0 · 0/0/0 | 11 → 11 · 2/1/1 | 11 → 11 · 2/1/1 |
| Malattie e parassiti | 0 → 0 · 0/0/0 | 6 → 6 · 2/1/1 | 6 → 6 · 2/1/1 |
| Famiglia | 0 → 0 · 0/0/0 | 5 → 5 · 1/1/1 | 5 → 5 · 1/1/1 |
| Origine e habitat | 8 → 8 · 1/1/1 | 8 → 8 · 2/1/1 | 8 → 8 · 2/1/1 |
| Misure massime | 17 → 10 · 1/1/1 | 17 → 10 · 2/1/1 | 17 → 10 · 2/1/1 |
| Temperature | 0 → 0 · 0/0/0 | 12 → 12 · 1/1/1 | 12 → 12 · 1/1/1 |
| Fioritura | 7 → 7 · 2/1/1 | 7 → 7 · 2/1/1 | 7 → 7 · 2/1/1 |
| Dettagli del fiore | 11 → 11 · 2/1/1 | 11 → 11 · 2/1/1 | 11 → 11 · 2/1/1 |
| Frutto (se presente) | 0 → 0 · 0/0/0 | 6 → 6 · 1/1/1 | 6 → 6 · 1/1/1 |
| Tipologia foglia | 7 → 7 · 3/1/1 | 7 → 7 · 3/1/1 | 7 → 7 · 3/1/1 |
| Periodo di potatura | 0 → 0 · 0/0/0 | 11 → 11 · 1/1/1 | 11 → 11 · 1/1/1 |
| Tossicità | 7 → 0 · 0/0/0 | 10 → 10 · 1/1/1 | 10 → 10 · 1/1/1 |
| Curiosità | 8 → 8 · 1/1/1 | 8 → 8 · 3/1/1 | 8 → 8 · 3/1/1 |
| Benefici | 0 → 0 · 0/0/0 | 8 → 8 · 2/1/1 | 8 → 8 · 2/1/1 |
| Attira insetti | 0 → 0 · 0/0/0 | 6 → 6 · 1/1/1 | 6 → 6 · 1/1/1 |
| Domande frequenti (Q&A) | 12 → 12 · 1/1/1 | 45 → 45 · 5/3/3 | 45 → 45 · 5/3/3 |

L’output JSON riproducibile include 80 record e, per ogni frase segnalata, posizione, esito e motivo. `MODEL_OMITTED` distingue con `MISSING_KEY` e `EMPTY_TEXT` i due tipi di omissione. `VALIDATOR_REMOVED` indica rimozione parziale o integrale, mentre `CONTENT_PRESERVED` ammette avvisi su frasi conservate. Il confronto dei prefissi riproduce anche la perdita di una frase dipendente dalla precedente. Le sigle appartengono solo al banco offline. Il JSON contiene misure, indici, identificativi pubblici e motivi, senza i testi delle proposte. [Implementazione delle metriche](../../../scripts/offline/editor-qualita/metrics.ts)

## Prove automatiche e riproduzione

| Gruppo | Esito | Verifica |
|---|---:|---|
| Nuovo banco Deno | 13/13 | Ottanta misure, fonti vuote o contraddittorie, input commerciale, risposta parziale, citazioni errate, perdita per dipendenza, numeri e sicurezza senza prova, arresto su `finish_reason=length`, duplicati interni/esterni, revisioni concorrenti e accettazione esplicita |
| Regressioni Node della release | 7/7 | Prompt di Marco, venti titoli, quote iniziali zero definite nella release, risposta del provider simulato, SEO e bozze |
| Workspace Edge con dipendenze in memoria | 4/4 | Grant nominativo, sessione, versioni, storico e prenotazione simulata della quota |
| Chromium su loopback | 2/2 | Generazione e riscrittura simulate, modifica manuale in altra sezione, salvataggio esplicito, riapertura, quota esaurita e prodotto esistente |
| **Totale** | **26/26** | **Zero chiamate AI reali** |

Il browser collauda i comandi già rilasciati. Alla richiesta dell’operatore, il frontend esistente visualizza la risposta in una bozza locale modificabile. Il salvataggio è un’azione separata. Il nuovo secondo passaggio vive solo nel banco. I test su Chromium bloccano gli host esterni e simulano le API locali. Il test workspace lavora con dati sintetici. Il ramo contiene solo test e documentazione. Quote e permessi effettivi in produzione non sono stati riletti durante questa fase. Nessuna credenziale applicativa è necessaria.

Il ramo di partenza è quello dell’audit al commit `e9d2249`. Il banco estrae con Git in una directory temporanea il prompt, il parser, il trasporto e il validatore dalla release `d31c88177159b1a3d5ab81fb53c9e79eedac5ee9`. I test preesistenti sono stati eseguiti sulla revisione documentata `cf134f8`, con gli stessi file applicativi interessati. Per riprodurre le 80 misure occorrono Git, Bash, Deno (collaudato con 2.9.5) e l’oggetto della release nel clone. Il comando termina con un’indicazione se manca l’oggetto. Non scarica dipendenze. Il processo di simulazione esclude rete, environment, scritture e sottoprocessi. [Esecuzione locale](../../../scripts/offline/editor-qualita/run.sh) · [Confronto](../../../scripts/offline/editor-qualita/comparison.ts) · [Regressioni](../../../scripts/offline/editor-qualita/quality_test.ts)

```sh
bash scripts/offline/editor-qualita/run.sh test
bash scripts/offline/editor-qualita/run.sh report
```

## Ipotesi verificate, limiti e rischi

Il percorso reale di decodifica e validazione accetta sette paragrafi e 369 parole nella lunga della fixture. Con gli appunti limitati il simulatore lascia nove titoli senza prosa e il filtro svuota un decimo titolo per mancanza di supporto. A parità di fonti, C e D consentono entrambi una proposta più lunga nel banco. La stessa prosa predefinita attraversa entrambi i percorsi per costruzione.

Restano `NOT_MEASURED` la risposta spontanea di Gemini, la qualità percepita da Marco, la copertura semantica di prosa libera, la probabilità di troncamento reale, la latenza, i token effettivi e i crediti per una chiamata reale. Il trasporto di prova verifica il parametro di 2.000 token ma non simula il tokenizer o il timeout del gateway. Il controllo sperimentale di D accetta solo frasi del corpus annotate e sostenute dagli indici citati. Il test su un colore inventato dimostra perché il passaggio attraverso il validatore lessicale, da solo, non certifica l’accuratezza botanica.

Il periodo di fioritura di una fonte statunitense e quello riportato dalla RHS britannica dipendono dal contesto. Un’indicazione stagionale italiana, una temperatura garantita in vaso e la concimazione specifica in piena terra restano senza prova nel dataset. Le indicazioni su tossicità devono conservare specie animale e via di esposizione. La prosa di 369 parole può ancora risultare ripetitiva o prolissa. Marco deve valutarne l’utilità rispetto al testo Google e al pubblico del vivaio.

## Soluzione proposta e impatto sui costi

**Portare al prossimo test B e C.** Il confronto consente di isolare l’effetto dell’istruzione editoriale mantenendo identico il materiale botanico. C richiede una sola richiesta per scheda. Il maggiore input rispetto ad A e una risposta più articolata possono aumentare i token e la latenza. La differenza fra B e C riguarda il breve complemento al prompt e l’uscita effettiva.

D aggiunge una seconda richiesta sequenziale solo su scelta di Marco, reinvia fonti e contesto e prevede un secondo output. Anche a parità di lunghezza finale richiede due viaggi al gateway. Il suo costo potenziale è superiore a parità di altri fattori. Il rapporto esatto dipende dai token addebitati, non è deducibile dal numero delle richieste. In questa fase **zero chiamate e zero spesa AI incrementale**. Un eventuale test reale richiede ricevute effettive per quantificare la differenza.

## Prossimo test reale e checklist di accettazione

Il prossimo passo proposto è un’autorizzazione esplicita del titolare per una sola coppia B/C isolata, una chiamata per variante e nessun retry. Usare identici nome, 28 fatti approvati da Marco, schema, modello `google/gemini-3-flash-preview`, temperatura 0,2, tetto di 2.000 token e timeout 12 secondi. Definire il massimale di spesa e usare un canale di test autorizzato che lasci intatte le quote di produzione. Se la risposta termina per lunghezza o il contratto fallisce, registrare l’esito incompleto. La strumentazione della prova reale richiederà un percorso dedicato capace di raccogliere le misure e trattare prosa nuova senza la lista chiusa del simulatore.

- [ ] **Marco** verifica provenienza, contesto geografico e formulazione dei 28 fatti prima della prova.
- [ ] **Developer** registra modello restituito, motivo di fine, parole per sezione prima e dopo il filtro, token, latenza e addebito se disponibile. Le due bozze integrali restano nell’area privata del test.
- [ ] **Marco**, con varianti anonime, valuta naturalezza italiana, precisione botanica, utilità per chi coltiva e ripetizioni. Attribuisce a ciascuna dimensione un giudizio da 1 a 5 e motiva la preferenza o la parità.
- [ ] **Marco e designer** verificano ordine e leggibilità delle 20 sezioni, utilità delle FAQ e adeguatezza della lunga alle fonti. Registrano omissioni giustificate e carenze editoriali. Le 350–500 parole sono una guida.
- [ ] **Titolare e Marco** richiedono zero affermazioni sensibili o numeriche prive di fonte, confronto di copertura con B, integrità di bozza e SEO e costo entro l’autorizzazione. Solo una valutazione editoriale esplicita può chiudere il collaudo di qualità.

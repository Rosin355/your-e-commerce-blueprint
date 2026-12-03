# Fase 4 · Prompt C sperimentale nell’AI Product Editor botanico

3 dicembre 2026 · **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

## Esito e provenienza

Nel confronto manuale riferito dal committente, Gemini 3.1 Flash Lite ha prodotto con C una descrizione lunga molto più articolata rispetto a B, a parità dei 28 fatti di *Yucca filamentosa*. Il riscontro è qualitativo. Mancano in questa consegna i due output manuali integrali, i conteggi token e una ricevuta Lovable. Il modello richiesto dal contratto Lovable congelato è `google/gemini-3-flash-preview`. La qualità effettiva della scheda nell’Admin resta da collaudare.

La base di lavoro è il branch della Fase 3B al commit `92f1110`. La sua storia di audit distingue il codice sul branch dal codice della release Admin. Il test estrae da Git il provider, il parser e il validatore di `d31c881` e la variante editoriale già congelata in `62680d6`. Le impronte dei corpi B e C coincidono con il manifesto 3B. Chi riproduce i test deve disporre localmente dei due commit. [Protocollo, impronte e fonti](PROTOCOLLO-FASE-3-GEMINI-BC-2026-12-02.md)

La selezione B/C di Fase 4 vive nel modulo di test Deno. Il test passa la richiesta serializzata al trasporto sintetico e la risposta al parser e al validatore della release. Nessun parametro HTTP, flag applicativo o permesso abilita C nell’Admin. Il runner storico per la coppia B/C rimane distinto dal collaudo singolo.

## Contratto e protezioni verificate

- Il solo delta nella richiesta è il suffisso di sistema recuperato dal banco. Il vincolo ai fatti documentati, l’ordine delle fonti, i venti titoli, lo strumento obbligatorio `propose_marco_sheet`, temperatura 0,2 e limite 2.000 sono invariati. Ogni voce di `suggested_value` contiene `text` e `atoms`. In assenza di fonti la consegna prevista è testo vuoto con indici vuoti. Le 350–500 parole sono un obiettivo condizionato ai fatti disponibili.
- Nella fixture ricca tutte le venti sezioni conservano testo e citazioni risolvibili. Il validatore elimina sette parole nel controllo negativo numerico. Un indice valido identifica una fonte, ma da solo non prova ogni affermazione della frase. Restano necessari il controllo dei qualificatori e la revisione umana.
- Il parser rifiuta l’intera proposta se contiene una chiave estranea. Il nuovo test lo verifica individualmente per SKU, prezzo, inventario, varianti, SEO, titolo SEO, descrizione SEO, identificativo prodotto e stato. Le regressioni coprono SEO manuale, conflitto su bozza modificata, conferma di revisione, ruolo e grant. La generazione restituisce una proposta editoriale separata dal salvataggio. Nessuna modifica applicativa, migrazione o operazione sui servizi.

## Risultati offline

| Verifica | Esito |
|---|---|
| `bash scripts/offline/editor-qualita/run.sh test` | 13/13, comprese fonti scarse, citazioni errate, scarti, troncamento e protezione della bozza |
| `bash scripts/gemini-bc/run.sh test` | 8/8 regressioni del protocollo e 2/2 test Fase 4 |
| `bash scripts/gemini-bc/run.sh plan` | Impronte dataset/B/C confermate, zero chiamate reali |
| `marco-botanical.test.ts` e `marco-workspace.test.ts` da d31c881 | 9/9 a runtime con Deno, rete negata e dipendenze simulate. Il controllo tipi congiunto segnala TS18049 preesistente alla riga 101 del test workspace su `reopened.row`. Per l’esecuzione di queste due suite è stato usato `--no-check`. Le suite del banco sopra passano con verifica tipi. |

| Fixture deterministica | Parole descrizione lunga conservate | Parole grezze su 20 sezioni | Byte UTF-8 argomenti JSON completi |
|---|---:|---:|---:|
| B | 29 | 236 | 2.391 |
| C | 369 | 576 | 4.536 |

**Capienza dei 2.000 token ancora da confermare.** La misura include titoli, testo delle altre 19 sezioni, citazioni e struttura JSON. Per i soli 4.536 byte della fixture C occorrerebbe una media di almeno 2,268 byte per token per rientrare nel tetto. A titolo di sensibilità, 2 byte/token darebbero 2.268 token e 3 byte/token ne darebbero 1.512. Sono scenari aritmetici, non misurazioni del tokenizer Gemini. Una descrizione di 500 parole, sezioni più ricche e l’eventuale ragionamento conteggiato dal provider riducono il margine. La ricevuta sintetica di questo test lascia i token a null. Un esito `length` arresta la prova senza retry. Nessun aumento del tetto.

## Procedura per un solo collaudo reale futuro nell’Admin

1. Il titolare autorizza per iscritto una sola generazione C, la bozza Yucca, il modello, il costo massimo e la finestra. Marco conferma i 28 fatti, inclusi i 12 contestuali. Documentare la copertura economica prima dell’invio secondo il protocollo 3B. [Scheda di revisione botanica](REVISIONE-BOTANICA-YUCCA-FASE-3B.md)
2. Serve un Admin di prova isolato che possa instradare **una sola** richiesta C al gateway con permessi e misurazione ordinari. Questo branch fornisce soltanto la selezione offline. Un eventuale collegamento temporaneo richiede un intervento autorizzato separatamente. La misurazione ordinaria registra prenotazione ed esito nel database di prova. Finché vale il divieto di scrittura al database, il collaudo reale resta sospeso. Non usare il comando storico per la coppia B/C.
3. Prima della prova registrare revisione e contenuto della bozza, SEO manuale e campi protetti. Verificare che il limite effettivo sia 2.000, la versione delle fonti corrisponda al manifesto e che siano esclusi batch, retry e un secondo invio. L’operatore usa una sola conferma su «genera scheda» nell’Admin di prova con i permessi esistenti.
4. Registrare privatamente ID richiesta, modello restituito, motivo di arresto, token effettivi disponibili, latenza e addebito disponibile. Con timeout, troncamento, risposta parziale, modello inatteso o ricevuta insufficiente, registrare il limite osservato e fermarsi. Evitare di desumere i crediti dai token.
5. Confrontare grezzo e validato per tutti i venti titoli. Registrare parole della lunga, omissioni, scarti, avvisi e margine sul tetto. Marco verifica ogni proposizione rispetto ai fatti citati, i qualificatori, le eventuali ripetizioni e il valore editoriale rispetto a B. Verificare che revisione salvata, SEO manuale e campi protetti coincidano con lo stato iniziale. Chiudere l’anteprima senza applicare, salvare o pubblicare. Una sola scheda completa dimostra la capienza per quel caso specifico. L’accettazione del cliente rimane una decisione separata.

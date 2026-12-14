# Admin Marco · Revisione V3 e validatore botanico V2

14 dicembre 2026 · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%

| Stato | Perimetro verificato |
|---|---|
| ADMIN_DRAFT_PREVIEW_READY | Solo navigazione in [preview](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/bozze-editoriali). Il browser ospitato richiede accesso staff. UAT_AUTH_PENDING. |
| AI_VALIDATOR_V2_OFFLINE_READY | Solo candidato GitHub. Riproduzione di una risposta storica e casi negativi sintetici, senza inferenza. |
| BOTANICAL_CONTEXT_PARTIAL | Dossier di consultazione verificato per ambito. Restano limitazioni su tossicità, dati della cultivar e diritti di riuso. |
| MARCO_EDITOR_UX_V3_READY | Editor del candidato collaudato localmente. Nessuna accettazione personale attribuita a Marco. |

## Tracciabilità

Branch `codex/ripresa-admin-marco-20261214`, base `2d5e10506b5cfc8fa160db3f6ba889d536b0161c`. [Diagnosi e trascrizione iniziali](DIAGNOSI-HIBISCUS-2026-12-14.md). Il candidato e la preview hanno storie diverse.

| Intervento | SHA | Contenuto |
|---|---|---|
| Navigazione conservata | `a4544eb0655fb4630f81757311cb83f0514bfc14` | Menu, permessi, pulsante e archivio |
| Validatore | `2389e45b924b35535489be83baecdb2ea5be4332` e `1e899021baa0334fb90ac8cd72fbc8a24e1af2d1` | Misure, polarità, domande, pertinenza e motivi di controllo |
| Prompt | `d258181ba79a9e09fde466f5596ad595f9785f5d` | Variante C.2 |
| Dossier | `95275600683481b766ce4c0778b1d45f51f8bc67` | Solo laboratorio |
| Interfaccia | `de6f1f2804c3c9b35eb9421dc5bb3f42446dbd5b` | Revisione a campo singolo |
| Test | `948af96f16c5f7c9a2ba61ed83af294fba945b6d` | Riproduzione, permessi e browser |

Lovable ha applicato la sola patch fra `71bb6f5592f6516ed145fe46394f4f1bba219ae5` e `6c2809c336e949649e5b0376869d7fab51ca003b`. Il primo è il parent diretto del secondo. Git conferma 4 file, +103/−57 righe. Nessuna differenza in `src/adminv2` fra preview e navigazione originale. Blob auth invariato `a18aa5cbf743fb8e4584f3a8a851e77edc15eec2`. Lovable ha indicato 1,8 crediti per l’operazione di sviluppo. Nessuna generazione Gemini dell’app, scrittura sul prodotto reale, modifica di ruoli o quote, scrittura Shopify, migrazione, Publish o deploy Edge.

- **Solo preview**, sotto `src/adminv2/` rispetto alla HEAD precedente, `components/AdminShell.tsx`, `lib/flags.ts`, `pages/MarcoDraftsPage.tsx`, `pages/ProductsPage.tsx`.
- **Solo candidato**, sotto `src/adminv2/`, `components/MarcoBotanicalEditor.tsx`, `components/MarcoFieldReview.tsx`, `components/SourceWarningReview.tsx`, `pages/ProductDetailPage.tsx`.
- **Backend candidato**, sotto `supabase/functions/`, `_shared/admin-ai-evidence.ts`, `_shared/marco-sheet.ts`, `product-admin-ai/marco-sheet.ts`. Il tipo facoltativo di classificazione degli avvisi è condiviso col frontend.
- **Laboratorio** in `scripts/browser/{marco-botanico,workflow-guided}.spec.ts`, `scripts/tests/woodbridge-diagnostic.test.ts`, `scripts/tests/marco-prompt-c-uat_test.ts` e [dossier locale](../../../scripts/offline/editor-qualita/botanical-context.ts).

## Archivio e permessi

Il server richiede editor, grant catalogo attivo, edit su description e scritture interne abilitate. Il flag server dell’editor resta vincolante. Il predicato client usa il contesto restituito dal server e il flag di rilascio. Il titolare risulta Admin **ed** Editor con grant attivo, edit, description e drafts, verificati con una SELECT di soli booleani. Admin da solo non basta. Nessun permesso aggiunto. Per le bozze private valgono anche abilitazione e proprietà della bozza.

La lista ordina per modifica decrescente. Nome e stato filtrano solo i 30 elementi della pagina corrente. Non sono disponibili ricerca globale, SKU, data di modifica o stato Shopify nel risultato di marco_list. Il collegamento riapre il prodotto con `?botanica=1` oppure la nuova bozza privata con `?bozza=<id>`.

## Woodbridge prima e dopo

Stessa [fixture](../../../scripts/tests/fixtures/woodbridge-2026-12-14.json), immutata. Prima riprodotta con i tre test del commit di base, poi con il nuovo validatore. Non si tratta di una seconda risposta del modello.

| Controllo | Prima | Candidato |
|---|---:|---:|
| Frammenti ammessi su 18 | 17 | 18 |
| Falso conflitto vaso 24 cm e altezza commerciale circa 50 cm | 1 | 0 |
| Avviso globale Woodbridge | 1 ripetuto in 24 schede | 0. Un conflitto sintetico duplicato appare una sola volta |
| Polarità spuria della fonte 15 su irrigazione e concimazione | presente | assente |
| Domande neutre segnalate | 3 | 0 |
| Risposte FAQ ancora da controllare | 3 | 3 |
| Con riscontro / da verificare / mancanti | 1 / 16 / 7 | 1 / 16 / 7 |
| Titolo, descrizione, espressioni chiave, slug | 61, 160, 6, 28 | originali conservati, titolo e parole chiave da correggere |

Misure convertite in millimetri, con organo, asse, fase e condizione di crescita. Intervalli disgiunti sulle stesse coordinate restano conflitti. Le negazioni terminano ai confini della proposizione, anche ai due punti. Le FAQ vengono divise in coppie. Le domande neutre riconosciute non diventano affermazioni, mentre i presupposti, le risposte e i temi sensibili restano sotto controllo. Le regole linguistiche sono euristiche e possono richiedere revisione umana. La rusticità non prova la provenienza. La valutazione di pertinenza segnala il testo improprio in Origine e habitat.

Il sistema distingue conflitti globali, fonti insufficienti, pertinenza, riformulazioni, formato e controlli sensibili. Lo stato descrive la proposta originale, senza certificare il testo modificato. La validazione conserva tutti i 24 originali e gli indici citati. L’operatore resta responsabile delle correzioni, della verifica delle fonti e della revisione esplicita.

## Prompt C.2 e capienza

[Codice con C.1 e C.2](../../../supabase/functions/product-admin-ai/marco-sheet.ts). Conservato il prompt base B. C.1 chiedeva 350–500 parole nella sola descrizione lunga quando possibile. C.2 assegna indicativamente 450–550 parole complessive e 100–140 alla lunga. Priorità ai fatti distinti e alle coppie FAQ complete. Mancanze esplicite con testo e indici vuoti. SEO entro 60/160 caratteri, massimo cinque espressioni distinte e slug ASCII solo suggerito. Identificativi, prezzo, stock e formati commerciali protetti restano fuori dai suggerimenti.

`promptRevision` restituisce B o C.2 per la richiesta corrente. Il formato persistito `online-garden-marco@1` resta compatibile e non attesta la variante usata da vecchie bozze. Il selettore rimane `MARCO_EDITOR_PROMPT=C`. Verificare anche l’eventuale override UAT prima del rilascio. Modello atteso `google/gemini-3-flash-preview`, massimo 2.000 token di uscita. Una sola richiesta per azione. Nessun recupero automatico in caso di troncamento.

Il JSON storico ricostruito pesa 5.271 byte per 1.407 token di uscita registrati. Il test di carico riempie le sezioni con parole ripetute per misurare soltanto la dimensione. A parità di densità ipotetica la scheda compatta da 4.667 byte vale circa 1.246 token e quella ricca da 8.585 circa 2.292. **Il limite può essere superato.** La stima proporzionale non sostituisce il tokenizer Gemini e non valuta la qualità. La riserva preventiva sulla fixture passa da 16.246 a 17.616 unità per C.2, distinta dal consumo consuntivo. Ricalcolarla dopo ogni cambiamento degli appunti.

## Dossier Woodbridge e futura biblioteca

Il progetto dispone di appunti manuali, testi di catalogo selezionati, frammentazione con indici stabili, esclusioni, citazioni ed evidenze salvate. Il gateway osservato invia appunti e schema di risposta senza strumenti di ricerca web. Nessuna ricerca botanica automatica è stata aggiunta. Il dossier locale del 14 dicembre 2026 contiene 16 voci, di cui 12 consultabili per la revisione e 4 trattenute. Sono riferimenti tecnici per controllo umano.

| Campo | Ambito e riscontro |
|---|---|
| Famiglia e origine | Specie accettata Hibiscus syriacus L., Malvaceae, Cina meridionale e Taiwan, bioma prevalentemente temperato. [POWO 2026, Royal Botanic Gardens, Kew](https://powo.science.kew.org/taxon/560890-1), [attribuzione POWO](https://powo.science.kew.org/cite-us). Nessuna conclusione sulla provenienza del lotto. |
| Misure massime e fiore | La [RHS per Woodbridge](https://www.rhs.org.uk/plants/91031/hibiscus-syriacus-woodbridge/details) indica un intervallo di 1,5–2,5 m sia per altezza sia per espansione. Fiore fino a 10 cm di larghezza. Condizioni di riferimento britanniche. |
| Malattie e parassiti | [RHS per la cultivar](https://www.rhs.org.uk/plants/91031/hibiscus-syriacus-woodbridge/details) menziona possibile oidio, raramente armillaria e, in serra, possibili afidi, cocciniglie e mosche bianche. Nessun trattamento proposto. |
| Periodo di potatura | La [scheda RHS](https://www.rhs.org.uk/plants/91031/hibiscus-syriacus-woodbridge/details) assegna il gruppo 1. La [guida del gruppo](https://www.rhs.org.uk/plants/types/trees/trees-shrubs-light-pruning) suggerisce interventi leggeri se necessari fra fine inverno e inizio primavera. Confermare le condizioni locali. |
| Frutto e insetti | [NC State Extension](https://plants.ces.ncsu.edu/plants/hibiscus-syriacus/) descrive per la specie capsule deiscenti a cinque valve e visite di api e farfalle. Evitare garanzie di fruttificazione o attrattività della specifica cultivar. |
| Tossicità | La [lista ASPCA per cani](https://www.aspca.org/pet-care/animal-poison-control/dogs-plant-list) comprende la specie fra quelle non tossiche per cani. Campo escluso dalla preparazione automatica. Mancano evidenze specifiche sufficienti per dichiarazioni generali su cultivar, parti della pianta o altri soggetti. |
| Vivaio | Vaso da 24 cm e circa 50 cm alla consegna sono dati del lotto. Il soprannome “Mughetto arboreo” negli appunti resta non verificato. Tutte e tre le voci sono escluse dal contesto botanico verificato. |

Il prototipo conserva identità tassonomica, cultivar, SKU se necessario, proprietà e valore, unità, ambito, origine della fonte, riferimento, attribuzione, data, affidabilità e destinazione d’uso. Separa i valori discordanti e rifiuta il trasferimento fra cultivar diverse. La futura biblioteca potrà versionare i fatti per identità e proprietà, richiedere conferma del vivaio, registrare scadenza, diritti di riuso e responsabile della revisione, quindi fissare per ogni generazione un elenco immutabile di riferimenti. Nessuna tabella creata. Tutte le fonti esterne sono limitate alla consultazione. Nessuna licenza commerciale generale presunta, nessuna immagine o scheda esterna copiata. Prima di ogni import automatico verificare termini di accesso, licenza per singolo dato, attribuzione, eventuali limiti di richiesta e autorizzazione alla trasmissione al gateway.

## Prove e schermate

- Typecheck e build Vite superati. Avvisi non bloccanti su Browserslist, classi Tailwind ambigue e chunk oltre 500 kB.
- Preview `6c2809c` ricostruita da Git, 16/16 test browser con API simulate. Sessione ospitata ferma su **Accesso personale Online Garden**. Nessuna credenziale usata.
- Candidato con rete esclusa nei test logici, 91/91 Node e 7/7 Deno. Il test del corpo di richiesta mantiene la firma B e verifica la firma C.2, modello, limite e singola prenotazione.
- Browser locale con sessioni sintetiche, 20/20 fra editor e trasferimento guidato. Archivio e revisione su 390, 768, 1280 px. Prove di navigazione da tastiera, filtri, decisioni temporanee, conflitto e recupero storico, mancato invio. Catalogo e flusso Shopify simulato 35/35 in modalità classica e 4/4 casi guidati.
- Storefront a 390 e 1440 px con dati intercettati. Home, recensioni, PDP con variante lunga, rapporto 345:361, miniature, zoom, pagamenti, carrello, checkout simulato, footer e cinque percorsi legali. Scorrimento laterale nullo nei controlli.

| Larghezza | Testata e revisione | Campo singolo |
|---|---|---|
| 390 | [Scheda](v3/scheda-390.png) | [Editor](v3/editor-390.png) |
| 768 | [Scheda](v3/scheda-768.png) | [Editor](v3/editor-768.png) |
| 1280 | [Scheda](v3/scheda-1280.png) | [Editor](v3/editor-1280.png) |

Immagini di laboratorio con Yucca e dati simulati. I conteggi nelle immagini non rappresentano Woodbridge. [Archivio desktop](bozze-2026-12-14/bozze-1280.png) e [mobile](bozze-2026-12-14/bozze-390.png).

## Rilascio, collaudo cliente e rollback

- [ ] In preview, accedere come personale autorizzato e verificare menu, Prodotti, ricerca nella pagina corrente, bozza privata e revisione esistente. Riaprire soltanto una scheda di prova concordata.
- [ ] Dopo autorizzazione, rileggere HEAD e integrare selettivamente la UX e i tipi compatibili. Conservare auth, storefront e modifiche concorrenti. Ripetere confronto con l’Edge precedente.
- [ ] Autorizzare separatamente il rilascio di product-admin-ai con i moduli condivisi. Rieseguire i test di regressione dei consumatori del validatore. Verificare la versione runtime C.2, il modello, l’assenza di un override UAT inatteso, quote e capienza. Nessuna migrazione prevista.
- [ ] Prima di **una sola** generazione, il titolare approva i fatti e i diritti di riuso, conferma identità, revisione e disponibilità del budget per il testo finale. Preferire una bozza privata di collaudo separata, senza sovrascrivere Woodbridge. Un solo clic su Genera, nessuna rigenerazione o ripetizione automatica. Registrare esito, token, campi mancanti, citazioni e limiti SEO. Fermarsi in caso di errore o troncamento.
- [ ] Marco verifica originale, modifiche, rifiuto, salvataggio, riapertura, storico, revisione e confronto sullo stesso prodotto di prova. Fermarsi prima dell’invio. [Guida operativa](../../editor-step1/GUIDA-MARCO.md).

**Rollback preview** · Revert selettivo di `6c2809c` sui quattro file, con controllo del diff rispetto a `71bb6f5`. **Rollback frontend V3** · Annullare la sola integrazione di `de6f1f2` preservando navigazione e documenti. **Rollback Edge** · Solo se in futuro distribuito e previa autorizzazione, ripristinare il pacchetto della funzione in uso prima del rilascio, incluse le dipendenze condivise. Per ricostruire il candidato precedente annullare nell’ordine `1e89902`, `d258181`, `2389e45` sul ramo di rilascio, coordinando tipi e test con il frontend. Non annullare revisioni salvate, grant o dati. Nessun rollback operativo necessario oggi.

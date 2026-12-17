## 17 dicembre 2026 · P0 · Prima compilazione delle FAQ

Nella scheda catalogo un valore FAQ assente può convivere con «Puoi modificare qui» e **Modifica FAQ**. Il comando apre **Aggiungi FAQ**. Nella vista V4 la revisione privata compare come **Da sincronizzare** finché il confronto rileva una modifica idonea. La dicitura «Nessun valore» nel confronto riguarda il valore Shopify.

Nel riepilogo l’operatore vede la revisione, le coppie, la destinazione e l’eventuale avviso botanico. Per le FAQ della bozza con avviso, anche «Seleziona tutti» lascia la conferma disabilitata fino alla verifica esplicita delle fonti. Deselezionare FAQ permette di lavorare sui restanti campi idonei. Nessun cambio alla PDP. L’accordion appare in presenza di coppie valide. [Prove Admin e PDP a 390 e 1280 px](../release/editor-botanico-marco/HOTFIX-FAQ-2026-12-17.md).

## 17 dicembre 2026 · P0 · Autonomia Editor e sincronizzazione Shopify

La vista V4 ordinaria espone **Aggiorna Shopify** all’Editor abilitato. In produzione la [Gaura Lindheimeri Siskiyou · OG_111433](https://onlinegarden.it/admin/products/472eb9de-14dc-4163-99f2-068c98397159) ha mostrato 16 campi confrontabili nella sessione del titolare. Stesso perimetro di 16 campi nel calcolo con i grant Editor. Le azioni per prezzi, inventario, varianti e ruoli restano fuori da questo flusso.

Distinguere il comando di apertura del riepilogo dalla conferma finale. La prima azione dipende da salvataggio, proposte non vuote, modifiche del catalogo, avvisi, identità verificata e campi idonei. La seconda richiede una selezione esplicita e, quando prevista, la conferma editoriale di chi opera. Conservare queste protezioni. L’anomalia iniziale non è stata riprodotta nella sessione di Marco. Nessun cambio grafico o di autorizzazione. [Verbale P0](../release/editor-botanico-marco/HOTFIX-V4-SALVATAGGIO-SYNC-2026-12-15.md).

## 16 dicembre 2026 · OG-TODO-01 · Colori della pianta

**MARCO_OPERATIONAL · Rilascio tecnico completato il 16 dicembre 2026.** [Admin V4](https://onlinegarden.it/admin/products) e [filtro Colore](https://onlinegarden.it/collections/all) attivi. Edge `product-admin-api` da `9f6a3a2`, migrazione 0034 e frontend pubblicato [`9f3ca62`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/9f3ca6211e62f1f4195d82caa5cb6f0c27610024). Titolare con 25 chiavi, Marco con 30. Collaudo reale del titolare su Woodbridge da 24 cm con due ricevute Shopify verificate. Consumo agente Lovable di 3,0 crediti. Accettazione formale distinta dal rilascio. [Verbale, verifiche e rollback](../release/og-todo-01/README.md).

Il controllo in produzione conferma due gruppi attivi da 11 colori, selezione multipla, salvataggio separato e stato «Verificato su Shopify» per entrambi i campi. Nel catalogo il conteggio considera ciascun prodotto una volta anche se corrispondono più colori. Nessuna ulteriore modifica grafica. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

[Verbale storico dell’import in attesa di autorizzazione](https://github.com/Rosin355/your-e-commerce-blueprint/blob/f801be92414ecf48097b8cc437b71b9336f14bd7/docs/editor-step1/DESIGNER.md). Il mandato definitivo del titolare ha superato quel blocco.

### Cronologia precedente al nuovo mandato del titolare

**Preflight del 16 dicembre, 14:34 UTC · BLOCKED.** Versione Edge e ripristino selettivo non verificabili. Anteprima invariata su `f0c8298` e nessun cambio dei permessi. La sola lettura resta attesa. [Verbale](../release/og-todo-01/README.md).

**Aggiornamento operativo** · Il candidato backend [`648ab48`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/648ab48970cd237fe18bd53b8a480e1a0ec2fbab) riutilizza interfaccia, pulsanti e ricevute esistenti. Versione 0 per il primo valore, approvazione manuale interna dopo conferma e invio distinto. L’impronta remota resta opaca al frontend. Non ricostruirla nel browser. Nessun invio disponibile in caso di identità incerta, lock o dato fuori palette. Il backend non è stato distribuito.

[Preview `f0c8298`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/f0c829891b3a1427d2cbe36697c9a64e1009a0c8) · [Verbale con viste desktop e mobile](../release/og-todo-01/README.md). Candidato in preview, produzione ferma a `8ca62a1`.

La sezione **Colori della pianta** usa due gruppi di checkbox native con nome, pallino, spunta a contrasto e focus da tastiera. La palette condivisa è Bianco, Rosa, Rosso, Viola, Blu, Giallo, Arancione, Verde, Bordeaux, Argento e Crema. La sola lettura indica il motivo. Restano distinti i valori nell’Admin e su Shopify. Riepilogo, avanzamento e ricevute V4 sono riutilizzati.

Il catalogo presenta solo colori disponibili o già selezionati con conteggio per prodotto. In mobile la scelta si conferma con **Applica**. Le categorie mostrano i colori disponibili al termine della lettura delle pagine. Nessuna modifica alle varianti o alla PDP. Il percorso autorizzato è simulato finché non si abilitano i due campi. Biblioteca botanica rinviata.

## 16 dicembre 2026 · Rifinitura Admin V4 in produzione

Revisione pubblicata [`8ca62a16807abcba5bc264f2624419d87e9c2b55`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55). Il riferimento per il rollback è la produzione [`0c8c8c9`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0). L’accettazione finale di Marco resta aperta. **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**.

**ADMIN_V4_SYNC_PROGRESS_LIVE · ADMIN_V4_VISUAL_STATES_LIVE · ADMIN_V4_AI_PREPARATION_LIVE**

[Sorgenti e test `3784f01`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/3784f018e895013f2036d2923ce68bb0295dfc8e) · [Preview `8ca62a1`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55) · [Confronta le 17 schermate](../release/editor-botanico-marco/ADMIN-V4-AI-PRODUCT-WORKSPACE.md)

- Quattro fasi su una riga desktop e due colonne compatte su mobile. Cerchio neutro per una fase da completare, blu per il lavoro in corso, verde per l’esito verificato e ambra per l’attenzione. Icone Lucide e testo sempre insieme.
- Le nove sezioni distinguono contenuti del catalogo, proposte e decisioni da revisionare, modifiche locali, bozza persistita, invio pendente e verifica Shopify. La fase di revisione richiede uno stato editoriale salvato e nessuna modifica o decisione bloccante. La verifica del nome e delle fonti resta separata.
- Preparazione aperta quando necessaria. Nome modificabile, selezione rapida e conferma con conteggio precedono l’elenco. Il focus passa all’azione AI dopo la conferma. Il percorso manuale resta accessibile.
- La barra Shopify usa `role="progressbar"`, totale e valore verificato. Il riepilogo resta disponibile fino alla chiusura. Animazioni leggere solo se il dispositivo consente il movimento.
- Tre passaggi di verifica visiva a 390 e 1280 px. La conferma è stata spostata sopra gli appunti facoltativi. Durante la revisione manuale la generazione facoltativa indica **Non avviata**. Nessun altro rilievo materiale al controllo conclusivo. Il controllo statico di finitura riporta zero errori e quattro avvisi sui simboli AI già in uso e sullo stato vuoto della pagina prodotto.

## Storico del 16 dicembre · Hotfix V4 in preview

La barra azioni, le nove sezioni e lo stile della scheda restano invariati. **Salva bozza** conferma la persistenza interna senza indicare che un articolo attivo sia fuori vendita. L’avviso di uscita distingue le proposte temporanee dai testi salvati. Il browser può mostrare un avviso generico alla chiusura della scheda.

**Aggiorna Shopify** apre il riepilogo nella stessa pagina. Nessuna preselezione. Il confronto include valori attuali e proposti, eventuale conferma editoriale e ricevute per campo. Il trasferimento manuale resta facoltativo. [Guida Marco](GUIDA-MARCO.md) · [Verbale dell’hotfix](../release/editor-botanico-marco/HOTFIX-V4-SALVATAGGIO-SYNC-2026-12-15.md).

## 15 dicembre 2026 · Scheda prodotto unificata V4

**ADMIN_V4_LIVE · EDGE_C2_LIVE** · Lovable ha pubblicato `0c8c8c9`. Il frontend è identico alla preview approvata `9595698`. Il bundle pubblico è `index-Cc9HQR3b.js`. La conferma di Lovable Cloud del 15 dicembre 2026 alle 12:01:38 UTC completa il rilascio infrastrutturale di C.2. L’interfaccia resta invariata.

La [scheda prodotto](https://onlinegarden.it/admin/products) presenta foto e identità, un’azione AI principale, la barra delle azioni in alto durante lo scorrimento e nove sezioni richiudibili. Font, colori, pulsanti e icone della libreria Admin sono rimasti quelli esistenti. La selezione delle proposte è esplicita, distinta dalla selezione per Shopify. L’editor V3 rimane accessibile dai collegamenti precedenti.

Verifiche locali a 390, 768, 1280 e 1440 px, tastiera e contenimento orizzontale. In preview autenticata controllati archivio, SKU, foto, stato e storico. Confermati in preview il diametro strutturato nelle fonti, «Vaso 24 cm» accanto allo SKU, nove sezioni e zero pixel di sforamento alle quattro larghezze. Il titolare ha confermato il percorso reale della descrizione breve il 15 dicembre. Nessuna accettazione formale di Marco per V4.

[Schermate e stato del rilascio](../release/editor-botanico-marco/ADMIN-V4-AI-PRODUCT-WORKSPACE.md) · [Guida operativa](GUIDA-MARCO.md)

## 14 dicembre 2026 · Admin V3 in produzione

**ADMIN_V3_LIVE · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

Il titolare ha collaudato e approvato layout, menu **Bozze salvate**, archivio, navigazione tra campi e organizzazione della scheda botanica. Lovable ha pubblicato `59d7096`. Verificati nell’Admin pubblico archivio, apertura della revisione 2, storico e ritorno al prodotto. Per distinguere le due voci Woodbridge usare l’identità del prodotto e lo SKU `OG_124436-02`. La scheda botanica indica **Formato non disponibile**. Verificare il vaso da 24 cm nella scheda catalogo.

L’editor è compatibile con le risposte precedenti. Il pulsante AI abilitato indica che l’interfaccia consente l’azione. Il profilo C.2 resta da distribuire e verificare. Nessuna modifica grafica richiesta. Restano aperti il collaudo personale di Marco e la prova Shopify del titolare. [Procedura operativa](GUIDA-MARCO.md) · [Verbale](../release/editor-botanico-marco/ADMIN-UX-AI-V3.md).

## Storico · 14 dicembre 2026 · Editor V3 integrato nella preview

Lovable conferma `59d7096d7ea13cc4195a3e6b2246fc446eb5779e` sulla base `6c2809c`. Solo quattro file di interfaccia. Archivio, autenticazione, permessi, tema e storefront sono rimasti invariati. [Prove e schermate](../release/editor-botanico-marco/ADMIN-UX-AI-V3.md#prove-e-schermate) su copie locali, senza consumo AI. UAT personale aperta.

Il frontend mostra **Verifica del campo** in assenza della classificazione V2, con motivazione e frase originale. Con il candidato C.2 usa il motivo specifico. L’avviso globale resta unico. Un avviso di formato non evidenzia l’intero testo come errore botanico. Le decisioni sono temporanee. Dopo il salvataggio delle modifiche accettate restano testo originale, indici e fonti. La presenza del nuovo editor non identifica il prompt in uso.

- Controllare i filtri, la leggibilità delle fonti, **Accetta campo**, **Rifiuta proposta** e l’uscita con modifiche pendenti. A 390 e 768 px verificare precedente/successivo, a 1280 px la lista laterale.
- Ripristino selettivo provato su indice temporaneo. Annullare la sola patch `59d7096` se necessario. [Procedura privata per il collaudo](GUIDA-MARCO.md). Nessuna nuova ricerca automatica o modifica di layout richiesta.

## Caratteristiche della revisione V3

- Testata con foto se già disponibile, SKU, formato, stato e revisione. Nessuna lettura aggiuntiva del catalogo per recuperare fotografie o varianti.
- Un solo campo visibile. Elenco laterale da 1024 px, selettore e controlli precedente/successivo sotto tale soglia. Salvataggio in basso su telefono e in alto da 640 px.
- Un solo riepilogo delle fonti. Gli avvisi locali evidenziano le frasi interessate. I codici interni mantengono etichette italiane. Conteggi di supporto separati dalle decisioni di sessione.
- Verificati 390, 768 e 1280 px con dati simulati. [Immagini e controlli per accettazione](../release/editor-botanico-marco/ADMIN-UX-AI-V3.md#prove-e-schermate).

## 14 dicembre 2026 · Archivio implementato e revisione proposta

**Nel candidato** la voce con FilePenLine segue Prodotti nel menu Admin. Il pulsante secondario in Prodotti e la voce attiva dell’archivio portano alla stessa rotta. Il controllo a 390, 768 e 1280 px copre tastiera, ritorni, stato e numero di revisione. [Schermate e criteri](../release/editor-botanico-marco/DIAGNOSI-HIBISCUS-2026-12-14.md#navigazione-implementata-nel-candidato).

**Proposta iniziale, ora implementata nel candidato** · Revisione a campo singolo con elenco laterale su desktop e selettore su mobile. Separare le decisioni umane dalle valutazioni delle fonti. Mostrare una sola volta l’avviso globale e associare ogni rilievo locale alla frase interessata. Conservare il valore in bozza, la proposta modificabile, i dettagli richiudibili e la conferma prima di rigenerare. [Proposta UX e accettazione](../release/editor-botanico-marco/DIAGNOSI-HIBISCUS-2026-12-14.md#proposta-ux-da-approvare).

## Preview Admin Marco 71bb6f55 · 14 dicembre 2026

La preview integra gli undici file Admin del candidato. Nel collaudo con fixture a 390 e 1280 px il percorso torna allo stesso prodotto e conserva la selezione vuota nel confronto Shopify. Storefront verificato a 390, 768, 1280 e 1440 px. Per l’accettazione annotare nella sessione personale i comandi effettivamente visibili, il campo scelto e il mantenimento della bozza dopo un conflitto. [Verbale di integrazione](../release/editor-botanico-marco/RIPRESA-2026-12-14.md#integrazione-in-preview-lovable--14-dicembre-2026).

## Admin Marco · candidato del 14 dicembre 2026

La guida contestuale riprende i componenti UX V2. Verificare a 390 e 1280 px la lettura del prossimo passo, la distinzione tra originale, proposta e valore salvato e la navigazione da una revisione pronta allo stesso prodotto. Nel confronto Shopify le caselle iniziano vuote. Dopo un errore di creazione DRAFT l’operatore deve poter identificare l’operazione salvata e il percorso di recupero. Il collaudo sintetico è documentato insieme alle prove pubbliche alle quattro larghezze. [Matrice ed esiti](../release/editor-botanico-marco/RIPRESA-2026-12-14.md).

## Mega-menu pubblico · 11 dicembre 2026

Ogni pannello mostra esclusivamente la categoria selezionata oppure le sue sottocategorie dirette. Nessuna categoria estranea viene aggiunta per riempire la griglia.

Le fotografie originali sono 416 × 260 px, in rapporto 8:5. Su desktop i pannelli brevi restano allineati a sinistra con la stessa larghezza di card di Esterno. Il titolo apre la madre. Nel menu mobile il collegamento alla madre dei gruppi con figli è testuale. [Confronti ai tre viewport](../release/navbar-footer/README.md#schermate-comparative-locali).

## Percorso guidato e leggibilità PDP · dicembre 2026

La guida contestuale deriva da modifiche locali, proposte aperte, revisione e autorizzazioni esistenti. Fonti e avvisi si aprono da tastiera senza perdere il testo in lavorazione. Toast e Island restano quelli condivisi. La sola `.pdp-description` ha colonna massima di 72ch, interlinea 1,75, gerarchia dei titoli e spaziatura delle liste: galleria, prezzo, varianti, calendario, CTA e checkout non cambiano. [Prove e limiti](../release/editor-botanico-marco/WORKFLOW-GUIDATO.md).

## Verifica delle sei destinazioni editoriali

Confrontare Dalia e Yucca a 390 e 1280 px. Una, tre o più coppie verificate devono mantenere ordine e testo nelle Specifiche rapide. Origini, approfondimento botanico e cura hanno destinazioni indipendenti. Il testo sintetico di cura alimenta l’accordion e Curiosità usa il blocco dedicato. Una scheda può omettere uno qualsiasi di questi contenuti. Controllare separatamente i mesi della Dalia e quelli della Yucca, il grassetto e i paragrafi della descrizione, le FAQ e i benefici. [Dati e criteri UAT](../release/editor-botanico-marco/PARITA-DALIA.md)

## Parità visiva delle schede prodotto

I blocchi dipendono da metafield distinti. Verifica le due fixture con gli stessi componenti pubblici. Per la Dalia attese barre giugno–ottobre e marzo–maggio; per la Yucca restano le liste dei mesi esistenti. Istruzioni qualitative di potatura sono leggibili accanto alla riga. I blocchi privi di dati restano assenti. [Matrice, prove e rollback](../release/editor-botanico-marco/PARITA-DALIA.md)

## Editor botanico di Marco · candidato del 30 novembre

Il flusso usa una colonna e tre azioni riconoscibili. Dopo la generazione la prima lettura riguarda la pianta. Nome e appunti si riaprono a richiesta. Nel testo ogni titolo ha la propria modifica; il collegamento **Vai al salvataggio** evita di attraversare tutte le sezioni. Verificare con Marco sul suo dispositivo lettura, navigazione da tastiera, correzione di una frase, comprensione dell’avviso e riapertura. Le immagini provengono da Chromium con dati sintetici. [Desktop](../release/editor-botanico-marco/anteprima-desktop.png) · [Telefono](../release/editor-botanico-marco/anteprima-mobile.png) · [Guida di Marco](GUIDA-MARCO.md)

### Verbali precedenti

# Step 1 — UX di verifica

## Stato operativo · 28 novembre 2026

La V3 iniziale è visibile nell'anteprima autenticata, non sul frontend pubblico. Conservare l'interfaccia esistente: nessun nuovo sviluppo esplorativo. Le 254 parole, il confronto e la riapertura completa sono evidenze della fixture già collaudata, non una generazione reale corrente. Approvazione, bozza interna e DRAFT Shopify rimangono stati distinti. Curiosità autonoma non persistibile con i grant live attuali. Archivio clienti e Admin globale Marco non ancora rilasciati; non presentarli come disponibili. [Rapporto unico e UAT successiva](../release/CONSEGNA-FINALE-2026-11-28.md), PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

## V3 · Anteprima cliente

Il primo schermo contiene nome, fonte e generazione. Nel risultato si leggono insieme la quota di fatti coperti e i problemi aperti. Le azioni di sezione sono **Modifica** e **Modifica con AI**. Il confronto prima/dopo richiede una scelta esplicita. Su tablet i controlli vanno a capo e il testo resta in una colonna. Conservare i componenti pubblici di titolo, breve, descrizione, punti elenco, curiosità e FAQ. Le differenze della galleria e dei contenuti commerciali sono indicate accanto all’anteprima. [Catture su tablet](../release/ai-editor-v3/README.md)

## Candidato per Marco · 25 novembre 2026

Nel percorso principale contano i contenuti e l’esito dell’operazione. La vista raccoglie nome, foto, prezzi/formati, testi, SEO e tag. Il pannello tecnico è chiuso alla prima apertura. Nella proposta editoriale, confrontare valore attuale, suggerimento, origine ed eventuali dati mancanti. Verde per preparare/salvare, blu per Shopify, ambra per i controlli, grigio per annullare, rosso per errori ed eliminazione. L’azione distruttiva mostra l’effetto e richiede la digitazione esatta. Verificare con Marco la comprensione delle diciture «Solo Admin», «Admin e Shopify», «Fuori vendita» e «esito da riconciliare». Restano aperti Safari desktop e iPhone. [Collaudo e ricevute](../release/ADMIN-V2-CONSEGNA-MARCO-2026-11-25.md)

## Passaggio al collaudo con Marco · 20 novembre 2026

Sono online il riepilogo della creazione, i campi modificabili segnalati, la descrizione formattata, gli stati di vendita e le azioni distinte di scrittura assistita. La prova Admin ha mostrato «Bozza interna non inviata · fuori vendita» accanto ai dati della lavanda. Ricerca categorie, prezzi per formato, sezioni facoltative e confronto delle proposte sono coperti dai test del candidato.

**Osservazione con Marco.** Chiedergli di trovare i 10,00 EUR, spiegare se la lavanda è acquistabile e cambiare una parola per poi annullare. Lasciargli scegliere i comandi e annotare dove ha bisogno di una spiegazione. Sul dispositivo che usa davvero verificare leggibilità, foto, avvisi e raggiungibilità dei pulsanti. Dopo la sessione valutare come miglioramenti facoltativi solo le etichette o l’ordine dei comandi che gli hanno creato difficoltà. [Checklist di accettazione](CHECKLIST.md)

**Cronologia.** Le note successive descrivono le verifiche alle rispettive date. Le istruzioni che indicano ancora da eseguire merge, deploy o pubblicazione sono superate.

---

## Comportamento del candidato del 20 novembre 2026

Aprendo la scheda, l’operatore trova lo stato di vendita, poi il riepilogo in sola lettura registrato alla creazione e i campi correnti. «Record interno» identifica la scheda Admin. Per una bozza locale senza collegamento il testo è «Bozza interna non inviata · fuori vendita». Un dato Shopify mancante lascia visibile «Visibilità e disponibilità sul sito da verificare». Il canale conferma se almeno un formato è acquistabile. Un prodotto fuori elenco viene indicato come consultabile tramite link.

| Momento | Indicazione per Marco |
| --- | --- |
| Scrivere | «Puoi modificare qui» identifica i campi consentiti. Il comando di salvataggio riguarda la bozza interna. Azioni Shopify e metadati tecnici si aprono separatamente. |
| Usare l’AI | La compilazione da fatti confermati richiede la verifica dell’operatore. Il miglioramento di testo esistente mostra originale e proposta affiancati su desktop e in sequenza su mobile. «Modifica proposta», «Scarta» e «Applica alla bozza» restano espliciti. |
| Recuperare da un errore | In caso di lettura pending fallita, Marco può riprovare il recupero o lavorare manualmente. Le proposte obsolete non sono applicabili. |
| Inserire dati | La ricerca categorie mostra i nomi e le selezioni. Ogni formato distingue SKU, prezzo di vendita e prezzo precedente. Botanica/FAQ e SEO si aprono su richiesta. |
| Controllare immagini e anteprima | Il testo distingue disponibilità del file in libreria, associazione alla bozza e rimozione locale. La foto dispone di miniatura e ALT. Il riepilogo espone campi mancanti e rende il testo formattato in sicurezza. |

Le regressioni responsive sono coperte a 390 e 1280 px. Restano due verifiche umane: comprensione autonoma di «Applica alla bozza» e dello stato fuori vendita, poi navigazione con tastiera e tecnologia assistiva sul dispositivo effettivo. [Checklist](CHECKLIST.md)

---

## Cronologia precedente alla correzione del 20 novembre

## Percorso A — aggiornamento 18 novembre 2026

Preparazione tecnica mantiene editor/AI e UX della PR; conflitto dipendenze risolto senza riscrivere componenti. Il database potrà essere aggiornato in un unico batch canonico 0016/0017 con futura 0018 tecnica, solo dopo autorizzazione. Test sintetici non sono collaudo Marco; funzionalità non dichiarate live. [Esiti tecnici e limiti](ATTIVAZIONE-STEP1C.md). Nessuna variazione del comportamento visibile o dei permessi in produzione.

## Stato attivazione — 18 novembre 2026

**BLOCKED sulla preparazione della migrazione unica**, senza cambiamenti UX: non è dimostrata la corrispondenza della registrazione nativa Lovable con il journal del repository. [Evidenza tecnica](ATTIVAZIONE-STEP1C.md). Editor e assistenza AI rimangono sviluppati ma non distribuiti/consegnati; nessuna nuova prova operativa o modifica del sito. Il collaudo personale resta successivo alle autorizzazioni distinte.

Implementata nell'editor esistente, non pubblicata. Stato complessivo PARZIALE/BLOCCATO per il collaudo live; [limiti tecnici](DEVELOPER.md).

Descrizione: area visuale con toolbar e link etichettato; nessun HTML. Contenuto non rappresentabile senza perdita: avviso e conservazione dell'originale, senza conversione automatica. Editor bloccato non equivale a contenuto vuoto.

Card: azione Modifica in alto, testo Modificabile/In modifica, Bozza interna al posto di Solo Admin. Salva bozza cambia solo il locale; Aggiorna sul sito richiede conferma. Annulla non scrive. Confronti chiusi sotto Dettagli e confronto. Descrizioni alternative indicano che aggiornano lo stesso testo Shopify.

Liste: Punti di forza, Caratteristiche principali, Altri punti utili; una voce per riga, aggiunta/rimozione e su/giù utilizzabili da tastiera. Nessun JSON. Mancata autorizzazione deve produrre una spiegazione, non un pulsante che sembra rotto.

Formati: scelta iniziale Un solo formato/Più formati, esempi esplicativi non precompilati, SKU proposti solo per nuove varianti. Prezzi in euro con virgola, prezzo precedente facoltativo; nessun valore inventato. AI non è necessaria per comprendere il modulo.

Proposta AI: richiesta volontaria, valore corrente e proposta, modifica/scarto/applicazione confermata. Applicare non aggiorna il sito. Su campi vuoti e nuove bozze è presente “Aiutami a compilare”: fatti verificati per riga, conferma non preselezionata, richiesta volontaria, proposta modificabile, Scarta/Applica alla compilazione. Modificare i fatti invalida conferma e proposta; senza dati sufficienti spiegazione e manuale. Il modello organizza soltanto le frasi confermate, senza nuovi claim. Applicare non salva, sincronizza o pubblica.

Test Chromium a 1280 e 390 pixel e tastiera nel percorso sintetico; nessuna certificazione completa WCAG, Safari, screen reader o sessione reale. Prima dell'accettazione: verificare focus, lettura dei messaggi, target touch, descrizioni legacy complesse e contrasto nella sessione autorizzata.

Step 1A: verificato offline; GO al preflight in lettura dopo CI verde, nessuna disponibilità live attestata. Nuovo test browser: campo vuoto e nuova bozza, input insufficiente senza invocazione del provider simulato, scarto, revisione e applicazione visuale.

## Step 1C-1 — caratteristiche e conferma singolo campo

Conservare editor a voci e riordino. Per i tre elenchi separare Salva bozza da Aggiorna sul sito: niente azione combinata mentre si modifica. Solo la versione salvata può essere inviata, dopo dialogo di conferma e approvazione server nuova. La proposta AI non comporta sync. La UI segue le capability per campo del server: se baseline/definizione/tipo non sono verificabili nasconde l’azione e mostra un messaggio accessibile di blocco. Esito incerto: stop e richiesta di verifica, mai invito a riprovare alla cieca. Non comunicare disponibilità live prima del collaudo.

## Step 1C-2 — formato multilinea senza conversioni silenziose

key_features e special_bullets conservano l’editor a voci; la serializzazione a righe avviene solo sul server. Una voce non può contenere una nuova riga in questo formato. Mostrare blocco comprensibile per valori legacy ambigui e preservare l’originale; niente rimozione automatica di righe/spazi. key_benefits resta bloccato sul negozio finché non è approvata una definizione compatibile. Nessuna modifica al parser o al layout storefront. Versione non distribuita: non comunicare disponibilità live.

## Step 1C-3 — posizione futura «Punti di forza»

Il sito attuale ha gia «Cosa lo rende speciale» e «Caratteristiche principali». `key_benefits` NON e renderizzato: l'aggiunta della sola definizione Shopify non compare in PDP. Prima di approvare una terza sezione, validare contenuto, ordine e gerarchia nel layout mobile/desktop; mostrare Punti di forza solo se vi sono voci, senza riempitivi, duplicati o modifiche alle sezioni attuali. La proposta completa e in [SHOPIFY-KEY-BENEFITS-DEFINITION.md](SHOPIFY-KEY-BENEFITS-DEFINITION.md). Nessun design/prodotto live modificato; decisione UX ancora aperta.

## Step 1C-3 — Punti di forza nella PDP

Nuovo accordion Punti di forza accanto a Caratteristiche principali, stesso stile; presente soltanto quando keyBenefits contiene voci valide proprie. Parte chiuso, senza cambiare l’apertura iniziale delle sezioni esistenti. Nasconde solo nel nuovo blocco le voci identiche già visibili in Cosa lo rende speciale/Caratteristiche principali; se restano zero voci, niente titolo o spazio vuoto. Nessuna sostituzione, riordinamento o variazione dei consumer precedenti. Valori incompatibili o ambigui non sono normalizzati né mostrati come JSON.

Prove su PDP sintetica desktop 1280/mobile 390 con campo presente/assente/vuoto/tutto duplicato; ordine, caratteri e sezioni precedenti verificati. Il confronto semantico dei testi resta revisione editoriale umana: nessuna AI o deduplicazione automatica semantica. Codice non pubblicato, definizione Shopify ancora mancante.

## UX test live del 19 novembre 2026 — priorita' cliente Marco

Consulta [BACKLOG-UX-MARCO.md](BACKLOG-UX-MARCO.md) per priorita', prove e criteri di accettazione. In particolare: modalita' semplice con campi modificabili evidenziati, descrizione rich text senza HTML visibile, anteprima completa, categorie ricercabili senza slug, botanica organizzata in sezioni progressive, indicatore inequivocabile bozza locale vs negozio online. Non progettare un'interfaccia che nasconde la mancanza del prezzo nella scheda salvata: esporre la fonte dei dati e lo stato di persistenza.

## Scheda Editor · candidato del 25 novembre

Il merge della PR #74 è visibile nell’editor Lovable. Per la prova con Marco, osservare se distingue il salvataggio interno dall’invio del singolo campo e se comprende perché un’azione di galleria o di formato è indisponibile. Verificare anche che riesca a raggiungere da tastiera la descrizione estesa partendo dalla sintesi nella scheda prodotto. Registrare dispositivo ed esito nella checklist. [Collaudo con Marco](../admin-v2/FINAL-ACCEPTANCE.md)

La vista iniziale segue le capability del backend. I dettagli tecnici e i motivi di esclusione si aprono con un controllo nativo accessibile da tastiera. Verde per modifica interna e applicazione delle proposte, blu per invio Shopify, ambra per una verifica, rosso per errori o azioni distruttive. Il testo dell’azione esplicita sempre l’effetto. Il percorso PDP presenta la sintesi vicino all’acquisto e un collegamento alla descrizione estesa. Nella revisione visuale controllare focus, leggibilità a 390 px e messaggi di stato dopo una conferma. [Verbale, collaudo e rollback](../release/MARCO-EDITOR-SHOPIFY-2026-11-25.md)

## Collaudo finale mega-menu in preview (11/12/2026)

- Esito: **FINAL_PREVIEW_READY** (solo preview; Publish NON autorizzato e non eseguito).
- Baseline preview trovata: `3b30b58` (ramo Navbar/Footer, senza `b073b22` e senza `eea309d`). Pubblicato attualmente: `3b30b58` (10/12/2026 19:26 UTC), quindi la produzione corrente non contiene il workflow guidato Marco di `eea309d`.
- Sincronizzazione: albero della preview reso identico al candidato `a394c216cb49d4bffe942d1588b04ace3deccfc4` (eea309d + Navbar/Footer + Rose `b073b22` + mega-menu), file di piattaforma esclusi; nessun merge di branch vecchi.
- Menu (browser reale, 1440/1280/390 px): Piante da esterno 6, Rampicanti 1, Rose 4, Bulbi da fiore 1, Piante da frutto 2, Grasse e succulente 1; titolo cliccabile unico, nessuna categoria extra; hover, click, tap, Freccia giù, Escape con ritorno focus PASS; nessun errore pagina.
- Rose: `/collections/rose-paesaggistiche`, `rose-fiore-grande`, `rose-rampicanti`, `rose-cespuglio`; click verificato.
- Regressioni: home, catalogo, ricerca, PDP Dalia Glory, PDP Yucca (handle pubblico `yucca-la-pianta-esotica-resistente-e-purifica-aria`), drawer carrello vuoto, account, footer con 6 loghi pagamento: PASS, nessun overflow a 390 px. «Yucca gloriosa» non raggiungibile in storefront (handle `yucca-gloriosa` → «Prodotto non trovato»).
- Termini di vendita: voce nascosta nel footer perché `publication: "unavailable"` in `src/config/legal.ts`.
- Admin Marco/WorkflowGuide: sorgente identico al candidato; test Node 14/14 PASS; spec Playwright JS non eseguibile nel sandbox (browser mancante); sessioni reali non provate.
- Rollback: revisione pubblicata corrente `3b30b58`; selezionabilità in Cronologia versioni da verificare manualmente dal titolare.
- Nessun Publish, deploy Edge, migrazione, AI o scrittura Shopify. `PENDING_CLIENT_ACCEPTANCE` · SAL 57,75%.

## 12 dicembre 2026 · Il nostro impegno

Le tre cartoline fotografiche usano immagini botaniche locali. Il movimento di 2–3 px è circoscritto al puntatore fine con hover e al consenso alle animazioni. La CTA porta alla fascia dei sei benefit. Il carosello iniziale attende un comando esplicito. La PDP conserva frame 345:361 e miniature sotto il frame e aggiunge tre righe di assistenza dopo i pagamenti.

## Finalizzazione pagine legali · 12 dicembre 2026

Il footer usa la struttura e lo stile esistenti per i cinque link. La pagina Cookie Policy riusa il layout legale delle altre pagine e la Privacy Policy resta nel sito. I testi di vendita e la denominazione M.G. PLANT DI GERON MARCO sono approvati. Nessun comando di consenso simulato.

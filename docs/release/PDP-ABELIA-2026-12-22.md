# Pagina prodotto · Una sola descrizione

22 dicembre 2026 · Correzione del frontend del negozio, con base `43b0f66`. Il [piano dell’Editor di Marco](editor-botanico-marco/MOCKUP-VOCI-SHOPIFY.md) resta in attesa. Il rilascio grafico è online. [Verifica in produzione](#verifica-in-produzione) · [Diagnosi editoriale](#diagnosi-editoriale)

## Cosa cambia per chi acquista

Il link «Leggi la descrizione estesa» apre direttamente la sezione nella pagina. Scompaiono la barra delle tab e il pannello «Spedizione e resi». Restano la fascia informativa sui servizi e i consigli di coltivazione utili. I dati tecnici già presenti nelle specifiche si leggono lì una sola volta. Altezza e larghezza occupano righe distinte quando Shopify le fornisce separate. Il calendario e le FAQ restano indipendenti.

## Evidenza sul prodotto

Conteggio sul testo visibile della [pagina pubblica dell’Abelia](https://onlinegarden.it/products/abelia-grandiflora-magic-daydream) e nella resa locale del componente con gli stessi campi Shopify.

| Voce | Pagina pubblica prima del rilascio | Componente corretto |
| --- | ---: | ---: |
| Misure massime | 4 | 1 |
| Temperature | 3 | 1 |

La descrizione HTML, le specifiche rapide e «Conosci meglio la tua pianta» riportavano gli stessi valori. Anche «Cosa lo rende speciale» ripeteva le misure. Il campo `custom.long_description` era assente. I ritorni a capo scritti letteralmente come `\n\n` nel paragrafo introduttivo diventano paragrafi leggibili.

## Diagnosi per lo sviluppo

In `src/adminv2/lib/marcoCatalog.ts`, `marcoCatalogFields` aggiunge le sezioni alla descrizione e proietta gli stessi dati su `attributi_prodotto`, `conosci_meglio_la_tua_pianta`, `special_bullets` e `key_features`. Lo stesso schema interessa origine, irrigazione e cura. La query in `src/hooks/useProduct.ts` legge queste destinazioni e la pagina prima le mostrava in parallelo. Il fenomeno si riproduce con una sola risposta per voce. Non occorre attribuirlo a Gemini. La risposta originale del modello per questo prodotto non è stata esaminata.

`src/components/storefront/pdpEditorial.ts` confronta titolo e valore completo dopo normalizzazione degli spazi. Rimuove dalla copia HTML già sanificata solo sezioni semplici con titolo in grassetto e paragrafi di testo identici alle specifiche. Filtra le repliche nei blocchi successivi, anche su più righe. Conserva valori discordanti, contenuti aggiuntivi, link ed elenchi. Il ripiego sul testo semplice interviene solo se manca l’HTML utilizzabile in ingresso. Nessuna riscrittura su Shopify, modifica ai prompt o migrazione. Altri canali che leggono separatamente gli stessi campi potrebbero continuare a mostrarli più volte.

## Da verificare con Marco

Nella scheda salvata «Periodo di potatura» contiene «Prolungato e abbondante, da giugno a settembre-ottobre.» Il testo sembra riferirsi alla fioritura. Anche «Origine e habitat» termina con «vasi cittadin». Verificare contro la revisione approvata e le fonti prima di correggere il prodotto. L’interfaccia non inventa il testo mancante. Per localizzare eventuali tagli confrontare la proposta originale, la bozza accettata, i campi del catalogo e i valori riletti da Shopify.

## Controlli e ripristino

- Eseguire `node --import tsx --test scripts/tests/pdp-editorial.test.ts`. Otto casi superati in ambiente isolato. Verificati anche i tipi del modulo con le interfacce del progetto.
- Resa React locale di Pdp nei due rami mobile e desktop, con servizi esterni e componenti accessori simulati. Verificati i conteggi, i valori tecnici e il link. Un secondo prodotto simulato controlla la descrizione semplice, il consiglio di cura, le FAQ e il calendario.
- Prima della pubblicazione controllare la differenza con la versione attiva. Dopo il rilascio verificare sul dominio la navigazione da «Leggi la descrizione estesa», i due conteggi e la presenza di FAQ e calendario sui prodotti che li hanno.
- Per annullare la modifica ripristinare `Pdp.tsx` dalla base e ritirare il nuovo modulo e il test insieme. Nessun ripristino dati.

## Seconda anteprima · Spaziatura, titoli e specifiche

La revisione grafica parte da `47afa9f`. È stata inizialmente verificata in anteprima Lovable sul ramo `codex/navbar-categorie-footer`. [Apri l’Abelia in anteprima](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/products/abelia-grandiflora-magic-daydream#descrizione-estesa).

- **Lettura.** Tra la fascia dei servizi e il titolo restano 36 px su desktop e 28 px su telefono con dimensione del carattere predefinita. Il titolo principale è più grande. I sottotitoli verdi distinguono le sezioni botaniche.
- **Specifiche rapide.** Riquadri arrotondati, icone e nomi dei colori sempre leggibili. Per le sette voci dell’Abelia sono previste tre schede sopra e quattro sotto su desktop. A 390 px i testi lunghi occupano tutta la riga e le ultime due voci colore si affiancano. I campioni sono indicativi e compaiono solo se tutti i colori elencati sono riconosciuti.
- **Sviluppo.** Le modifiche sono circoscritte a `Pdp.tsx` e `productDescription.css`. Le specifiche usano una lista di definizioni con icone decorative. La palette delle varianti di acquisto resta invariata. Il calendario e le FAQ mantengono il comportamento precedente.
- **Verifica.** Otto regressioni editoriali superate. La resa React isolata copre anche i due colori composti, un valore sconosciuto e la conservazione dei testi. In anteprima controllare assenza di overflow, ordine delle sette voci e accesso dalla descrizione su desktop e telefono.
- **Ripristino.** Ripristinare i due file del frontend dalla versione `47afa9f` per annullare solo questi ritocchi. Le modifiche al generatore AI, ai contenuti e al negozio pubblico restano fuori da questa fase.

## Verifica in produzione

**22 dicembre 2026 · Pubblicato e verificato** su [Abelia Grandiflora Magic Daydream](https://onlinegarden.it/products/abelia-grandiflora-magic-daydream#descrizione-estesa). Lovable ha ricevuto un solo ordine di Publish per il progetto sincronizzato al [commit 86af06a](https://github.com/Rosin355/your-e-commerce-blueprint/commit/86af06a3c149509c00b208fba6e309522d651793). Ricevuta `c8790c28-e07a-5b22-98a8-f8bf63f4c84c`. La conferma funzionale deriva dal dominio pubblico, sul quale sono apparse le modifiche approvate.

| Verifica | Desktop 1630 px | Chrome a 390 px |
| --- | --- | --- |
| Spazio servizi → descrizione | 36 px | 28 px |
| Specifiche | 3 sopra e 4 sotto | 5 in colonna e 2 colori affiancati |
| Etichette Misure massime e Temperature | 1 ciascuna | 1 ciascuna |
| Tab e doppio ritorno letterale | 0 | 0 |
| Calendario e FAQ | Presenti, 3 domande | Presenti, 3 domande |
| Larghezza del documento | 1630 px | 390 px |

Provati il collegamento alla descrizione e l’apertura e chiusura della domanda sulle dimensioni. La risposta indica le stesse misure delle specifiche. Il controllo mobile è una simulazione di larghezza in Chrome. Nessun acquisto, modifica Shopify, migrazione o invio al provider AI. La verifica riguarda la presentazione, non convalida i consigli botanici.

## Diagnosi editoriale

Esame in lettura delle revisioni salvate, del codice e del catalogo. Confronto di descrizione HTML e origine con la copia Shopify già acquisita. Entrambi i valori combaciano byte per byte. I campi riportati qui sono già pubblici. Nessun dato personale o testo privato è allegato.

1. **Potatura.** La proposta originale conservata è vuota, con avviso di completamento. Il testo su durata e abbondanza compare già nella prima delle sei revisioni salvate. La frase non indica un intervento di potatura. Il calendario è un dato distinto, con febbraio, marzo, giugno, settembre e ottobre selezionati. Chiedere al vivaio di validare la potatura prima di correggere testo o mesi. Non trasferire automaticamente la frase alla fioritura.
2. **Origine e habitat.** Anche qui la proposta originale conservata è vuota. Il testo termina a 255 caratteri già nella prima revisione. Ricompare negli appunti solo più avanti, quindi questi non provano che fosse la fonte iniziale. Il campo botanico consente fino a 8.000 caratteri. Non è stato individuato un taglio tra bozza, catalogo e Shopify. Non è possibile identificare chi o cosa abbia compilato il valore prima del primo salvataggio.
3. **Paragrafi.** La proposta lunga conservata contiene già i ritorni letterali e coincide con la versione accettata. La pagina li rende leggibili. La conversione in HTML per il catalogo divide solo sui veri ritorni a capo.
4. **Lunghezza.** Nel codice il prompt C.2 chiede circa 100–140 parole totali per la descrizione lunga e 450–550 per la scheda. Il precedente obiettivo di 350–500 parole riguardava un’altra variante. La chiamata completa storica ha usato 1.113 token di uscita su 2.000. Il registro non identifica da solo la revisione del prompt eseguita. Nessun indizio di esaurimento del limite nella chiamata completa.

### Correzione consigliata, ancora da implementare

- Mantenere separati l’originale AI e il testo finale. In `MarcoFieldReview.tsx` e `MarcoProductWorkspace.tsx` mostrare lo stato del testo effettivo dopo una modifica. In `marcoWorkspace.ts` e `MarcoBotanicalEditor.tsx` l’accettazione conserva oggi gli avvisi della proposta iniziale, anche se vuota. Conservare tali avvisi nello storico.
- Prima della revisione e del trasferimento controllare la versione finale anche lato server. Oggi `reviewText` in `product-admin-ai/marco-sheet.ts` valuta la proposta. Il controllo in `marco-workspace.ts` su revisione e uguaglianza del documento non riesamina il significato della nuova frase. Evidenziare solo le anomalie pertinenti, con un collegamento diretto al campo. Niente richieste AI aggiuntive.
- Controllare possibili parole troncate e incoerenze testo/mesi. Il numero 255, da solo, non prova un taglio. Accettare elenchi di mesi e testi brevi legittimi. Non dedurre date da prosa ambigua. In `marcoCatalog.ts` normalizzare le sequenze di paragrafo solo nei testi editoriali previsti, prima della conversione HTML, senza cambiare l’originale.
- Verificare anche la riapertura di prodotti esistenti. `combineDestination` mantiene i capitoli precedenti quando un aggiornamento parziale non li menziona. Mostrare nel riepilogo quali testi verranno mantenuti. Evitare cancellazioni implicite e conservare fonti, FAQ, SEO e selezioni manuali.
- Per la scheda già online correggere soltanto i valori confermati dal vivaio. Rileggere la descrizione e il campo dedicato dopo l’invio. Il presente intervento non ha modificato i contenuti.

### Prove offline di diagnosi

Sei verifiche locali con dati sintetici e le funzioni del commit pubblicato hanno riprodotto il comportamento attuale. Sono prove diagnostiche, non una certificazione di una futura correzione.

1. Una proposta vuota completata conserva l’avviso precedente e il testo scelto entra nell’HTML.
2. La bozza e la proiezione conservano integralmente campioni di 254, 255, 256, 500, 7.999 e 8.000 caratteri.
3. Il doppio ritorno letterale sopravvive alla conversione mentre quello reale separa due paragrafi.
4. Una sola misura alimenta quattro destinazioni.
5. Il lettore dei mesi distingue l’elenco del calendario dalla frase narrativa sulla potatura.
6. L’aggiornamento della sola introduzione conserva un capitolo già presente.

# Pagina prodotto · Una sola descrizione

22 dicembre 2026 · Correzione del frontend del negozio, con base `43b0f66`. Il [piano dell’Editor di Marco](editor-botanico-marco/MOCKUP-VOCI-SHOPIFY.md) resta in attesa. Il rilascio pubblico è separato.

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

La revisione grafica parte da `47afa9f`. È destinata alla sola anteprima Lovable sul ramo `codex/navbar-categorie-footer`. [Apri l’Abelia in anteprima](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/products/abelia-grandiflora-magic-daydream#descrizione-estesa).

- **Lettura.** Tra la fascia dei servizi e il titolo restano 36 px su desktop e 28 px su telefono con dimensione del carattere predefinita. Il titolo principale è più grande. I sottotitoli verdi distinguono le sezioni botaniche.
- **Specifiche rapide.** Riquadri arrotondati, icone e nomi dei colori sempre leggibili. Per le sette voci dell’Abelia sono previste tre schede sopra e quattro sotto su desktop. A 390 px i testi lunghi occupano tutta la riga e le ultime due voci colore si affiancano. I campioni sono indicativi e compaiono solo se tutti i colori elencati sono riconosciuti.
- **Sviluppo.** Le modifiche sono circoscritte a `Pdp.tsx` e `productDescription.css`. Le specifiche usano una lista di definizioni con icone decorative. La palette delle varianti di acquisto resta invariata. Il calendario e le FAQ mantengono il comportamento precedente.
- **Verifica.** Otto regressioni editoriali superate. La resa React isolata copre anche i due colori composti, un valore sconosciuto e la conservazione dei testi. In anteprima controllare assenza di overflow, ordine delle sette voci e accesso dalla descrizione su desktop e telefono.
- **Ripristino.** Ripristinare i due file del frontend dalla versione `47afa9f` per annullare solo questi ritocchi. Le modifiche al generatore AI, ai contenuti e al negozio pubblico restano fuori da questa fase.

# Matrice AI, Admin, Shopify e pagina prodotto

## 17 dicembre 2026 · P0 · Prima compilazione delle FAQ

`Domande frequenti (Q&A)` → `faq` → `custom.faq_prodotto` (PRODUCT, JSON, `PUBLIC_READ`) → `useProduct.faqItems` → `parseFaqItems` → accordion PDP. Ogni oggetto contiene soltanto `question` e `answer`, entrambe stringhe non vuote. Primo valore interno con `expectedVersion=0`, modifica successiva con versione corrente. La sincronizzazione usa approvazione, confronto, `compareDigest` e rilettura. Il JSON viene confrontato senza dipendere dall’ordine delle proprietà. L’ordine delle coppie resta significativo.

Le FAQ generate rimaste identiche alla proposta richiedono citazioni ed evidenza per il trasferimento. La presenza di fonti non risolve automaticamente gli avvisi. [Esito tecnico e approvazione della Gaura](HOTFIX-FAQ-2026-12-17.md).

## 16 dicembre 2026 · OG-TODO-01 · Colori della pianta

| Campo manuale Admin | Metafield Shopify PRODUCT | Lettura Storefront | Uso |
| --- | --- | --- | --- |
| Colore della fioritura · `colore_fiore` | `custom.colore_fiore` | `flowerColor` | Catalogo e categoria |
| Colore del fogliame · `colore_foglia` | `custom.colore_foglia` | `leafColor` | Catalogo e categoria |

Entrambe le definizioni sono `single_line_text_field`, con accesso Storefront `PUBLIC_READ` e senza convalide aggiuntive. Il registro Admin usa testo, `manual_only=true`, `ai_allowed=false`. Si scrive un solo valore testuale per campo, ad esempio `Bianco, Rosa`, deduplicato nell’ordine della palette. Il lettore ignora maiuscole e spazi esterni e riconosce i separatori virgola, punto e virgola e barra verticale. Il confronto richiede un nome intero. I testi storici fuori palette sono protetti. Nessuna deduzione da nome, descrizione, AI o variante.

`shopify.flower-color` e `shopify.foliage-color` sono liste di riferimenti a metaoggetti di definizioni diverse. Restano separati. Nessun doppio invio, nuovo metafield o nuova tabella. I colori sono dati di prodotto e il filtro usa l’unione dei due campi. Un prodotto conta una sola volta per colore. La PDP e il formato acquistabile restano invariati.

Le bozze dei colori usano `update_field` con conferma e rilettura. L’invio separato richiede origine manuale, approvazione, permessi, destinazione corretta e verifica per campo. La prima creazione e le autorizzazioni operative sono ancora bloccate. [Prove con fixture e verifica in lettura](../og-todo-01/README.md).

## Matrice V4 del 15 dicembre

15 dicembre 2026 · Online Garden · Admin Marco V4

**PASS personale dichiarato dal titolare per la sola descrizione breve.** Il 15 dicembre il titolare ha osservato lo stesso nuovo valore nell’Admin, su Shopify e sulla PDP di Woodbridge. ID `295f278c-e74f-4305-a35b-e3f7aa259146`, GID `gid://shopify/Product/15357626253652`, SKU `OG_124436-02`. Nessuna prova di scrittura aggiuntiva. Nessuna estensione del PASS agli altri campi.

La [V4 pubblicata](ADMIN-V4-AI-PRODUCT-WORKSPACE.md) alla revisione `0c8c8c9` mantiene queste destinazioni. Lovable Cloud ha confermato il backend C.2 il 15 dicembre 2026 alle 12:01:38 UTC. La chiusura infrastrutturale lascia invariati il perimetro del PASS e lo stato di accettazione di Marco. Nessun dato trasferito a Shopify con il rilascio.

## Come leggere la matrice

**GENERABILE** identifica una proposta del contratto botanico, sempre privata fino a revisione. **DERIVABILE** identifica una proiezione deterministica di testi approvati. **MANUALE** richiede intervento editoriale. **PROTETTO** è escluso dalle modifiche AI. **NON SUPPORTATO** indica l’assenza di un campo autonomo nel contratto o di una destinazione scrivibile. Una voce generabile può alimentare un capitolo della descrizione estesa. Non implica un metafield autonomo o un permesso attivo.

La tabella descrive il codice e le destinazioni ammissibili. Per ogni articolo prevalgono la definizione effettiva del server, i grant, la versione, la validazione del valore, la destinazione restituita e l’hash di confronto. Senza questi riscontri il campo resta interno.

| Informazione | Classe | Percorso e visualizzazione |
|---|---|---|
| Titolo commerciale | MANUALE | `title` → titolo prodotto Shopify → intestazione PDP. Escluso dalla generazione botanica. |
| Descrizione breve | GENERABILE | `short_description` → `custom.short_intro`, testo semplice max 320 caratteri. La PDP evita duplicati con l’estesa. **PASS Woodbridge**. |
| Descrizione estesa | GENERABILE | `description` → `product.descriptionHtml`, HTML sanificato anche sulla PDP. Paragrafi e capitoli botanici composti localmente. |
| Testi storici | NON SUPPORTATO | `optimized_description` e `short_intro` storico senza destinazione di scrittura distinta. Nessuna scrittura su `Long_description`. |
| Nome botanico e nome comune | MANUALE | `custom.nome_botanico` dal nome confermato, `custom.nome_comune` dal catalogo. Identità e specifiche PDP. |
| Promo Text | NON SUPPORTATO | La query pubblica legge `custom.promo_text`. Nessuna chiave generativa o assegnazione automatica. Modifica solo se abilitata dal registro. |
| Famiglia, tipologia foglia, dettagli del fiore, misure massime, temperature | GENERABILE | Capitoli dell’estesa e righe delle specifiche. Temperature e misure rimangono descrittive. Il vaso commerciale non rappresenta una misura adulta. |
| Genere, specie, cultivar, portamento, esposizione, rusticità e utilizzo come campi autonomi | NON SUPPORTATO | Identità e attributi già presenti sono utilizzabili previa verifica. Testo pertinente nei capitoli documentati o riga manuale delle specifiche. Nessuna deduzione tassonomica automatica. |
| Curiosità, origine e habitat | GENERABILE | `custom.curiosita` e `custom.origini_e_habitat` quando supportati. Origine anche nell’estesa. |
| Benefici ornamentali | GENERABILE | Righe in `custom.key_benefits`. Deduplicazione PDP rispetto a caratteristiche e punti speciali. |
| Key Features | DERIVABILE | Famiglia, foglia e fiore → `custom.key_features`. |
| Special Bullets | DERIVABILE | Misure massime e impollinatori → `custom.special_bullets`. |
| Specifiche rapide | DERIVABILE | `custom.attributi_prodotto`, righe JSON `key` e `value`. Conservate le righe estranee alla modifica. |
| Conosci meglio la tua pianta | DERIVABILE | Righe etichettate da specifiche → `custom.conosci_meglio_la_tua_pianta`. |
| Irrigazione, coltivazione, cura e manutenzione | GENERABILE | Testo esteso e composizione in `custom.come_prendersene_cura`. |
| Care Info | DERIVABILE | Cura e manutenzione → `custom.care_info` → ProductCareInfo. |
| Terreno e concimazione autonomi | NON SUPPORTATO | Riportare solo i fatti pertinenti in coltivazione o cura. Nessun campo aggiunto al contratto. |
| Difficoltà di coltivazione | DERIVABILE | Riga univoca di Coltivazione con un valore ammesso dal registro → `custom.difficolta_di_coltivazione`. Altrimenti manuale. |
| Fioritura, periodo di potatura, malattie e parassiti, frutto, insetti impollinatori | GENERABILE | Testo nei capitoli dell’estesa. Nessuna assegnazione automatica ai mesi. |
| Tossicità | PROTETTO | Voce del contratto storico sottoposta a verifica individuale. Esclusa dalla selezione multipla. Lasciare vuota se mancano evidenze. |
| FAQ | GENERABILE | Coppie complete separate da una riga vuota → `faq` → `custom.faq_prodotto`. Una coppia incompleta ferma la proiezione del gruppo. |
| Titolo e descrizione SEO | GENERABILE | `seo_title` e `seo_description` → SEO Shopify → metadati della pagina. Limiti 60 e 160 caratteri. |
| Keyword e slug suggerito | GENERABILE | Suggerimenti privati della generazione completa, massimo cinque espressioni distinte. Nessun aggiornamento automatico di tag, handle o URL. |
| Calendario stagionale | MANUALE | `custom.periodo_di_fioritura`, `custom.periodo_ottimale_di_potatura`, `custom.periodo_di_messa_a_dimora` e `custom.periodo_di_raccolta`. Il trasferimento V4 esclude le proiezioni automatiche dei mesi. |
| SKU, prezzo, inventario, varianti, vaso, ID, immagini, canali e stato di pubblicazione | PROTETTO | Nessuna proposta né sincronizzazione AI. Il formato deriva dalle opzioni utilizzabili, dal campo esplicito o da una singola riga strutturata relativa al vaso. Nessuna estrazione dal titolo. |

## Riscontri e limiti

Su Woodbridge la lettura Shopify del 15 dicembre ha restituito `descriptionHtml` valorizzato (1.792 caratteri), nessun valore per `custom.Long_description` e `custom.long_description`. È una lettura puntuale del prodotto. Il valore della variante era `Default Title`. La riga **Diametro vaso** di `custom.attributi_prodotto` riportava 24 cm.

In V4, durante la preparazione, le righe etichettate vengono ricomposte per chiave o domanda. Per l’estesa si preservano i capitoli riconoscibili non coinvolti e l’introduzione quando non ne viene proposta una nuova. L’HTML libero richiede sempre il confronto umano. Nessuna conversione di formato invoca Gemini. La singola rigenerazione riguarda una sola delle 20 voci botaniche. SEO solo nella richiesta completa.

### Riferimenti nel repository

- [Proiezione delle revisioni](../../../src/adminv2/lib/marcoCatalog.ts) e [gruppi, contesto e composizione V4](../../../src/adminv2/lib/marcoWorkspace.ts)
- [Contratto del documento](../../../supabase/functions/_shared/marco-sheet.ts), [autorizzazioni](../../../supabase/functions/_shared/admin-catalog-policy.ts) e [registro di destinazione](../../../supabase/functions/_shared/admin-v2-field-policy.ts)
- [Campi della query pubblica](../../../src/hooks/useProduct.ts), [PDP](../../../src/components/storefront/Pdp.tsx) e [SEO e cura](../../../src/pages/ProductDetail.tsx)
- [Confronto e invio selettivo](../../../src/adminv2/components/ProductReview.tsx) e [controlli V4](../../../scripts/tests/marco-v4.test.ts)

# Collaudo della preview Navbar/Footer

## Verifica in preview · 11 dicembre 2026

- [ ] Confrontare i sei pannelli con le [schermate prima/dopo](README.md#schermate-comparative-locali) a 390, 1280 e 1440 px.
- [ ] Contare 6 card Esterno, 1 Rampicanti, 4 Rose, 1 Bulbi, 2 Frutto e 1 Grasse e succulente. Controllare nomi, foto, didascalie e destinazioni individuali.
- [ ] Aprire la madre dal titolo Frutto e le due figlie dalle card. Verificare che manchino le precedenti intestazioni sopra la griglia.
- [ ] Controllare hover, tastiera, Escape e ritorno del focus, menu mobile, ricerca, account, carrello e footer. Registrare la revisione della preview.

## Collaudo vigente · 10 dicembre 2026

- [x] Lettura Admin e Storefront completata sulle quattro figlie. Conteggi, esempi e condizioni effettive sono nella [matrice](MATRICE.md).
- [ ] In preview, a 390 e 1280 px, aprire Rose e selezionare singolarmente Paesaggistiche, A cespuglio, Grandiflore e Rampicanti. Confrontare URL, titolo e prodotti con la matrice. Ripetere da tastiera.
- [ ] Aprire il collegamento principale Rose e verificare la raccolta madre. Controllare foto, didascalie, carrello e footer. Registrare la revisione della preview prima dell’eventuale autorizzazione al Publish.

## Decisioni e collaudo storici del 9 dicembre

- [x] Cinque foto consegnate dal cliente e approvate dal titolare per l’uso. Provenienza e stato documentale sono nella matrice.
- [x] Quattro card Rose temporaneamente collegate alla madre. Ogni card mantiene la propria identità.
- [x] Voce Termini approvata. Il testo e l’URL canonico Shopify mancano. Stato **LEGAL_PAGE_MISSING**.
- [ ] In preview aprire separatamente le quattro card a 390, 1280 e 1440 px. Verificare foto, nome, didascalia e arrivo alla raccolta Rose con prodotti.
- [ ] Controllare i sei loghi, Privacy e contatti. Klarna resta UNKNOWN. Per completare i Termini il titolare deve fornire il testo approvato, pubblicarlo in Shopify Admin → Impostazioni → Informative e verificare il suo URL canonico pubblico prima di abilitare la voce.
- [ ] Verificare workflow guidato Marco, PDP, accesso, ricerca e carrello in preview. Registrare commit e approvazione separata prima di qualsiasi Publish.

## Verbali storici dei candidati precedenti

Baseline pubblica verificata il 9 dicembre 2026, bundle `index-Bz0gXnwG.js`. Il branch per l’anteprima è `codex/navbar-categorie-footer`. Il candidato iniziale è `a7c7137`. Il registro seguente distingue i controlli sulla preview dai test locali documentati nel README.

| Verifica sulla preview remota | Stato |
|---|---|
| Branch dedicato selezionato e sincronizzazione confermata | Verificato |
| Menu a 390, 1280 e 1440 px, tutte le didascalie e destinazioni della matrice | Verificato |
| Footer con sei loghi, Privacy Policy e contatti | Verificato |
| «Grandiose spighe» e «coltivazione semplice» | Verificato |
| Produzione dopo il collaudo | Confermato index-Bz0gXnwG.js |

## Fotografie iStock da autorizzare prima di qualsiasi Publish

| Carta | Originale Drive |
|---|---|
| Arbusti | iStock-1480309442.jpg |
| Rampicanti | iStock-2272248085.jpg |
| Rose rampicanti | iStock-2273270660.jpg |
| Alberi da frutto | iStock-487108266.jpg |
| Grasse e succulente | iStock-2037890174.jpg |

Le attribuzioni Getty disponibili sono nel [registro immagini](MATRICE.md). Per questi cinque file manca la conferma della licenza. Il titolare può approvare una sostituzione o registrare la licenza prima di autorizzare la pubblicazione.

## Evidenze della preview remota

Build applicativa del ramo `dc35235`. Le 18 destinazioni sono state aperte dal menu. [URL e titolo H1 osservato](evidenze/preview/collezioni.json). I sei SVG sono stati decodificati dal browser. Contatti, email e Privacy presenti; termini di vendita in attesa di pagina approvata.

| Gruppo | 390 px | 1280 px | 1440 px |
|---|---|---|---|
| Piante da esterno | [390 px](evidenze/preview/menu-390-1.jpg) | [1280 px](evidenze/preview/menu-1280-1.jpg) | [1440 px](evidenze/preview/menu-1440-1.jpg) |
| Rampicanti | [390 px](evidenze/preview/menu-390-2.jpg) | [1280 px](evidenze/preview/menu-1280-2.jpg) | [1440 px](evidenze/preview/menu-1440-2.jpg) |
| Rose | [390 px](evidenze/preview/menu-390-3.jpg) | [1280 px](evidenze/preview/menu-1280-3.jpg) | [1440 px](evidenze/preview/menu-1440-3.jpg) |
| Bulbi da fiore | [390 px](evidenze/preview/menu-390-4.jpg) | [1280 px](evidenze/preview/menu-1280-4.jpg) | [1440 px](evidenze/preview/menu-1440-4.jpg) |
| Piante da frutto | [390 px](evidenze/preview/menu-390-5.jpg) | [1280 px](evidenze/preview/menu-1280-5.jpg) | [1440 px](evidenze/preview/menu-1440-5.jpg) |
| Grasse e succulente | [390 px](evidenze/preview/menu-390-6.jpg) | [1280 px](evidenze/preview/menu-1280-6.jpg) | [1440 px](evidenze/preview/menu-1440-6.jpg) |
| Footer | [390 px](evidenze/preview/footer-390.jpg) | [1280 px](evidenze/preview/footer-1280.jpg) | [1440 px](evidenze/preview/footer-1440.jpg) |

## Accettazione delle correzioni

1. Aprire «Grasse e succulente» e verificare le 43 schede del campione del 9 dicembre. Aprire Rose rampicanti e verificare il messaggio di collezione vuota. Usare la matrice per approvare le correzioni di assortimento in Shopify separatamente.
2. Confermare la didascalia Bulbi e i marchi del footer. Per verificare Klarna aprire Shopify Admin → Impostazioni → Pagamenti → Shopify Payments → Gestisci. Registrare lo stato esplicito del metodo, negozio, mercato e data. Una verifica positiva permette l’inserimento del logo ufficiale.
3. Per attivare i termini, il titolare approva il testo, apre Impostazioni → Informative → Termini e condizioni del servizio e pubblica il testo approvato. Verificare che Storefront restituisca l’URL della policy del negozio, che l’URL risponda con il testo approvato e coincida con quello esposto nel checkout. Aggiornare la pubblicazione nel registro legale del frontend e verificare il link da Informazioni.
4. Approvare o sostituire le cinque foto iStock elencate sopra prima di qualsiasi Publish.

## Gate prima del Publish · 9 dicembre 2026

- [x] Confermato Bnluu7Fs su homepage, catalogo, PDP Dalia e rotta Admin; registrato UUID del deployment corrente.
- [ ] Associare quel deployment allo snapshot ripristinabile e dimostrare la procedura di rollback prima della pubblicazione.
- [ ] Verificare su quella base il solo delta Navbar/Footer, conservando il gestore autenticazione e tenendo separato il workflow Marco.
- [ ] Confermare o sostituire le cinque foto iStock. Restano aperti quattro assortimenti Rose vuoti, le assegnazioni di Alberi da frutto e Piccoli frutti, Klarna UNKNOWN e termini LEGAL_PAGE_MISSING.

[Verbale di riconciliazione](README.md#riconciliazione-produzione-del-9-dicembre-2026--blocked-per-il-publish)

## Ripristino (2026-12-09)
- [x] Revisione pubblicata attestata dalla piattaforma: `eea309d`.
- [ ] Verifica manuale: la versione `eea309d` compare in Cronologia versioni Lovable ed è selezionabile.
- [ ] Integrazione candidato solo come delta su `eea309d`, senza rimuovere il workflow guidato Marco.

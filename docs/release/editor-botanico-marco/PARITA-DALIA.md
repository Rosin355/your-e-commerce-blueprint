# Matrice di parità Dalia Glory e Yucca gloriosa

Rilevazione del 4 dicembre 2026. La baseline Lovable è `e018ec5`; le due pagine pubbliche servivano `index-CElgBUEj.js`. La query Admin Shopify ha restituito tutte le pagine per entrambi i prodotti (20 metafield Dalia, 13 Yucca). I tipi sono stati letti sui valori effettivi e sulle definizioni PRODUCT/custom. La fixture conserva i valori integrali e i GID; le celle sotto abbreviano i testi lunghi. [Snapshot dei due prodotti](../../../scripts/tests/fixtures/pdp-parita-shopify.json)

Il grant nominativo V1 è stato letto lato database. Per salvare occorrono edit e la chiave ammessa, per inviare sync e la chiave, per il nuovo DRAFT anche drafts. Registry, definizione Shopify, conferma e rilettura vengono applicati per destinazione. La colonna grant indica l'inclusione della chiave editoriale nell'elenco di Marco, non l'autorizzazione sufficiente a scrivere.

| Destinazione Shopify | Tipo | Dalia | Yucca | Chiave Admin | Grant | Sezione o informazione sorgente | Consumer PDP | Esito |
|---|---|---|---|---|---|---|---|---|
| global.title_tag | string | Dalia Glory: Bulbi da Fiore per Grandi Fioriture Estive | Yucca gloriosa: Guida alla Coltivazione dell'Arbusto Semprev | seo_title | Sì | Titolo SEO revisionato | SEO nativa | Trasferibile tramite SEO nativa |
| global.description_tag | string | Acquista bulbi di Dalia Glory su Online Garden. Grandi fiori spett… | Scopri la Yucca gloriosa, arbusto sempreverde dalle foglie giallo … | seo_description | Sì | Meta description revisionata | SEO nativa | Trasferibile tramite SEO nativa |
| custom.nome_botanico | single_line_text_field | Dahlia x hortensis Glory | Yucca Gloriosa | nome_botanico | Sì | Nome specie verificato | Scheda botanica | Trasferibile |
| custom.nome_comune | single_line_text_field | Dalia "Glory": Bulbi da Fiore per Grandi Fioriture Estive | Assente | nome_comune | Sì | Nome comune documentato | Scheda botanica | Manuale; vietato dedurlo dal titolo. Nuova bozza: definizione manual_only esclusa. |
| custom.short_intro | multi_line_text_field | La Dalia Glory regala fiori spettacolari e giganti per tutta l'est… | La Yucca gloriosa è un arbusto sempreverde dal portamento cespugli… | short_description | Sì | Descrizione breve | Sintesi in testa | Trasferibile |
| custom.promo_text | single_line_text_field | La Dalia Glory regala fiori spettacolari e giganti per tutta l'est… | Assente | promo_text | No | Promozione manuale | Richiesto dalla query di dettaglio | Fuori grant; nessuna proposta |
| custom.key_features | multi_line_text_field | Regala fiori spettacolari di grandi dimensioni che attirano l'atte… | Famiglia: Agavaceae. ↵ Tipologia foglia: Le foglie sono sempreverdi,… | key_features | Sì | Famiglia, tipologia foglia, dettagli del fiore | Accordion Caratteristiche | Trasferibile come elenco |
| custom.special_bullets | multi_line_text_field | Grandi fiori decorativi dal diametro generoso e colori vibranti. ↵ P… | Assente | special_bullets | Sì | Misure massime, Attira insetti | Cosa lo rende speciale; fallback benefici | Nuovo trasferimento esplicito, codec elenco |
| custom.attributi_prodotto | json | [{"key":"Portamento","value":"Eretto, cespuglioso e vigoroso"},{"k… | Assente | — | No | Coppie attributo/valore verificate | Specifiche rapide | Bloccato: nessuna definizione Admin corrispondente e nessun grant |
| custom.care_info | multi_line_text_field | Luce: Predilige una posizione in pieno sole per fiorire abbondante… | Assente | care_info | No | Istruzioni di cura | Accordion Cura e utilizzo | Bloccato: fuori grant e allowlist |
| custom.come_prendersene_cura | multi_line_text_field | Luce: Predilige una posizione in pieno sole per fiorire abbondante… | Assente | come_prendersene_cura | No | Irrigazione, coltivazione, cura | Come prendersene cura | Bloccato: fuori grant e allowlist |
| custom.conosci_meglio_la_tua_pianta | multi_line_text_field | Grandi fiori decorativi dal diametro generoso e colori vibranti. ↵ P… | Assente | conosci_meglio_la_tua_pianta | No | Testi botanici revisionati | Conosci meglio la tua pianta | Bloccato: fuori grant e allowlist |
| custom.difficolta_di_coltivazione | single_line_text_field | Intermedia | Media | difficolta_di_coltivazione | Sì | Riga Difficoltà di coltivazione in Coltivazione | Difficoltà | Trasferibile solo con valore del registro |
| custom.origini_e_habitat | multi_line_text_field | Originaria degli altopiani del Messico e dell'America Centrale, la… | Assente | origini_e_habitat | No | Origine e habitat | Origini e habitat | Bloccato: fuori grant e allowlist |
| custom.faq_prodotto | json | [{"question":"Quando si piantano i bulbi di Dalia Glory?","answer"… | [{"answer":"La pianta predilige un terreno acido e, soprattutto, m… | faq | Sì | Domande frequenti (Q&A) | Domande frequenti | Trasferibile; JSON question/answer |
| custom.periodo_di_fioritura | single_line_text_field | Giugno - Ottobre | Agosto, Settembre, Ottobre, Novembre | periodo_di_fioritura | Sì | Fioritura, solo periodo completo | Calendario · Fioritura | Trasferibile previa conferma |
| custom.periodo_di_messa_a_dimora | single_line_text_field | Marzo - Maggio | Agosto, Settembre, Ottobre, Novembre | periodo_di_messa_a_dimora | Sì | Riga Messa a dimora in Coltivazione | Calendario · Messa a dimora | Trasferibile previa conferma |
| custom.periodo_di_raccolta | single_line_text_field | — | Agosto, Settembre, Ottobre, Novembre | periodo_di_raccolta | Sì | Riga Raccolta in Frutto (se presente) | Calendario · Raccolta | Trasferibile previa conferma |
| custom.periodo_ottimale_di_potatura | single_line_text_field | Rimuovere costantemente i fiori appassiti | Gennaio, Febbraio, Marzo | periodo_ottimale_di_potatura | Sì | Periodo di potatura, solo periodo completo | Calendario · Potatura | Trasferibile previa conferma |
| custom.titolo_sezione_faq | single_line_text_field | Domande frequenti | Assente | titolo_sezione_faq | No | Titolo editoriale | Intestazione FAQ | Fuori grant; fallback PDP |
| online_garden.creation_id | single_line_text_field | Assente | 3b789753-cc7f-4ac9-8080-ad3f2b4567e8 | — | No | Marker tecnico di creazione | Nessun componente pubblico | Protetto; nessun trasferimento |
| custom.key_benefits | multi_line_text_field | Assente | Grazie al suo portamento cespuglioso eretto e alle foglie coriacee… | key_benefits | Sì | Benefici | Punti di forza | Trasferibile come elenco |
| custom.long_description | rich_text_field | Assente | Assente | — | No | Descrizione estesa usa descriptionHtml | Nessun consumer PDP per questo metafield | Nessun trasferimento |
| custom.ibridatore | single_line_text_field | Assente | Assente | ibridatore | No | Ibridatore verificato | Specifiche rapide per rose | Manuale, fuori grant |
| custom.colore_fiore | single_line_text_field | Assente | Assente | colore_fiore | No | Colore verificato | Specifiche rapide | Manuale, fuori grant |
| custom.colore_foglia | single_line_text_field | Assente | Assente | colore_foglia | No | Colore verificato | Specifiche rapide | Manuale, fuori grant |
| custom.curiosita | multi_line_text_field | Assente | Assente | curiosita | No | Curiosità | Curiosità | Trasferimento previsto dal codice, bloccato dal grant di Marco |

## Valori Admin e identità

Dalia ha GID `gid://shopify/Product/15357626089812`. La variante pubblica ha SKU `OG_123928`: la ricerca sul prodotto interno per questo SKU ha trovato, tra i campi esaminati, `description`, `seo_description`, `seo_title`. Nessuna associazione famiglia nella tabella dei collegamenti operativi per questo GID è emersa nella lettura. Non assumere che le altre righe Shopify abbiano una copia corrente in Supabase o che la sola corrispondenza SKU autorizzi un aggiornamento.

Yucca ha GID `gid://shopify/Product/16064564724052`. Sul prodotto interno collegato le 12 righe esaminate sono `difficolta_di_coltivazione`, `faq`, `key_benefits`, `key_features`, `nome_botanico`, `periodo_di_fioritura`, `periodo_di_messa_a_dimora`, `periodo_di_raccolta`, `periodo_ottimale_di_potatura`, `seo_description`, `seo_title`, `short_description`. Tutte riportano origine manuale nel registro corrente. Questo indica il valore salvato e revisionato; non attesta che ogni frase sia stata scritta senza assistenza AI.

Il titolo nativo e `descriptionHtml` appartengono al prodotto Shopify. La descrizione estesa della PDP legge l'HTML sanitizzato, indipendentemente da `custom.long_description`. La SEO utilizza i campi nativi con il percorso già autorizzato. Il marker di creazione identifica un'operazione; rimane fuori dal contenuto editoriale.

## Calendario e criteri editoriali

Dalia ha due intervalli con estremi espliciti, un trattino isolato per la raccolta e un'istruzione di manutenzione per la potatura. Il parser precedente confrontava ogni token con il nome di un singolo mese. Non poteva accendere una cella per un intervallo. Il candidato espande solo intervalli crescenti con due mesi riconoscibili e conserva liste separate da virgola, a capo o array JSON. Una voce ambigua impedisce di usare l'intero valore come elenco. Un intervallo inverso richiede verifica umana.

Un trattino isolato significa periodo non compilato, «non applicabile» richiede una dichiarazione esplicita, il testo qualitativo si legge senza barre. Un metafield del tutto assente non apre una riga. I mesi registrati si visualizzano nelle celle esistenti. Per una nuova bozza l'operatore deve confermare il valore e la fonte prima del salvataggio/invio; un mese leggibile in una scheda storica non dimostra l'esistenza di una ricevuta di revisione.

La nuova proiezione usa solo le sezioni della revisione pronta. Le proposte AI in sospeso e quelle rifiutate restano fuori. Non estrarre misure, mesi, colori, facilità o condizioni di coltivazione da frasi generiche. Per impianto e raccolta, ammettere solo la riga esplicita e univoca nella sezione appropriata. Il calendario manuale rimane disponibile. Habitat, attributi JSON, approfondimento e cura dedicata restano prerequisiti della parità completa.


## Collaudo e rollback

1. Con entrambe le fixture controllare Specifiche rapide, approfondimento, cura, liste, FAQ e calendario. Verificare anche la descrizione della Yucca a 390 e 1280 px. La presenza dei quattro blocchi esclusi dal grant resta verificabile sulla Dalia.
2. In Admin simulato usare una revisione pronta con informazioni distinte. Controllare proposta e valore corrente, rifiuto, modifica, annullamento della sostituzione e conferma. Cambiare un mese già approvato richiede una nuova conferma. Per rigenerare tornare alla scheda botanica e usare la revisione per sezione; riportare la nuova revisione allo stato pronto prima del trasferimento.
3. Sul simulatore verificare il tipo Shopify effettivo, il blocco con grant parziale, la rilettura e il GID del prodotto esistente. Interrompere se la definizione o il valore letto differisce da quello approvato.
4. Dopo autorizzazione, distribuire la sola Edge `product-admin-api` con i moduli condivisi del candidato, poi il frontend dallo stesso commit. La nuova bozza accetta punti speciali soltanto se l’Edge dichiara `supportsDraftSpecialBullets`. Il percorso esistente conserva il proprio controllo di capability per destinazione.
5. Per il rollback fermare i nuovi trasferimenti, ripristinare insieme frontend ed Edge catalogo della release V1 e verificare una scheda storica e una nuova. Conservare bozze e operazioni già registrate. Prima di ritentare un DRAFT pendente con punti speciali, usare una versione compatibile con il suo payload e la medesima chiave di operazione. Nessuna cancellazione o riscrittura dei metafield per il rollback.

## Risultati sul candidato

| Controllo | Esito |
|---|---|
| TypeScript frontend, build Vite, controllo tipi Edge catalogo | Superati |
| Node/tsx · parser, proiezione, JSON, grant e rilettura metafield | 103 superati |
| Deno · servizio operativo, identità e descrizioni | 36 superati |
| Chromium · Editor Marco e PDP su fixture, inclusa descrizione HTML a 390 e 1280 px | 17 superati |
| Chromium · aggiornamento della scheda esistente, conflitto e calendario manuale | 4 superati |

La prova componente con dati Yucca usa solo le sezioni della Yucca per alimentare gli ingressi opzionali del renderer. Non costituisce una ricevuta di scrittura Shopify e non assegna grant a Marco. La definizione Shopify dei periodi contiene testo, mentre in Admin una nuova bozza accetta un elenco di mesi confermati. Una dichiarazione storica «non applicabile» si può leggere sulla PDP; il candidato non la trasforma in un mese da salvare.

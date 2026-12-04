# Matrice di parità Dalia Glory e Yucca gloriosa

## Candidato completo per Marco · 4 dicembre 2026

Il candidato estende `00f26de`. La lettura del registro Admin ha confermato cinque destinazioni esistenti di tipo testo e l’assenza del registro per le specifiche rapide. Tutte le sei definizioni Shopify esistono. Il grant dell’Editor associato alla policy V1 contiene le capability edit, sync, drafts e ai. Prima dell’attivazione nessuna delle sei chiavi figura in quel grant. Il controllo aggregato sugli altri grant attivi ha restituito zero account con queste chiavi.

| Metafield PRODUCT in custom | Tipo Shopify | Origine della proposta nella revisione pronta | Editor e blocco pubblico |
|---|---|---|---|
| attributi_prodotto | json | Coppie da famiglia, foglia, fiore, misure e temperature presenti | Righe modificabili key/value, in ordine, in Specifiche rapide |
| origini_e_habitat | multi_line_text_field | Origine e habitat | Testo, Origini e habitat |
| conosci_meglio_la_tua_pianta | multi_line_text_field | Sezioni botaniche disponibili, con le rispettive etichette | Testo, Conosci meglio la tua pianta |
| come_prendersene_cura | multi_line_text_field | Coltivazione, irrigazione e manutenzione disponibili | Testo, Come prendersene cura |
| care_info | multi_line_text_field | Cura e manutenzione | Testo, accordion Cura e utilizzo |
| curiosita | multi_line_text_field | Curiosità | Testo, Curiosità |

Per ciascuna riga la chiave Admin coincide con la key Shopify. La nuova definizione Admin delle specifiche rapide usa JSON, le altre usano testo multilinea. L’operatore può compilare manualmente anche attributi con un’etichetta diversa da quelle della proiezione. Ogni coppia deve avere entrambi i valori. Il modulo consente di togliere righe e di omettere il campo da una bozza nuova. La cancellazione integrale di un metafield esistente rimane fuori dal trasferimento editoriale.

### Matrice permessi e riscontri

| Passaggio | Condizione verificata |
|---|---|
| Fonte per AI | Marco conferma gli appunti. Può consultare un valore di catalogo autorizzato e aggiungerlo espressamente agli appunti. Le venti sezioni coprono già i fatti utilizzati. |
| Revisione | La proiezione legge i testi accettati di una revisione pronta. Le sei proposte sono distinte e modificabili. Un originale AI privo di fonti o citazioni resta nella scheda privata. La valutazione della pertinenza botanica resta umana. |
| Modifica | Editor nominativo abilitato, edit e singola chiave. Il registro conserva manual_only su curiosita. I lock storici continuano a impedire la sostituzione. Per gli attributi, un JSON opaco blocca la modifica assistita. |
| Primo valore | Versione locale zero, definizione compatibile e baseline Shopify esatta per un prodotto collegato. La RPC ricontrolla identità, chiave e forma del JSON. |
| Nuova bozza | drafts, edit per destinazione e conferma della fonte per ciascun campo. La creazione DRAFT richiede approvazione separata e sync per ogni destinazione. |
| Prodotto esistente | sync e singola chiave, collegamento prodotto verificato, confronto del valore e conferma. Definizione PRODUCT/custom esatta, tipo previsto e PUBLIC_READ. La scrittura condizionale e la rilettura usano lo stesso GID. |
| Protezioni | I grant cambiano solo field_keys di un account. Lo script controlla UUID, email confermata, ruolo Editor, assenza di ruolo elevato e identità della policy V1. La generazione usa la revisione botanica esistente. |

### Finestra Lovable, checklist UAT e rollback

1. Registrare versioni ripristinabili del frontend e di product-admin-api. Confrontare il delta con la versione pubblicata. Ricontrollare che nessun altro grant attivo contenga le sei chiavi prima di distribuire la nuova allowlist. Fermarsi davanti a modifiche estranee o a una definizione Shopify diversa dalla matrice.
2. Distribuire product-admin-api con i moduli condivisi del candidato e pubblicare il frontend dallo stesso commit. Controllare il flag di compatibilità supportsMarcoPdpFields. Mantenere chiusi i nuovi grant fino a verifica della coppia.
3. Il titolare verifica UUID ed email di Marco. In una sessione psql autorizzata impostare le variabili marco_uuid e marco_email ed eseguire ATTIVA-PARITA.sql. Lo script tratta registro, versione RPC e grant come una transazione. Una firma RPC diversa, un grant parziale o un’identità errata annullano l’intervento. Conservare i valori iniziali e la ricevuta.
4. UAT con Marco su una bozza autorizzata. Confrontare proposta e corrente per tutte le destinazioni, rifiutarne una, modificare una coppia e provare un campo senza fonte. Verificare che salvare si limiti all’Admin. Controllare nel riepilogo le sole destinazioni preparate.
5. Con autorizzazione alla singola operazione, verificare GID e confronto prima dell’invio. Per un nuovo prodotto attendere DRAFT, ricevuta per ogni metafield e rilettura. Su prodotto esistente il GID deve restare identico. Un esito incerto richiede riconciliazione della stessa operazione. Evitare di modificare la Dalia di riferimento per eseguire il test.
6. Sul sito controllare le due fixture e, dopo autorizzazione, la scheda oggetto del collaudo. Specifiche e blocchi di testo dipendono dai valori effettivi. Verificare FAQ, HTML, SEO, calendario e assenza di modifiche commerciali.
7. Per il rollback sospendere gli invii pendenti e riconciliare le operazioni avviate. Con le medesime variabili eseguire ROLLBACK-PARITA.sql, ripristinare insieme Edge e frontend precedenti e verificare il grant. Il rollback ripristina il corpo RPC, ritira le sei chiavi e disabilita la definizione Admin degli attributi. Valori, ricevute, storico e definizioni Shopify restano disponibili. Un contenuto già inviato richiede un confronto e un intervento editoriale separato.

[Attivazione nominativa](ATTIVA-PARITA.sql) · [Rollback](ROLLBACK-PARITA.sql) · [Fixture integrali](../../../scripts/tests/fixtures/pdp-parita-shopify.json)

### Prerequisiti e comandi SQL

In psql sulla connessione già autorizzata, dalla radice del repository, il responsabile imposta le variabili con i valori verificati nel registro operatori. Usare soltanto il file della direzione scelta nella finestra autorizzata.

```psql
\set marco_uuid 'UUID_VERIFICATO'
\set marco_email 'EMAIL_VERIFICATA'
\i docs/release/editor-botanico-marco/ATTIVA-PARITA.sql
```

Per il ripristino usare gli stessi parametri e il comando seguente.

```psql
\i docs/release/editor-botanico-marco/ROLLBACK-PARITA.sql
```

La Dalia è il riferimento visivo. La rilevazione di partenza non ha attestato un collegamento operativo della sua famiglia al GID. La nuova allowlist non crea collegamenti. Per il collaudo di aggiornamento usare un prodotto con identità verificata. Per i casi storici con lock esplicito, conservare il valore e segnalare la destinazione al titolare.

### Verifiche del candidato completo

| Prova | Risultato |
|---|---|
| TypeScript frontend, build Vite e compilazione Deno di product-admin-api | Superati. La build segnala anche bundle oltre 500 kB. |
| Node/tsx con rete bloccata | 149 test superati. Fixture Dalia/Yucca, testi accettati, fonti mancanti, editing JSON, riepilogo, isolamento permessi, sync con digest e rilettura. |
| Deno, servizio operativo con provider locali simulati | 33 test superati. DRAFT, approvazioni, identità, concorrenza, riconciliazione e grant parziali. |
| Chromium, fixture locali | 66 casi distinti superati. Editor ordinario, PDP mobile e desktop, wizard storico con il relativo flag, prodotto collegato, inserimento/rimozione delle coppie, preparazione Yucca con grant parziale. |
| PostgreSQL temporaneo su socket privato | Attivazione annullata per identità errata o grant concorrente. Verificate sei creazioni interne, rifiuto dell’altro Editor, JSON non valido, protezione dal reimport degli attributi, seconda revisione di Curiosità, ripristino del corpo RPC e riattivazione dopo rollback. |

Il collaudo con i dati memorizzati delle due PDP esercita i consumer esistenti. Le ricevute nei test sono sintetiche. Restano da verificare la versione distribuita e una sincronizzazione nominativa nella futura finestra autorizzata.

## Baseline e matrice storica del candidato 00f26de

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


## Rilascio 4/12/2026
Rilasciato (PARTIAL): vedi VERBALE-RILASCIO-PARITA-20261204.md.

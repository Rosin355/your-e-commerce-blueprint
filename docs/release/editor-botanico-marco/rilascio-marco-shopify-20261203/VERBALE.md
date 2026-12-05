# Rilascio coordinato Editor Marco + singolo collaudo Shopify

**PARTIAL · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Operazioni avviate il 3 dicembre 2026 UTC; verifiche finali il 4 dicembre. La consegna complessiva non è dichiarata conclusa: manca l'attestazione della completa assenza dai canali.

**Aggiornamento 4 dicembre, 09:56 UTC:** la lettura diretta originale dei canali e il percorso locale corretto restituiscono zero pubblicazioni APP, anche programmate, con paginazione completa sul medesimo GID. Individuato il 500 nello snapshot preliminare: `deliveryProfile` negato. Correzione pronta ma non distribuita; endpoint live ancora da correggere dopo GO separato. Stato/SAL invariati. [Verbale dell'incidente e limiti dell'attestazione](INCIDENTE-CANALI-20261204.md).

**Aggiornamento 4 dicembre, 10:37 UTC:** GO selettivo eseguito, distribuita solo `product-admin-api` da `ee88114`, checksum inviato `4c6f5c1b8b76844def1bc942263349ddc9c0d1db781efc17f4d78cc4b4f48217`. Verifica finale **BLOCKED**: sessione valida del titolare, `lifecycleActions:[]`, anteprima 400 «Azione non autorizzata» prima delle letture Shopify. DRAFT e mapping confermati tramite `get_product`; zero pubblicazioni APP non nuovamente attestato dall'endpoint. Nessuna scrittura Shopify, Publish, altra Edge o modifica grant/quote. [Verbale finale del deploy e rollback](DEPLOY-CANALI-20261204.md).

## 1. Base, commit e perimetro

- Base Lovable pulita: `46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea`.
- Candidato GitHub `8e61b6146d315666706ce53359253e9ef8f329df`: genitore esattamente uguale alla base; 18 file selezionati, nessun merge o cambio branch.
- Release applicativa registrata: `4ebc55c4fc01bb69b4efed7a31139368633aa123`. L'unica deviazione funzionale neutra dal candidato elimina le non-null assertion nel nuovo proiettore usando guardie equivalenti. Aggiunti roadmap, regola architetturale e riferimenti di rollback.
- Nessuna migrazione, nuovo grant, modifica segreti o quote. Nessun delta a checkout, pagamenti, account o archivio. Le due modifiche pubbliche sono decoder dei metafield e consumo dei paragrafi rich text, pertinenti alla matrice; design preservato.

## 2. Versioni effettivamente distribuite

| Parte | Prima | Dopo |
|---|---|---|
| Frontend | `index-BPno5nfS.js`, SHA-256 `d7ebf23b06141e57d29561c456b643d7b1862dbda8de8b615b9cb0afabaa81d9` | `index-BXGkLwF4.js`, SHA-256 `0475f98edc0c679b09755c4602d7f405a876ae4a64fe83413afa570ce76db1bb`, HTTP 200 su onlinegarden.it |
| product-admin-api | Marker autenticato `admin-editor-v3-20261130`; ricevuta storica `6dac62a0d3586e7fc736ed2399dbf12132b2d8ae9486c95d6d0967ce836e8f26` | Deploy nominativo riuscito, source/settings SHA-256 `e143aa4b7a9e00040f1430d4ac2f6be67d3df67a39fa76756bbe8365f7834611`; richieste reali nuove ricevute native/metafield 200 |
| product-admin-ai | Marker OPTIONS `marco-botanical-e49f512-20261130-zero-budget`; ultima ricevuta distribuita `3a30f478a837a72b1054e855c082e5d36340bf6ec7d2ec5d7b0511090ede334b` | Deploy nominativo riuscito, source/settings SHA-256 `e9c019d1a57156d88236e77c3df696b5ac2ba3df36c6d666999aed856835a8d2`; stesso marker, trasferimento `catalogProductId` e persistenza reali verificati |

I checksum Edge identificano il pacchetto inviato, non una rilettura binaria del runtime. Versioni numeriche/ID deployment non esposti; marker non univoci. Nessun'altra Edge distribuita. Publish richiesto una sola volta e verificato con il bundle realmente servito; nessun ulteriore Publish per documentazione.

## 3. Singola creazione DRAFT

- Prodotto: **OG TEST TECNICO — Editor Marco 20261203**.
- GID unico: **`gid://shopify/Product/16061305782612`**.
- Variante unica: `gid://shopify/ProductVariant/58773719318868`, formato «Variante tecnica non commerciale», SKU `OG-TEST-MARCO-20261203-ONE`, prezzo tecnico 0 EUR.
- Record interno: `360ad7b9-258d-4c6a-af22-40182abdc6bc`; operazione originale `6fb97004-9dde-4ac6-ba71-2a0884b618b5`; handle `og-draft-6fb97004-9dde-4ac6-ba71-2a0884b618b5`.
- Creazione attraverso Admin titolare: `save_new_product` 200, `create_shopify_draft` 200, `VERIFIED_DRAFT`. Unica creazione, nessun timeout e nessun recovery necessario. Blocco locale one-shot predisposto prima del clic; identità persistente del server conservata.
- Un primo controllo anteprima fu rifiutato 403 per tag di prova non nel grant del titolare. Nessun salvataggio/create allora. Rimossi soltanto i tag locali facoltativi, grant invariati; anteprima 200, poi una sola creazione.
- Shopify get_product prima/dopo conferma DRAFT, una variante e fornitore manuale «OG CONTROLLO MANUALE DA PRESERVARE» intatto.
- **Nessuna pubblicazione invocata. Lo stato DRAFT è confermato; l'assenza da tutti i canali non è attestata**, perché la richiesta di lettura completa ha fallito (sezione 8).

## 4. Riletture effettive

| Campo | Destinazione | Esito |
|---|---|---|
| Descrizione estesa | Product.descriptionHtml | VERIFIED nella creazione; testo identico nella rilettura Admin |
| Breve | custom.short_intro / multi_line_text_field | VERIFIED, testo identico |
| Nome botanico tecnico | custom.nome_botanico / single_line_text_field | VERIFIED, «Specimen technicum test-only» |
| Lista | custom.key_features / multi_line_text_field | VERIFIED, due voci in ordine; decoder JSON/lista testato offline, non cambiato il tipo live |
| FAQ | custom.faq_prodotto / json | VERIFIED, una coppia domanda/risposta; rilettura Admin come array strutturato |
| SEO Title/Meta Description | Product.seo.title/description | VERIFIED nella creazione |
| SKU/formato | Variante unica | Identità, SKU e formato verificati prima/dopo |
| Controllo manuale | Product.vendor | Preservato prima/dopo dal get_product Shopify |

Admin mostra i valori reali della lista e FAQ, senza JSON grezzo. L'etichetta FAQ resta «answer/question» nel renderer esistente; nessuna modifica design. Per alcuni campi creati il badge interno resta «Da sincronizzare» nonostante la ricevuta VERIFIED e uguaglianza col remoto: non è stato riscritto lo stato per cosmetica. Il titolo SEO aggiornato mostra invece SYNCED.

## 5. Aggiornamento sullo stesso GID

Solo `seo_title` cambiato in «OG test tecnico Editor Marco — verifica aggiornata» attraverso salvataggio/approvazione e confronto titolare: `update_field` 200 APPLIED versione 2, `sync_field` 200 SYNCED. Reload conferma valore interno = valore Shopify, stessa versione 2 e stesso GID DRAFT. Nessun altro campo modificato.

Marco ha poi sincronizzato **lo stesso valore SEO già approvato**, senza nuove modifiche, per verificare il grant reale: 200 SYNCED sul medesimo record/GID. Non è una seconda prova prodotto né una seconda modifica di contenuto.

## 6. Marco e bozze reali

Sessione nominativa autorizzata dell'account esistente; ruolo realmente restituito **solo editor**, grant edit/drafts/sync e campi richiesti presenti. Nessuna elevazione, nuovo utente o modifica permessi.

Bozza manuale privata propria `8b720093-cc16-460a-8e7e-3fe594a1621d`, senza prodotto collegato: salvataggio revisione 1, reload con testo identico, correzione manuale revisione 2, approvazione reviewed revisione 3, ready revisione 4; tutte richieste 200 e revisioni registrate. Preparazione della sola breve nel modulo catalogo riuscita; nessuna creazione Shopify da questa bozza. Riapertura finale della bozza pronta verificata. Storico persistito di quattro revisioni confermato; non effettuato ripristino di una versione storica.

Grant sync reale verificato sul titolo SEO del solo prodotto tecnico. Curiosità non inclusa nel grant attuale: solo workspace privato/manuale; nessuna sync promessa. Nessun permesso mancante per i campi del collaudo richiesto.

## 7. Test e quote

- 46 test Node pertinenti PASS, 45 Deno PASS con rete runtime negata; controlli Deno dei due entrypoint PASS.
- Build automatica preview OK; nessun build/typecheck frontend lanciato manualmente in questo mandato.
- Suite browser JS: prima saltata per flag, poi non eseguibile perché il suo Chromium richiesto non è installato. Non conteggiata PASS. Browser Python disponibile: trasferimento simulato per campo/recupero collegamento PASS; percorsi reali titolare e Marco eseguiti e screenshot osservati.
- Home, catalogo, accesso Admin pubblico HTTP 200, zero errori pagina nel smoke pubblico.
- Quote finali: generiche **0/giorno, 0/mese**, botaniche **0/giorno, 0/mese**, trial scaduto `-infinity`; output 2.000; una generazione per bozza; riscritture sessione 0. Invariate.
- Nessun comando di generazione o chiamata Gemini/OpenAI/Claude eseguito dall'agente. Il prompt/secret server non modificato; non verificato tramite generazione.

## 8. Residuo concreto e stato PARTIAL

`preview_catalog_lifecycle` per leggere i canali del solo prodotto tecnico ha restituito **500 INTERNAL_ERROR**. Log API conferma l'azione, ma non espone la causa provider dettagliata. Non è stata confermata alcuna archiviazione/rimozione/pubblicazione. Non modificati codice, permessi o segreti per aggirare l'errore. Serve una lettura affidabile di `resourcePublicationsV2` sul medesimo GID per attestare zero canali attivi; nessun nuovo prodotto necessario. Il DRAFT non visibile nel catalogo pubblico non è considerato errore.

La mancata attestazione dei canali impone **PARTIAL** anche se creazione, campi, update e grant Marco sono verificati. UAT editoriale AI e accettazione finale restano separati e pendenti.

## 9. Rollback selettivo

- Frontend: sorgente pubblico precedente verificato `cfc81a1` (rilascio tecnico 4c96b2c su baseline cf134f8), riconosciuto dal bundle `index-BPno5nfS.js`. Ripristinare soltanto i file funzionali del delta frontend di `4ebc55c`, escludendo documenti e file estranei, poi Publish autorizzato. Non tornare al solo 46e33bd: conteneva già SEO non ancora pubblicata.
- API: pacchetto `product-admin-api-rollback-source.tar.gz`, ref d7ed284, manifest e SHA in `rollback-manifest.json`; ridistribuzione nominativa con moduli necessari, senza altre Edge.
- AI: pacchetto `product-admin-ai-rollback-source.tar.gz`, ref 31254e8, manifest e SHA; ridistribuzione nominativa. Secret attuale preservato, nessun ripristino credenziali/config globale.
- Pacchetti ispezionati: soli sorgenti, niente credenziali/sessioni/.env/repository. Sono riferimenti sorgente recuperabili, **non restore runtime collaudato**.
- Nessun rollback eseguito. Il rollback software non annulla scritture Shopify; DRAFT tecnico e bozze/versioni devono restare preservati. Nessuna cancellazione/Restore/migrazione automatica autorizzata.

## 10. Documentazione

Guida Marco e matrice aggiornate; evidenze minimizzate in questa cartella (`preflight.json`, `served-frontend.json`, `technical-readback.json`, `marco-live.json`, `rollback-manifest.json`). Il commit che aggiunge questo verbale è la ricevuta documentale GitHub del mandato. Nessuna PII, sessione o credenziale inserita negli artefatti di collaudo.
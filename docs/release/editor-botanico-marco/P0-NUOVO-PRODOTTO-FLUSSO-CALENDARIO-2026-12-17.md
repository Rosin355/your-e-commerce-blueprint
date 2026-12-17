# P0 — Flusso nuovo prodotto Marco: bozza, calendario e Shopify (17 dicembre 2026)

**Stato: OPEN · analisi basata su screenshot reale e codice frontend. Nessun fix o deploy eseguito.** Baseline produzione: `2461c2079982941aa49a8c9d89d2452e8a0cb3ca`. Conservare PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## Caso reale riproducibile

L'Editor Marco sta creando una scheda *Yucca rostrata* nella pagina `/admin/products/new?bozza=56ca4d0b-85a5-46f0-85c0-9915fdd7f562` (ID bozza letto dallo screenshot dell'utente; confermare dal backend prima di usarlo nelle scritture). Screenshot del titolare del 17 dicembre ore 12:47 italiane: Revisione 5, descrizione breve presente e modificabile; sotto 'Segna come revisionata' si legge 'La bozza resta privata nell’Admin' e 'Le modifiche non sono ancora state inviate a Shopify'. In navigazione catalogo non la trova, ma compare fra le bozze private. Manca calendario dei mesi in questa vista.

### Riscontri da codice

- `src/adminv2/pages/NewProductPage.tsx` instrada il nuovo prodotto al `MarcoBotanicalEditor` quando la query NON contiene `gestione` (linee 45–54 alla baseline).
- `MarcoBotanicalEditor.tsx` per `productId=null` propone collegamento 'Continua alla compilazione della nuova bozza' soltanto quando `canTransfer`; URL di seconda fase `/admin/products/new?gestione=1&bozza=<id>&revisione=<versione>` (linee 355–356 e 405–419). 'Segna come revisionata' non crea automaticamente il prodotto.
- In `NewProductPage.tsx`, modalità `gestione=1`, la sezione **Calendario** esiste (linee 318–355) ed è costruita dalle definizioni `periodo_*` del registro; la creazione interna avviene con `save_new_product` e la separata creazione `create_shopify_draft` dopo esplicita conferma (linee 102–127 e 420–469).
- La sincronizzazione campi nel workspace V4 richiede un prodotto Shopify già mappato e identità verificata; non vale per bozza botanica privata.

## Obiettivi UX/operativi

1. **Percorso leggibile end-to-end:** un wizard guidato o CTA persistente 'Continua alla creazione del prodotto', con step e differenza esplicita fra 'Bozza botanica privata', 'Prodotto salvato nell’Admin', 'DRAFT Shopify verificato', 'Prodotto pubblicato'. Dopo 'Segna come revisionata' mostra prossimo passo, non un vicolo cieco. Preservare fase separata 'Pronta per sincronizzazione' se richiesta dalla policy.
2. **Ricerca senza confusione:** la ricerca del catalogo distingue i prodotti da bozze botaniche senza far pensare che la bozza sia scomparsa. Aggiungere link/risultato chiaramente etichettato di bozza privata nello spazio autorizzato (o ricerca integrata), con filtro proprietario e isolamento utenti; NON renderla prodotto pubblico o accessibile ad altri account per errore. Solo dopo `save_new_product` il prodotto interno entra nella lista catalogo secondo le regole esistenti.
3. **Calendario mesi nel percorso guidato:** presentare la selezione manuale dei mesi di fioritura, potatura ecc. come step richiudibile del nuovo prodotto; conservare i valori attraverso la transizione fra fase botanica e `gestione=1`. Riutilizzare `FieldEditor`, `toggleMonth` e le definizioni runtime `periodo_*`; non inventare mesi da Gemini e non creare mapping nuovi senza verifica. Richiedere conferma delle fonti.
4. **Creazione DRAFT Shopify**: esporre chiaramente il pulsante dopo salvataggio/anteprima del prodotto interno con controllo dei permessi Editor, SKU univoco, dati commerciali obbligatori, idempotency key e ripristino `recover_shopify_draft` se la risposta è incerta. Nessuna pubblicazione LIVE automatica, nessun bypass di verifica o autorizzazioni.
5. **Bozza reale intatta:** revisione 5 e tutti i testi, fonti, decisioni e avvisi conservati; non ripetere generazioni Gemini, non sovrascrivere o clonare in modo silenzioso, nessuna duplicazione Shopify. La nuova scheda può richiedere SKU, prezzo, varianti, formato e categoria prima di crearla (operatore autorizzato). Distinguere il normale flusso di aggiornamento di un prodotto esistente da quello di creazione DRAFT.
6. **Accessi e qualità:** verificare con Editor Marco e Admin; stati loading/error/partial, mobilità Safari/iOS, responsive. Controlli mirati con fixture, nessuna riscrittura dell'Admin V4.
7. **Documentazione:** aggiornare `docs/PROJECT_STATUS.md`, `docs/editor-step1/GUIDA-MARCO.md`, `docs/editor-step1/DESIGNER.md`, questo verbale e matrice Admin→Shopify. Distinguere controlli sintetici da prove effettive.
 
## Procedura attuale provvisoria per Marco

Salvare la revisione 5; completare 'Segna come revisionata' e successivo stato di preparazione, quando disponibile; usare la CTA `Continua alla compilazione della nuova bozza`, oppure la pagina `/admin/products/new?gestione=1&bozza=<id>&revisione=5` dopo avere salvato e verificato lo stato corrente; compilare dati prodotto e il gruppo Calendario, confermare i dati con fonte, eseguire anteprima e 'Salva bozza nell’Admin'; solo dopo esplicita conferma creare `DRAFT Shopify`. Non cliccare ripetutamente in caso di risultato incerto; verificare stato con 'Recupera stato senza ricreare'. Creare DRAFT non pubblica il prodotto nel sito.

## Ambito e criteri di chiusura

**P0 / nessun Publish, deploy Edge, migrazione, AI o scrittura commerciale nell'ambito della sola registrazione.** La correzione frontend in preview può riusare i backend esistenti. Se si scopre una capability reale mancante per Marco, verificare e correggere solo quella; mai dare ruolo Admin per sbloccare. Un collaudo di creazione DRAFT Shopify reale richiede SKU e prodotto espressamente concordati e deve distinguersi dalle fixture. `P0_NEW_PRODUCT_WORKFLOW_READY` solo se i tre problemi sono coperti; `P0_NEW_PRODUCT_LIVE` solo dopo distribuzione e verifica.

Hotfix FAQ del 17 dicembre separato: produzione `2461c20`, documentazione `docs/release/editor-botanico-marco/HOTFIX-FAQ-2026-12-17.md`. FAQ della Gaura ancora da inviare dopo controllo di sicurezza dell'ultima risposta. Non confondere con Yucca rostrata in creazione.

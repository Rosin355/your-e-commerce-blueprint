# Online Garden — fotografia operativa e prossime priorita' (30 novembre 2026)

> **Questa e' la fotografia piu' recente per gli ambiti qui elencati.** I verbali precedenti (12-29 novembre) conservano esiti storici e in alcuni punti indicano ancora "0 clienti" o "0 redirect" perche' precedono i rilasci del 29-30 novembre. Non usarli come fonte dello stato live attuale. Il rilascio di funzionalita' nel progetto Lovable non implica necessariamente che le relative PR Draft siano merged su `main`.

## A. Concluso tecnicamente / operativo oggi

| Area | Riscontro operativo | Accettazione residua |
| --- | --- | --- |
| Archivio privato WooCommerce | Database live: **5.450 clienti, 857 acquirenti, 4.593 senza acquisti, 952 acquisti storici aggregati**; fonte da 5 campi minimi; ricerca/filtri/pagine/export; scheda cliente in **Dialog** pubblicato da Lovable il 30/11, commit `365fd39`, asset `CustomerArchivePage-CrgJndKz.js` | **Titolare e Marco:** eseguire il controllo personale di una scheda/ricerca/esportazione nelle rispettive sessioni; audit senza PII. Stato privacy/retention dell'archivio separato, specie per account senza acquisti |
| Permessi archivio | Due grant nominativi verificati da DB, titolare Admin e Marco Editor; test `woo_archive_access` true per i due account; ruoli catalogo non alterati | Non elevare Marco ad Admin globale come effetto della sola funzione clienti; niente import tramite suo ruolo Editor |
| Shopify rispetto allo storico | **Nessun cliente o ordine Woo creato/sincronizzato su Shopify**, per espressa decisione del titolare. Stato newsletter storica `unknown`, nessun invio | Nessun consenso marketing dedotto dal vecchio acquisto |
| Redirect SEO Woo → Shopify | Cloudflare Worker FULL `3e0b4aff` attivo; **1.113 mapping approvati**, **2.226/2.226 controlli HTTP PASS**, apex e www; URL canonici e UTM verificati. CSV di prova in `docs/seo/recupero-massivo/PROVA-REDIRECT-1113-2026-11-29.csv` sul ramo `codex/woo-recupero-301` | 72 percorsi REVIEW e 225 BLOCKED non pubblicati; analizzare separatamente soft 404 e andamento Search Console 7/14/30/60 giorni |
| Storefront/Checkout | Homepage, catalogo, PDP, carrello, reindirizzamento checkout Shopify, metodi attivati e account cliente separato risultano funzionanti in prove precedenti; DNS/Cloudflare ora operativi | Nessuna prova di pagamento effettivamente acquisito, ordine/email end-to-end certificato o collaudo Safari/iOS conclusivo |

## B. Priorita' residue — ordine consigliato

### P0 — Consegna commerciale e legale
1. **Spedizioni / isole minori.** Verificare e correggere le tariffe sulle localita' insulari con scostamenti noti, inclusi Portoferraio, Lido di Venezia, Pellestrina, Capri, Ischia, Procida, Ponza, Ventotene e Isole Tremiti. Baseline precedente: **42/69 preventivi conformi**, **27 difformi**, da ricontrollare dopo eventuali cambi; non introdurre supplementi indiscriminati a tutta una provincia. Riferimento `docs/release/FINAL-COMMERCIAL-CLOSEOUT-2026-11-22.md`.
2. **Policy e consensi.** Approvare e pubblicare contenuti definitivi di Termini, Privacy aggiornata, Spedizioni, Resi/Rimborsi e Cookie; completare dati commerciali reali e gestione di analytics/consensi (Visitor Analytics e pixel inclusi) prima di dichiarare conformita'. Riferimenti `docs/legal/CLIENT-LEGAL-PUBLICATION-CHECKLIST.md` e report commerciale.
3. **Ordine/checkout/notifiche.** Eseguire un collaudo autorizzato con un ordine controllato, distinguendo sandbox/denaro vero, verificando contenuto/ricezione delle email cliente e staff, tracciamento Shopify e assenza di evasione/etichette automatiche indesiderate; ad oggi e' verificata soprattutto l'apertura del checkout. Safari/iOS, logout e isolamento tra account staff e customer da ricontrollare.

### P1 — Accettazione Admin, schede prodotto e sync Shopify
4. **Marco UAT.** Effettuare una prova autentica con il suo account: clienti storici (ricerca/scheda/export) e flussi principali Admin V2 (bozza, editor, permessi, immagini e varianti); registrare il suo esito di accettazione senza impersonare l'account.
5. **Metafield Shopify.** Rivedere e completare la PR [#78](https://github.com/Rosin355/your-e-commerce-blueprint/pull/78) per salvataggio/sync dei campi editoriali e verifica della visibilita' sulla PDP pubblica; la PR e' Draft, candidate testati in isolamento ma non una prova di pubblicazione live. Evitare modifiche arbitrarie a prodotti/pagamenti.
6. **Editor AI V3.** La PR [#83](https://github.com/Rosin355/your-e-commerce-blueprint/pull/83) e' Draft/READY_FOR_UAT isolato, non attestata come distribuita in produzione. Verificare qualita' descrizioni, fatti botanici, proposta-per-sezione, accetta/rifiuta/rigenera e protezioni; collaudare prima di qualsiasi merge/deploy. La #79 e' review dell'editor per campo. Nessuna pubblicazione automatica.

### P2 — SEO, documentazione, monitoraggio
7. **Monitorare indicizzazione e soft-404.** Ricontrollare eventuali URL non mappati che restituiscono HTML 200 con pagina inesistente; evitare redirect indiscriminati. Rivedere i soli 72 REVIEW con dati certi; non forzare 225 BLOCKED. Seguire Search Console senza promettere posizionamenti.
8. **Allineare GitHub con il live.** PR [#84](https://github.com/Rosin355/your-e-commerce-blueprint/pull/84) (archivio) e [#82](https://github.com/Rosin355/your-e-commerce-blueprint/pull/82) (redirect) risultano ancora Draft e con descrizioni di pre-release non allineate al live; riconciliare i diff effettivamente pubblicati da Lovable con le PR prima di merge. Non fare merge ciechi su main e non retrocedere il frontend live.
9. **Newsletter futura, non attuale.** Conservare archivio Woo separato da Shopify; stabilire base giuridica, gestione consensi/revoche e integrazione provider solo successivamente. I 5.450 indirizzi non sono 5.450 iscritti marketing.

## C. Esplicitamente fuori dal perimetro di questa chiusura

- **Ordini WooCommerce singoli:** fonte incompleta/corrotta, 0/953 transazioni importate; per decisione del titolare **non** importarli in Shopify ne' usarli per creare account Shopify. I 952 conteggi storici dell'archivio non ricostruiscono il dettaglio degli ordini.
- **Backup:** snapshot Lovable visibili; nessun test di restore live effettuato. Non dichiarare una ripristinabilita' provata senza evidenza.
- **Percentuale SAL:** il valore storico ufficiale registrato **57,75%** e' riferito a un piano anteriore a questi rilasci e non e' stato ricalcolato; NON attribuire un nuovo valore numerico senza ripesatura delle voci e accettazione del cliente. Stato complessivo **PENDING_CLIENT_ACCEPTANCE**.

## D. Prossimo ciclo di lavoro raccomandato

**Primo intervento: spedizioni nelle localita' insulari, con i casi gia' misurati e senza cambiare Shopify finche' la soluzione sia verificata.** Poi policy/consenso, ordine controllato/notifiche, prova autentica con Marco e gate metafield/AI. Il lavoro SEO 301 e l'import clienti Woo non vanno riaperti salvo regressioni o richieste esplicite.

**Fonti operative:**
- Rilascio modale: `docs/migration/admin-clienti-operativo/FIX-SCHEDA-MODALE-2026-11-30.md` nel progetto Lovable
- Studio SEO completo: `docs/seo/recupero-massivo/README.md` ramo `codex/woo-recupero-301`
- Checklist commerciale: `docs/release/PROJECT-CLOSEOUT-CHECKLIST.md`
- Requisiti legali: `docs/legal/CLIENT-LEGAL-PUBLICATION-CHECKLIST.md`
- Report spedizioni/analytics: `docs/release/FINAL-COMMERCIAL-CLOSEOUT-2026-11-22.md`

**Privacy:** nessun dato anagrafico, CSV personale, email privata, UID staff o credenziale in questo documento.

## E. Addendum confermato 30/11 — Nuovo Editor botanico Marco

- **Release tecnica confermata da report Lovable:** `d31c881`; commit finale documentale `cf134f8`; asset frontend `index-CfPBeTYW.js`. Migrazione `0026_marco_editor_workspace_budget.sql` applicata, `0027` solo ricevuta commentata; Edge distribuita **solo** `product-admin-ai`. PR #83 riferimento candidato `e49f512` (non confondere con merge su `main`).
- **Verifica indipendente in sola lettura sul DB Lovable Cloud**: `public.marco_editor_budget` contiene `day_calls=0`, `month_calls=0`, `day_tokens=100000`, `month_tokens=1000000`, `product_generations=2`, `session_rewrites=3`, `output_tokens=2000`. La quota **zero chiamate** blocca nuove generazioni, a prescindere dai massimali token; `marco_editor_usage`: **0 inviate e 0 prenotate**. `marco_editor_drafts`: **1 bozza** salvata, revisione massima **3**. Non divulgare contenuto o PII della bozza tecnica.
- **Archivio storico preservato:** query aggregata conferma **5.450 clienti**, di cui **857** acquirenti, e **952** acquisti totali. Shopify, DNS/Worker, checkout e catalogo non sono stati modificati da questa verifica.
- **Ambito concluso:** infrastruttura editor privato + salvataggio/versioni + ACL/quote; la prova di salvataggio/reopening e' stata effettuata dal rilascio Lovable su account titolare in preview DB operativo, non e' un test personale con Marco sul dominio.
- **Ambito pendente:** login personale di Marco e prova manuale di editing/salvataggio/riapertura; poi **una sola generazione Gemini esplicitamente autorizzata** con limite strettissimo, dopo verifica del costo. Il primo benchmark live della nuova versione NON e' stato eseguito. Il limite di 2000 token output potrebbe troncare una scheda in 20 sezioni. Resta **PENDING_CLIENT_ACCEPTANCE** e il SAL numerico storico **57,75%** non ancora ricalcolato.
- **Evitare:** merge integrale della PR #83 su `main` (rami divergenti), pubblicazioni Shopify, rilancio massivo su ~800 prodotti, apertura prematura del pilota 12/18, alterazione dei permessi Marco, cambio provider o quota AI senza esplicita decisione di spesa.

**Riferimenti:** [verbale candidate PR #83](https://github.com/Rosin355/your-e-commerce-blueprint/blob/e49f512c0a20304925e57db619db9b4de4677e56/docs/release/editor-botanico-marco/README.md), [rilevamento preflight DB](https://github.com/Rosin355/your-e-commerce-blueprint/blob/codex/ai-product-editor-v3-20261127/docs/release/editor-botanico-marco/VERIFICA-GO-SELETTIVO-2026-11-30.md).

## F. Riscontro UI manuale titolare - 30 novembre 2026

- Il titolare ha aperto il nuovo editor botanico sul portale pubblicato e ha condiviso una schermata di `/admin/products/new` con pianta di prova **Yucca filamentosa**. Il flusso di inserimento manuale e' visibile e giudicato dall'utente piu' semplice; **non e' stato eseguito il collaudo del provider AI**.
- La schermata mostra **\"Limite AI raggiunto\"** e **\"Modifiche da salvare · Bozza interna\"**: il primo e' il blocco previsto per le quote a zero, il secondo indica che **non e' ancora attestato il salvataggio e la riapertura di questa specifica prova del titolare**. Non confondere con la bozza tecnica gia' verificata nel rilascio.
- Verifica SQL read-only sul DB live: `marco_editor_budget.day_calls=0`, `month_calls=0`, `output_tokens=2000`, `marco_editor_usage=0` (0 inviate), `marco_editor_drafts=1` (max revision 3). Nessun limite AI modificato.
- **Prossima azione:** il titolare salva e riapre questa bozza; successivamente una **sola generazione** Gemini puo' essere abilitata soltanto su consenso distinto di spesa, senza batch sugli ~800 prodotti. Al termine ripristinare quota a zero e osservare token, qualita' delle 20 sezioni ed eventuali troncamenti. Marco continua UAT personale con il suo ruolo Editor. Nessun Publish o modifica a Shopify richiesti.


## G. Pilot Gemini Yucca - una richiesta riservata 30/11

**Autorizzazione esplicita titolare** nella chat del progetto: abilitare **una sola generazione AI** per il collaudo di `Yucca filamentosa`, senza sbloccare il catalogo. Operazione eseguita direttamente sul DB Lovable Cloud del progetto operativo, con verifica post-scrittura.

- Bozza bersaglio: l'unica bozza `Yucca filamentosa` del titolare, gia' salvata come bozza interna; **non** creare una nuova scheda per questo test. Il testo sorgente della bozza resta invariato. Limitazione applicata a account Admin titolare, ID bozza originale e operazione `sheet` senza esporre UUID o altre PII in documentazione condivisa.
- Parametri effettivi della riga `marco_editor_budget` in produzione: **`day_calls=1`, `month_calls=1`, `day_tokens=12000`, `month_tokens=12000`, `product_generations=1`, `session_rewrites=0`, `output_tokens=2000`**. La funzione `marco_editor_reserve` gestisce la prenotazione atomica e rifiuta ulteriori richieste dopo il primo inserimento in ledger. Nessun retry automatico autorizzato. L'account e' stato vincolato mediante `CHECK` temporaneo su `public.marco_editor_usage` (`marco_editor_pilot_yucca_owner_only`) per evitare che la quota condivisa venga consumata da Marco o da altri prodotti; questo vincolo deve essere rimosso o sostituito attraverso una futura **migrazione operativa controllata** prima del rilascio del pilota piu' ampio.
- Verifica post-write: budget come sopra; il vincolo esiste sul database; la bozza autorizzata esiste; **ledger 0 prenotazioni / 0 chiamate inviate**. **Il test AI reale NON e' stato eseguito dall'assistente**. Il titolare puo' ora fare un solo click `Genera scheda con AI` dalla bozza gia' salvata e condividere soltanto diagnostiche e anteprima, non token.
- **AVVISO DI MIGRATION DRIFT:** l'operazione diretta via `query_database` ha aggiunto un `CHECK` sul DB live **senza una corrispondente registrazione nella cronologia migrazioni Drizzle**. Lovable segnala che un futuro schema migration potrebbe fallire se crea lo stesso oggetto. **Non aggiungere ora un file Drizzle che ripeta questo DDL.** Dopo il test, registrare in un successivo rilascio Lovable la rimozione dell'oggetto temporaneo mediante il canale di migrazione supportato; in caso di conflitto migrazioni/esistenza oggetto contattare supporto Lovable. Non eseguire un DROP casuale o introdurre migratori concorrenti.
- **Chiusura obbligatoria pilot:** dopo la prima generazione verificare ledger, costo/token reali e output, poi riportare le quote `day_calls/month_calls` a zero e organizzare la rimozione del vincolo temporaneo in modo coerente con Drizzle. Solo dopo esito soddisfacente valutare un pilota di 12 prodotti / massimo 18 chiamate con un nuovo GO del titolare.
- Non sono stati pubblicati frontend/Edge in questa operazione; nessuna modifica a Shopify, 5.450 clienti WooCommerce, ruoli staff o Cloudflare; salvo il vincolo temporaneo e il budget, nessun altro dato aggiornato.

**Accettazione:** `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75% invariato, benchmark Gemini ancora da effettuare.

### Rettifica quota token pilot — 30 novembre 2026

Dopo riscontro del titolare sull'interfaccia **Yucca filamentosa** (20 sezioni vuote e messaggio "Limite AI raggiunto"), verifica read-only ha confermato **zero prenotazioni e zero invii Gemini**, pur con `day_calls=1`, `month_calls=1`. Il componente `MarcoBotanicalEditor` conserva messaggi locali di errore fino a un nuovo caricamento della bozza: il vecchio avviso puo' quindi persistere anche dopo lo sblocco lato DB. **Non confondere l'avviso UX con addebito.**

Il cap preventivo di token era 12.000/giorno e mese; per evitare un falso blocco prima dell'unica chiamata (il server prenota una stima del prompt + output), il titolare ha gia' autorizzato una sola prova. E' stato applicato un aggiornamento **solo ai limiti di token**: `day_tokens=30000`, `month_tokens=30000`; invariati `day_calls=1`, `month_calls=1`, `product_generations=1`, `session_rewrites=0`, `output_tokens=2000`. Rimane il vincolo temporaneo DB su **account titolare + sola bozza Yucca + operazione sheet**. Verifica post-write: **0 prenotazioni, 0 chiamate inviate**, vincolo presente. Nessun deploy/publish/generazione effettuati. 

I 30.000 token sono **tetto di prenotazione**, non token consumati o garanzia di costo: il limite effettivo di output per singola chiamata rimane 2.000 token; non riapre altre generazioni. Per il test: ricaricare la bozza `/admin/products/new?bozza=...` tramite menu **Bozze salvate**, verificare che l'avviso sparisca; premere una sola volta "Genera scheda con AI" e, in caso di errore, fermarsi e leggere ledger senza retry. Dopo il test richiudere quota e pianificare pulizia vincolo DB mediante percorso migrazioni Lovable per risolvere drift (non aggiungere migrazione che replichi DDL già applicato).

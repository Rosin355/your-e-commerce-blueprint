# Admin Marco UX/UI V2 · verbale candidato del 5 dicembre 2026

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Branch `codex/admin-marco-ux-v2`. Il candidato riguarda la compilazione e il riscontro delle operazioni. Il collaudo personale di Marco rimane aperto.

## Origine del blocco sulla Yucca

Sulla scheda Yucca gloriosa già aperta in produzione, la sessione del titolare mostrava «Modifica» disabilitato. Per «Informazioni di cura» la motivazione accessibile era «Il campo non è abilitato nella fase di collaudo». La lettura delle capability nominative ha confermato che il titolare ha il grant generale edit ma non il grant per care_info. L’operatore Editor ha edit e tutte e sei le destinazioni della parità Dalia. Le sei righe dei valori correnti sulla Yucca risultavano assenti. La scheda è stata soltanto consultata.

Il codice della baseline restituiva già 0 per una riga assente. Il blocco osservato deriva dal perimetro nominativo e dalla motivazione canary riutilizzata in modalità ordinaria. Un secondo problema, riprodotto nella fixture, era la dipendenza di FieldCard dalla versione di lettura non nulla. Il candidato distingue queste condizioni.

| Condizione | Comportamento |
|---|---|
| Grant ordinario assente | Motivo leggibile accanto al campo. Il server nega il comando. |
| Campo assente e autorizzato | La Edge emette expectedUpdateVersion = 0. La pagina usa il token e conserva il valore Shopify visibile come base. |
| Token mancante o incoerente | La pagina invita alla rilettura. Il client non converte null in zero. |
| Valore esistente | Il token deve coincidere con la versione positiva letta. Una modifica concorrente richiede riconciliazione. |
| Primo salvataggio collegato | La preparazione dell’approvazione verifica il valore remoto confrontandone il digest. La RPC esistente registra valore, versione 1 e storico. |
| Invio dei campi salvati | Il riepilogo espone valore remoto, valore approvato e destinazione derivata dalla allowlist Edge. Si selezionano i campi e si conferma. Il server controlla nuovamente identità, grant, versione e digest. |

Le sei destinazioni sono Specifiche rapide, Origini e habitat, Conosci meglio la tua pianta, Come prendersene cura, Informazioni di cura e Curiosità. Il pulsante AI diretto segue l’ammissibilità per campo già stabilita dal backend. Le proposte botaniche separate restano disponibili nella scheda privata secondo la policy V1.

## Registro SSNTL

Installazione shadcn in una copia di staging, con il namespace configurato in components.json. Comando riproducibile con il registro configurato:

```sh
pnpm dlx shadcn@latest add @ssntl/toast @ssntl/island
```

I componenti sono distribuiti come sorgente dal registro. I digest SHA-256 identificano gli item installati. Il lockfile npm blocca Sonner 2.0.8, Hugeicons React 1.1.10 e core-free-icons 4.4.0. Le primitive pulsante e cn sono quelle già presenti nel progetto. Gli adattamenti locali riguardano React 18, i token CSS Tailwind 3, la lingua e il posizionamento. [Documentazione Toast](https://ui.ssntl.app/docs/components/toast) · [Manifest Toast](https://ui.ssntl.app/r/toast.json) · [Manifest Island](https://ui.ssntl.app/r/island.json)

| Item | SHA-256 del manifest |
|---|---|
| @ssntl/toast | `3ec2194b3a9a8fee346acfbb503e7f8dd41c3bc184683f13551446b97f52faa7` |
| @ssntl/island | `5677a43f494c7e251ed3a580fee1a4a2047912f7904bc9a6ae47d87b860e48c0` |

## Operazioni e messaggi

| Operazione | Durante l’attesa | Esito mostrato |
|---|---|---|
| Testi, botanica, SEO e calendario | Salvataggio in corso | Modifiche salvate dopo ricevuta. I conflitti conservano il testo locale. |
| Generazione o rigenerazione | Preparazione proposta | Proposta da revisionare. I fatti e i valori già accettati restano disponibili. |
| Accettazione, rifiuto, trasferimento locale | Azione immediata | Messaggio sulla compilazione locale. Il salvataggio ha una conferma distinta. |
| Bozza botanica o nuova scheda | Salvataggio della bozza | Bozza salvata in Admin. |
| Creazione o recupero DRAFT | Creazione o verifica della stessa operazione | Bozza verificata soltanto con VERIFIED_DRAFT. In caso incerto si rilegge l’operazione originale. |
| Upload | Caricamento immagine, inclusa l’elaborazione | Conferma dopo READY e URL disponibile. Attesa indeterminata, senza percentuali o annullamento fittizi. |
| Sincronizzazione | Verifica Shopify | Conferma con ricevuta SYNCED. Rilettura incerta o mancante produce «Verifica necessaria». |
| Consumi del titolare | Lettura dei consumi tramite toast.promise | Conferma o errore persistente. Le autorizzazioni e il conteggio restano quelli del servizio. |

Un Toaster nel root ospita sia le ricevute sia l’Island aggregata. Gli ID delle operazioni aggiornano il messaggio esistente. Successi e informazioni durano sei secondi, gli errori richiedono chiusura. Il riepilogo Shopify consente di controllare l’esito di ciascun campo anche dopo una riuscita parziale.

## Verifiche e limiti

Typecheck e build Vite. Compilazione Deno delle due Edge. Test Node con rete bloccata, Deno con provider simulato e PostgreSQL temporaneo su socket. I test coprono parità Dalia/Yucca, tipi JSON, calendari, revisione, permessi, duplicati, storico, policy AI V1 e ledger. Per la vecchia fixture UAT l’attesa sul testo del secondo rifiuto è stata allineata al messaggio neutro già presente nella baseline. I due digest del payload B/C rimangono identici.

Chromium usa risposte sintetiche per Admin, AI e Shopify. Le verifiche a 390 e 1280 px coprono primo salvataggio senza invio, proposta accettata o rifiutata, conferma delle destinazioni, visibilità degli errori, focus iniziale, Alt+T, chiusura accessibile da 48 px, persistenza oltre sei secondi, ingombro orizzontale e chiusura dell’Island. La PDP e il checkout non hanno modifiche applicative. L’acquisto reale, VoiceOver e il gesto fisico su iPhone non sono stati collaudati.

| Prova | Risultato sul candidato |
|---|---|
| TypeScript, build Vite e compilazione delle due Edge | Superati. Vite segnala chunk oltre 500 kB. |
| Node con rete bloccata | 129 superati |
| Deno, workspace, prompt congelati e servizi operativi | 39 superati |
| PostgreSQL temporaneo | Due suite superate. Sei prime scritture, rollback con storico, quote, replay, concorrenza e sospensione. |
| Chromium, gestione e AI Editor | 36 superati nella configurazione di gestione. I due casi esclusivi della modalità Marco sono stati eseguiti separatamente con il flag attivo e sono passati entrambi. |
| Chromium, Editor, PDP, Marco, Toast e Island | 33 superati con il flag Marco attivo. |

## Rilascio Lovable e rollback

1. Conservare come riferimento operativo il candidato parità `5ccec7aa18b84e9f64ab6d04da03227de0b87462`, l’import Lovable `a91ea42` e la revisione documentata `50cf8698364f91098e77be0260aa124e56714288`. Il sito serviva `index-zrzhSjSU.js` e il dettaglio Admin `ProductDetailPage-CN0ciNPo.js`. Il verbale precedente registra `product-admin-api` con digest sorgente abbreviato `99beb8e9…e2b2d5`. L’API di gestione ha restituito 403 per il numero di versione distribuito. Prima del GO operativo acquisire nel pannello la ricevuta e il rollback di quella funzione.
2. Importare esclusivamente il delta UX sopra la release di parità, conservando configurazione e verbali già presenti su Lovable. Nessuna migrazione o variazione di grant. La funzione interessata è product-admin-api con capabilities e serializers. La funzione AI, le quote e i servizi di scrittura Shopify mantengono le versioni esistenti.
3. Nella finestra autorizzata distribuire prima la Edge retrocompatibile. Verificare in lettura per Marco token 0 e destinazione su un campo mancante e per l’account escluso token nullo e motivazione. Fermarsi in caso di divergenza.
4. Pubblicare il frontend della stessa revisione con i flag Admin operativa e Marco già attivi. Registrare SHA, ID Edge e bundle. Aprire Yucca con Marco, controllare le azioni e chiudere il riepilogo senza invio. Una prova con salvataggio, generazione, invio Shopify o acquisto richiede il relativo perimetro autorizzato.
5. Se la coppia non supera il controllo, ripristinare il frontend precedente e poi product-admin-api dalla release parità registrata. Rileggere la scheda e verificare la disponibilità delle azioni secondo l’account. Conservare le righe già salvate, lo storico e le ricevute. Non eseguire il rollback SQL della parità per ritirare questa UX.

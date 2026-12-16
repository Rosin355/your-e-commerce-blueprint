# Admin V4 — correzione prioritaria del salvataggio e invio Shopify

16 dicembre 2026 · **ADMIN_V4_SAVE_FIX_READY · ADMIN_V4_UNIFIED_SHOPIFY_SYNC_READY** · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## Candidato in anteprima

- Produzione di riferimento `0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0`. Il dominio onlinegarden.it serve ancora `index-Cc9HQR3b.js`. Backend C.2 e validatore invariati.
- [Codice e fixture](https://github.com/Rosin355/your-e-commerce-blueprint/commit/892f6121af98dd5c9df7d9b16a02c5a832b7061c) su `codex/ripresa-admin-marco-20261214`. Test in `scripts/browser/marco-v4.spec.ts` e `scripts/tests/marco-v4.test.ts`.
- [Delta preview](https://github.com/Rosin355/your-e-commerce-blueprint/commit/d31229e94f0952c849ac16fdfe4e1fd79a1a6467) su `codex/navbar-categorie-footer`. Lovable ha completato la sincronizzazione di `d31229e94f0952c849ac16fdfe4e1fd79a1a6467`, figlio diretto della produzione. Git e Lovable confermano sette file sotto `src/adminv2`. Test e documenti restano sul ramo dedicato.
- Nessun Publish, deploy Edge, intervento sul database, richiesta a pagamento all’agente Lovable, generazione Gemini o scrittura Shopify. La verifica del candidato usa API simulate. Nessun collaudo operativo sulle schede reali.

## Comportamento verificato

**Salvataggio.** `MarcoBotanicalEditor.tsx` confronta la copia con il documento confermato da `marco_save`. Una risposta in conflitto lascia la copia modificabile e protetta. Gli avvisi distinguono modifiche editoriali, modifiche del catalogo, proposte temporanee e operazioni in corso. I dati vuoti non causano un falso avviso di perdita. Il browser gestisce il testo nativo di `beforeunload`. `FieldCard.tsx` riconosce il ripristino dei mesi iniziali.

**Riepilogo.** `ProductDetailPage.tsx` e `MarcoProductWorkspace.tsx` uniscono i campi salvati e autorizzati del catalogo alla proiezione della revisione persistita tramite `lib/marcoSync.ts`. Le proposte di sessione non sono sorgenti del trasferimento. I valori manuali già in attesa di invio hanno precedenza sulla proiezione concorrente. I mesi provengono esclusivamente dal catalogo. Non si inviano cancellazioni. Le destinazioni provengono dal server.

**Conferma.** `ProductReview.tsx` riusa `marco_open`, `marco_save` e il flusso `prepare_catalog_approval` → `update_field` ove necessario → `sync_field`, con approvazione server per ciascun comando. La selezione parte vuota. Se la scheda non è pronta, l’operatore deve confermare la revisione complessiva e il passaggio a pronta. L’invio dei soli campi catalogo non effettua transizioni. Prima delle scritture si controllano identità, GID, revisione, versioni, destinazioni e hash di riferimento.

**Ricevute.** `lib/adminApi.ts` attende la rilettura richiesta dal riepilogo prima di notificare il successo. L’invio è sequenziale. Al primo errore si arresta e distingue i campi verificati, quelli non aggiornati e gli esiti incerti. I passaggi già completati possono restare salvati in Admin. Nessun nuovo tentativo automatico.

## Controlli del 16 dicembre

| Controllo | Esito |
|---|---|
| Typecheck e build Vite sulla base pubblicata con il delta Admin | Superati. Avvisi non bloccanti su classi Tailwind e dimensioni dei bundle |
| Node con rete disabilitata | 72/72. Proiezioni, tipi, campi protetti, grant, mesi equivalenti e creazione con versione zero |
| Deno senza rete | 6/6 sul contratto del workspace |
| Playwright locale | 50/50. Admin, Editor, archivio, storico, trasferimento precedente, PDP e scheda V4 a 390, 768, 1280 e 1440 px |

Le fixture riproducono il caso Chamaedorea con 18 accettate, 5 mancanti e una proposta da verificare, e Rosa con revisione 3 pronta. Verificati anche la selezione parziale, il doppio clic, il cambio di GID, hash o revisione, la risposta incompleta e la discordanza tra ricevuta e rilettura. La sincronizzazione effettiva su un negozio reale resta fuori dal collaudo.

## Ripristino selettivo

In caso di ritiro, verificare la HEAD del ramo Lovable e invertire solo `d31229e`, preservando eventuali commit successivi. Non occorre ripristinare dati o funzioni. L’anteprima resta separata dalla produzione fino all’approvazione.

## Registrazione iniziale del 15 dicembre 2026

## Segnalazioni del titolare

- Chamaedorea Elegans, SKU OG_147243, ID interno 120a7bef-8d69-4348-b119-206b2ad9525b: dopo Salva bozza compare ancora "Uscire senza salvare le modifiche?". Screenshot: 18 proposte accettate, 5 dati mancanti, una proposta da verificare.
- Rosa Maizner Fastnacht, SKU OG_999567: revisione 3 pronta per sincronizzazione, ma pulsante Aggiorna Shopify disabilitato. Il titolare riferisce che una sincronizzazione del calendario stagionale è arrivata al sito.
- Requisito: completare la revisione e l'invio dalla stessa pagina V4, senza tornare all'editor catalogo e senza ripetere l'approvazione campo per campo.

## Evidenze dal codice pubblicato 0c8c8c9

- MarcoBotanicalEditor.tsx: il salvataggio azzera dirty, ma leave e beforeunload considerano anche pending/hasPending e workspace.editing. Proposte temporanee non equivalgono a modifiche persistite non salvate.
- MarcoProductWorkspace.tsx: changed include dirty e openKeys; il pulsante principale dipende anche da c.syncCount, c.editing e c.canSync. In stato ready il trasferimento viene mostrato separatamente in fondo alla pagina.
- ProductDetailPage.tsx: syncCount conta i campi catalogo già approvati e salvati, non i campi della revisione botanica approvata; prepared e working sono stati locali distinti.
- MarcoCatalogTransfer.tsx e ProductReview.tsx: preparazione manuale e salvataggio/sync sono ancora operazioni separate. Occorre orchestrare i contratti esistenti, senza bypassare approvazioni o autorizzazioni.

## Criteri del hotfix

1. Salva bozza aggiorna lo snapshot persistito e lo stato dirty per le modifiche effettivamente confermate dal server. Se restano proposte temporanee non salvate, avviso specifico sul loro possibile scarto, non un falso avviso sui testi già salvati. Chiusura esplicita di proposte vuote; nessuna cancellazione silenziosa dei testi esistenti.
2. Una revisione pronta con contenuti mappabili abilita Aggiorna Shopify se autorizzata. La stessa schermata presenta un riepilogo unico, confronto valori/destinazioni, selezione esplicita e una sola conferma finale; orchestrare salvataggio, transizioni consentite, proiezione e trasferimento senza nuova navigazione o nuova approvazione individuale. Nessuna approvazione implicita di informazioni non revisionate.
3. Preservare mapping, versioni, baseline hash, GID, grant, conflitti, dati commerciali, avvisi irrisolti, tipologie e contenuti già sincronizzati. Escludere campi senza variazioni, mancanti, rifiutati, protetti o non autorizzati. Gestire gli esiti parziali e rilettura prima di retry; non dichiarare atomicità se il backend invia per campo.
4. Aggiornare stato e ricevute dopo successo; non mostrare "Il prodotto non è pubblicato" per prodotti Shopify attivi quando si salva solo una bozza editoriale.
5. Test automatici mirati con fixture; non modificare le schede reali, non effettuare nuove chiamate AI, non fare scritture Shopify di prova. Preservare frontend pubblico e C.2. Aggiornare guida Marco, designer, PROJECT_STATUS e verbale V4 al completamento.

La registrazione iniziale del 15 dicembre descriveva i difetti prima della correzione. Per l’esito fa fede il verbale del 16 dicembre.

# Admin V4 — correzione prioritaria del salvataggio e invio Shopify

15 dicembre 2026 · OPEN / HOTFIX DA IMPLEMENTARE · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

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

Questo documento registra il difetto, non attesta una correzione. Nessun codice, backend, Shopify o produzione modificati da questa registrazione.

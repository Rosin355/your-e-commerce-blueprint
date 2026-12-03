# Collaudo personale del titolare · Una bozza Yucca

**Da eseguire dopo il rilascio coordinato e l’autorizzazione alla singola generazione.** Verifica che i suggerimenti Admin siano a 0/0 e che soltanto lo slot botanico sia a 1/1, associato al tuo UUID, alla tua bozza privata e alla scadenza concordata. Senza questa conferma fermati prima del pulsante AI.

1. Accedi all’Admin come titolare con ruolo e grant Editor già attivi. Apri **Bozze salvate** e scegli una tua bozza privata di prova senza prodotto collegato. Annota ID, revisione e contenuto iniziale. Il ruolo Admin da solo non conferisce il grant.
2. Inserisci **Yucca filamentosa** e i 28 testi documentati, una riga per fatto, senza URL nei dati inviati. Mantieni i riferimenti originali per il confronto. Inserisci o annota un titolo SEO manuale riconoscibile. Salva la baseline e prendi nota della revisione. [Dataset di riferimento](../../../scripts/offline/editor-qualita/yucca.ts)
3. Chiedi al responsabile della finestra conferma della coppia pubblicata, del prompt C server e della quota autorizzata. Premi una sola volta **Genera scheda completa con AI**. Nessuna rigenerazione durante il collaudo. In caso di timeout o risultato dubbio fermati.
4. Conta i venti titoli. Leggi la descrizione lunga e, nelle FAQ, ogni domanda con la sua risposta. Apri **Testo integrale generato**, verifica gli indici e il testo delle fonti. Controlla le affermazioni evidenziate e la motivazione dei campi `REVIEW_REQUIRED` presenti. Se mancano fonti, FAQ complete o avvisi attesi, annotalo senza generare di nuovo.
5. Confronta proposta e **Testo attuale della bozza**. Prima di accettare, il secondo deve ancora contenere la baseline. Correggi manualmente la proposta di **un solo campo**, accetta quel campo e rifiuta la proposta di un altro. Annota i due titoli, il testo corretto atteso e il valore precedente del campo rifiutato.
6. Premi **Salva bozza**, ricarica e riapri la stessa bozza. Verifica una nuova revisione, il testo corretto del solo campo accettato, l’originale AI e le fonti conservati, il valore precedente del campo rifiutato e la SEO manuale identica. Gli altri suggerimenti pendenti possono scomparire alla ricarica.
7. Lascia la bozza privata. Non usare sincronizzazione o pubblicazione. Il responsabile verifica nel periodo della prova una sola prenotazione botanica attribuita al tuo utente e alla tua bozza, chiusura automatica a 0/0, la revisione intenzionale e l’assenza di eventi di pubblicazione o scritture Shopify associati alla prova. Registrare esito editoriale, tecnico e anomalie separatamente.

## Riscontro visivo per il designer

Il comando di generazione crea proposte accanto al testo corrente. `SUPPORTED` richiede comunque una scelta umana. `REVIEW_REQUIRED` conserva la frase e mostra il motivo del dubbio. `MISSING` mantiene visibile la sezione vuota. Una risposta FAQ segnalata resta leggibile. **Accetta campo** modifica la bozza in memoria; **Rifiuta proposta** la lascia com’era; **Salva bozza** crea la revisione persistente. Se appare soltanto **Collaudo editoriale C** in sola lettura, è il percorso nominativo UAT: fermarsi prima del salvataggio e segnalare la configurazione.

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

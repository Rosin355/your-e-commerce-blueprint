# Preflight Gemini C per Hibiscus syriacus ‘Woodbridge’

**14 dicembre 2026 · BLOCKED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

Il controllo riguarda il percorso botanico dell’Admin Online Garden. Sono stati consultati la sessione Admin già aperta sul dominio pubblico, il database operativo tramite sole SELECT, i metadati accessibili e il sorgente applicativo. Il preflight ha effettuato zero prenotazioni e zero invii al gateway AI. Le sole modifiche sono documentali.

| Controllo | Evidenza e risultato |
| --- | --- |
| 1. Prompt del backend | L’ultima attivazione documentata è C, il 3 dicembre. Nel sorgente ordinario C richiede `MARCO_EDITOR_PROMPT=C`, altrimenti viene selezionato B. La presenza di `MARCO_C_UAT` impedisce il percorso sul servizio remoto nel codice esaminato. L’accesso di gestione disponibile non permette di verificare i metadati correnti della Edge su questo progetto. La ricevuta del gateway non distingue B da C. Variante attiva oggi non attestata. |
| 2. Modello | L’ultima ricevuta botanica inviata, del 5 dicembre alle 12:22 CET, ha esito `ok` e riporta `google/gemini-3-flash-preview` sia nella richiesta sia nella risposta. È anche il valore predefinito del sorgente. Il valore effettivo per la prossima richiesta dipende da `ADMIN_AI_MODEL` e resta da confermare sul servizio distribuito. |
| 3. Quote botaniche | Alle 12:47 CET la riga di policy indicava versione 1, AI non sospesa e tetto di uscita di 2.000 token. I valori botanici configurati di 2 chiamate/giorno e 6/mese sono soglie pilota. Nella funzione di prenotazione presente nel database il ramo ordinario V1 non applica tetti giornalieri o mensili. Restano i controlli per operatore su frequenza e concorrenza. |
| 4. Residuo dell’account in uso | Sul dominio pubblico era visibile l’avviso consumi riservato al profilo titolare con ruolo Admin. Il pannello segnalava un errore di lettura. La verifica indipendente sul database alle 12:51:23 CET ha confermato i permessi di generazione sul campo descrizione. Nella finestra mobile di 60 secondi risultavano 0/5 prenotazioni workspace e 0/5 sul contatore condiviso delle richieste confermate e delle riserve prodotto. Nessuna richiesta in corso nella finestra di 2 minuti. Erano quindi disponibili 5 posizioni nei contatori di frequenza, con una sola generazione attiva alla volta. Invii botanici dell’account nelle finestre UTC: 0 oggi e 3 nel mese. Residuo giornaliero/mensile non applicabile in V1. Il saldo economico del gateway non è attestato da questi contatori. |
| 5. Woodbridge e Shopify | La ricerca sul nome della cultivar ha individuato due prodotti interni attivi distinti, entrambi non di tipo variante, con scheda collegata, nome e appunti presenti. Le revisioni osservate sono 1 e 2. La scheda aperta nel browser riguardava Yucca. Occorre identificare il prodotto Woodbridge desiderato prima dell’avvio. Nel sorgente `marco_generate` restituisce una proposta e registra il consumo interno. Il percorso non invoca mutazioni Shopify. La presenza di appunti non attesta la validità dei singoli fatti. |
| 6. Numero di chiamate | Nel percorso esaminato il clic esplicito sulla generazione della scheda crea una chiave di richiesta. Il frontend blocca il doppio avvio durante l’operazione. Il backend verifica la revisione e prenota in modo atomico. L’operazione ammessa effettua un solo POST al gateway per scheda e SEO insieme. Non risultano ritentativi automatici né generazioni per singola sezione concatenate. Un rifiuto prima dell’invio produce zero chiamate. Una rigenerazione manuale è un’altra azione. Verifica del codice, senza prova a consumo. |

## Condizioni per chiudere il preflight

Servono un riscontro autorizzato in sola lettura sulla revisione Edge operativa e sulla sua selezione effettiva di prompt C e modello, la conferma del percorso ordinario senza override UAT e l’individuazione del prodotto e della revisione Woodbridge desiderati. Sono sufficienti il nome del modello e l’esito delle verifiche. La disponibilità temporanea della sessione va rivalutata al momento di un eventuale avvio autorizzato.

## Riferimenti

- [Verbale storico di attivazione del prompt](VERBALE-PREPARAZIONE-COLLAUDO-GEMINI-C.md)
- [Selezione del prompt e prenotazione](../../../supabase/functions/product-admin-ai/marco-workspace.ts), [generazione della scheda](../../../supabase/functions/product-admin-ai/marco-sheet.ts) e [invio al gateway](../../../supabase/functions/product-admin-ai/provider.ts)
- [Comando esplicito nell’editor](../../../src/adminv2/components/MarcoBotanicalEditor.tsx) e [client Admin](../../../src/adminv2/lib/adminApi.ts)
- [Policy V1](../../../drizzle/migrations/0031_marco_ai_policy_v1.sql) e [contatore condiviso](../../../drizzle/migrations/0017_admin_ai_confirmed_context.sql). Le condizioni sono state confrontate con le funzioni installate nel database operativo.

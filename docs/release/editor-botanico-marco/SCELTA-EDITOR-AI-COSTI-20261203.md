# Editor AI di Marco: semplificazione e costi

Data: 3 dicembre 2026 (Europe/Rome).
Stato: proposta di indirizzo, non autorizzazione a modificare o distribuire l'applicazione.
Riferimento esaminato: `46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea`, ramo Lovable sincronizzato al momento della lettura.
Stato progetto conservato: PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## Raccomandazione per il titolare

Conservare l'Editor esistente e ridurre il lavoro residuo al flusso utile a Marco: nome e appunti documentati, una generazione comprensiva della SEO, revisione, salvataggio della bozza. Una sostituzione del provider non richiede di ricostruire questa interfaccia.

La priorità economica è contenere le modifiche e le indagini ripetute. Non è stato consultato il conto del workspace: non possiamo attribuire una percentuale della spesa effettiva allo sviluppo, al backend o alle generazioni. Il costo storico di 0,010831 crediti riferito nel verbale del banco è una singola osservazione e non un preventivo per le nuove risposte a 24 campi.

Per ridurre subito il lavoro residuo, mantenere inizialmente il provider attuale è la scelta consigliata. L'API Google diretta è un'alternativa se il titolare vuole fatturazione e gestione del modello nel proprio account Google; il risparmio complessivo deve comprendere anche il costo di integrazione e manutenzione.

## Cosa cambia passando a un'altra API

| Aspetto | Effetto |
| --- | --- |
| Editor e bozze | Possono essere conservati. |
| Fatturazione delle generazioni | Passa al provider chiamato direttamente. |
| Crediti per sviluppo e risorse backend | Restano costi distinti dalla generazione. |
| Qualità, lunghezza, fatti botanici | Dipendono anche da modello, istruzioni e materiali forniti. Nessun miglioramento automatico. |
| Vincoli del collaudo Yucca | Restano finché il progetto non viene configurato per l'uso ordinario. |
| SEO | L'inclusione dipende dal contratto applicativo; cambiare API non la aggiunge da sola. |

Nel codice letto, `provider.ts` concentra endpoint Lovable, credenziale, richiesta strutturata, timeout, contatori token e lettura della risposta. Una migrazione diretta richiede un adattamento di questo collegamento e dei tipi/ricevute interessati. Non basta sostituire la chiave. Va preservato il contratto restituito all'Editor.

Lovable documenta l'integrazione diretta con API esterne tramite codice server e credenziali nei secret. Questa strada è compatibile con il riuso dell'attuale applicazione. Non viene configurata in questa attività.

## Ordini di grandezza economici

La documentazione Lovable corrente descrive un saldo di crediti comune a più categorie di consumo. Le attività di pianificazione e costruzione e l'uso AI dell'app sono conteggiati distintamente. Cambiare l'API dell'Editor non elimina il consumo delle conversazioni che continuano a modificarlo.

Esempio aritmetico, non preventivo: 4.000 token di input e 4.000 token complessivi fatturabili di output per scheda, comprese eventuali componenti di ragionamento. Tariffe Google standard consultate il 3 dicembre 2026:

| API Google diretta | USD / milione input | USD / milione output | USD / scheda nell'esempio | USD / 100 schede |
| --- | ---: | ---: | ---: | ---: |
| Gemini 3 Flash Preview | 0,50 | 3,00 | 0,014 | 1,40 |
| Gemini 3.1 Flash-Lite | 0,25 | 1,50 | 0,007 | 0,70 |

Esclusi imposte, ricerche web a pagamento, altre chiamate e risorse backend. Non sono euro né crediti Lovable. Il numero di token dell'esempio non è una modifica al limite corrente di 2.000 token. Nessun massimale di fatturazione viene garantito.

Gemini 3.1 Flash-Lite è un'opzione economica per trasformare appunti già documentati in testo; la sua idoneità editoriale alle schede di Marco non è certificata da questa ricerca. Non è stato richiesto né eseguito un nuovo confronto tra modelli.

## Flusso operativo proposto

Per l'uso ordinario occorre configurare un accesso stabile per Marco, con limiti coerenti con il lavoro concordato. I vincoli nominativi e per singola bozza introdotti nel collaudo non devono diventare una procedura da ripetere per ogni pianta. La loro revisione deve essere esplicita nel progetto e mantenere identità, proprietà delle bozze e controllo degli invii.

Conservare la verifica della struttura della risposta e i controlli di accesso. La verifica botanica deve continuare a rendere leggibili il testo e gli avvisi, lasciando a Marco la decisione editoriale. Una fonte citata non equivale a una certificazione automatica della correttezza.

Il candidato SEO è già importato secondo il verbale corrente; non è necessario reimplementarlo per cambiare provider. Questo documento non attesta un nuovo rilascio o la disponibilità live della SEO.

Per pochi prodotti saltuari, l'alternativa più semplice è generare il testo in un assistente esterno già disponibile e copiarlo nei campi esistenti: risparmia integrazione, ma richiede lavoro manuale e verifica della corretta assegnazione dei campi.

## Attività svolte

Lettura del provider e della guida SEO al commit indicato, verifica delle fonti tariffarie ufficiali, aggiornamento di questa nota e collegamento nello stato progetto. Nessuna chiamata al modello dell'Editor, nessun test di generazione, modifica applicativa, migrazione, configurazione, apertura quote, deploy o Publish.

## Fonti

- [Codice provider esaminato](https://github.com/Rosin355/your-e-commerce-blueprint/blob/46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea/supabase/functions/product-admin-ai/provider.ts)
- [Contratto SEO esaminato](https://github.com/Rosin355/your-e-commerce-blueprint/blob/46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea/docs/release/editor-botanico-marco/SEO-REVISIONE-UMANA.md)
- [Costo storico del banco, verbale del progetto](https://github.com/Rosin355/your-e-commerce-blueprint/blob/a5bd5f6929f0209ee185ee0fdffbf45e2af43c91/docs/release/editor-botanico-marco/ESITO-GENERAZIONE-GEMINI-C-20261203.md)
- [Lovable: categorie di consumo e crediti](https://docs.lovable.dev/introduction/credits-and-usage)
- [Lovable: integrazione di API esterne](https://docs.lovable.dev/integrations/any-api)
- [Google: tariffe Gemini Developer API](https://aistudio.google.com/docs/pricing)

# Editor AI: qualità, lunghezza e scelta del modello

3 dicembre 2026 · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## Chiarimento del titolare

Il titolare ha precisato che la domanda riguarda il miglioramento della lunghezza e della qualità delle schede cambiando API. L'analisi economica precedente non rispondeva alla priorità richiesta. Questa nota la sostituisce come indirizzo; non autorizza cambi di modello, configurazione o pubblicazione.

## Risposta tecnica

Cambiare soltanto il collegamento da Lovable all'API diretta di Google, conservando lo stesso modello, prompt, fatti e parametri, non offre una ragione documentata per aspettarsi schede migliori. I risultati restano variabili e possono differire tra implementazioni; non è garantita né l'identità delle risposte né una superiorità del collegamento diretto.

Cambiare modello può invece modificare capacità di seguire istruzioni, organizzazione, stile e approfondimento. Per restare nell'ecosistema Google, Gemini 3.1 Pro Preview è un'alternativa concreta alla versione Flash attuale. È una raccomandazione da valutare per questo compito, non una superiorità editoriale misurata sul dataset di Marco.

Il backend dell'Editor concentra la chiamata nel provider. L'interfaccia, le bozze e la revisione umana sono riutilizzabili. Un altro modello potrebbe essere disponibile anche attraverso il gateway esistente: cambiare fornitore del collegamento non è necessariamente richiesto.

## Cosa dimostra già la Yucca

Nel test reale del banco C già riportato dal progetto, la descrizione lunga era di 158 parole e il validatore l'ha conservata integralmente. L'intera risposta riportava 1.409 token di output su un limite di 2.000 e conclusione normale. Quindi in quel tentativo la descrizione breve non è attribuibile a un taglio del validatore o a un arresto per raggiungimento del limite.

La versione SEO richiede 24 campi con citazioni e struttura entro lo stesso limite. Un limite più ampio darebbe spazio a una scheda articolata, ma non obbligherebbe il modello a usarlo. L'obiettivo di 350–500 parole è già presente nella variante C: va considerata anche la capacità del modello di rispettarlo, non soltanto ripetuta l'istruzione.

## Indirizzo editoriale proposto

- Scegliere il modello in funzione della qualità del testo; Gemini 3.1 Pro Preview è una prima alternativa concreta, senza affermare che sia il migliore in assoluto.
- Usare la scheda apprezzata dal titolare come esempio di stile, struttura e profondità. I suoi contenuti botanici non diventano automaticamente fatti verificati.
- Esplicitare lo sviluppo della descrizione lunga e le risposte complete nelle FAQ, evitando ripetizioni o fatti aggiunti per raggiungere una lunghezza.
- Dimensionare il massimo di output per l'intera scheda, comprese SEO e struttura. Una fascia proposta di 4.000–6.000 token richiederebbe una modifica consapevole della configurazione e va adattata all'eventuale ragionamento del modello; non è una misura già applicata o una garanzia di capienza.
- Mantenere visibile il testo generato e lasciare la revisione botanica a Marco. Un modello più capace non sostituisce le fonti.

Lunghezza, leggibilità e accuratezza sono proprietà distinte. Si può allungare una scheda senza migliorarla; il risultato atteso è un testo più utile e ben sviluppato sui fatti disponibili.

## Attività e fonti

Aggiornamento esclusivamente documentale del chiarimento. Nessuna chiamata di generazione, modifica applicativa, apertura quote, deploy o Publish.

- [Verbale del test C esistente](https://github.com/Rosin355/your-e-commerce-blueprint/blob/a5bd5f6929f0209ee185ee0fdffbf45e2af43c91/docs/release/editor-botanico-marco/ESITO-GENERAZIONE-GEMINI-C-20261203.md)
- [Provider esaminato](https://github.com/Rosin355/your-e-commerce-blueprint/blob/46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea/supabase/functions/product-admin-ai/provider.ts)
- [Contratto SEO esaminato](https://github.com/Rosin355/your-e-commerce-blueprint/blob/46e33bd1eb13501f55b7e5f85b8ea4dc4eca1fea/docs/release/editor-botanico-marco/SEO-REVISIONE-UMANA.md)
- [Google: istruzioni specifiche ed esempi nel prompt](https://aistudio.google.com/docs/prompting-strategies)
- [Google: Gemini 3.1 Pro Preview](https://aistudio.google.com/docs/models/gemini-3.1-pro-preview)

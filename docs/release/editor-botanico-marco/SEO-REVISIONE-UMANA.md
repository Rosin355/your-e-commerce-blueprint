# Revisione SEO nella scheda botanica

**Candidato da autorizzare · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Il titolare riferisce che il collaudo con Gemini C ha prodotto le venti sezioni botaniche. La verifica del nuovo contratto SEO è esclusivamente offline.

## Uso nell’Admin

1. Inserire il nome della specie e gli appunti documentati. L’etichetta interna facoltativa identifica la bozza. Per le bozze storiche con il suffisso « — Collaudo AI C» l’Editor presenta separatamente specie ed etichetta senza riscrivere il documento all’apertura.
2. **Genera scheda completa con AI** richiede venti sezioni e quattro proposte SEO insieme. Aprire **Anteprima nei motori di ricerca** per confrontare i valori di lavoro con le proposte. Il testo originale, la variante modificabile e le fonti sono consultabili per ogni campo.
3. **Accetta campo** sostituisce solo il valore scelto nella copia di lavoro. **Rifiuta proposta** conserva il valore precedente. **Salva bozza** persiste i valori di lavoro nel documento e crea la revisione interna. Le proposte pendenti sono temporanee. Una nuova generazione completa può sostituirle dopo conferma. La rigenerazione di un singolo campo botanico riguarda solo quella sezione.
4. SUPPORTED indica un riscontro diretto, compreso il solo nome botanico o il suo slug. REVIEW_REQUIRED segnala che occorre un confronto editoriale. Solo le parafrasi riconosciute come sostenute dalla fonte hanno il dettaglio richiudibile. Dubbi su tossicità, misure, affermazioni prive di riscontro e citazioni errate restano visibili. MISSING indica l’assenza di testo. Anche SUPPORTED richiede accettazione.

## Contratto e destinazioni

Il nuovo frontend invia `includeSeo: true` nella generazione completa. `marco_generate` usa lo stesso provider, sessione, prenotazione e limite. Ogni proprietà di `suggested_value` contiene `text` e `atoms`. La generazione usa nome botanico e fonti ammesse dal validatore. Un valore SEO manuale non diventa evidenza per il modello. Il server mantiene il contratto a venti sezioni per i client precedenti e quello a una sezione per la riscrittura mirata.

| Proposta | Documento Supabase della bozza | Shopify e pagina prodotto |
|---|---|---|
| `seo_title` | `seo.title`, 60 caratteri | Il catalogo mappa `seo_title` su `seo.title`. La pagina usa il titolo SEO o il titolo prodotto e aggiunge il suffisso del negozio. |
| `seo_description` | `seo.description`, 160 caratteri | Il catalogo mappa `seo_description` su `seo.description`. La pagina ripiega sulla descrizione prodotto. |
| `seo_keywords` | `seo.keyword`, 255 caratteri | Campo editoriale interno. Le espressioni restano separate da virgole. Più di cinque, duplicati o voci vuote richiedono revisione. Nessun mapping a tag Shopify o meta keywords. |
| `seo_slug` | `seo.slug` opzionale, 255 caratteri | Il percorso pubblico usa l’handle Shopify. Il suggerimento privato accetta lettere ASCII minuscole, cifre e trattini singoli. Accettarlo non cambia handle, URL, canonical o redirect. |

Il salvataggio riusa il JSON di `marco_editor_drafts.document` e la cronologia in `marco_editor_versions`. Nessuna migrazione o nuovo metafield. La bozza riapre i propri valori salvati. L’Editor non sincronizza la SEO con Shopify né importa automaticamente quella online. Il testo originale accettato, gli indici e le fonti restano distinti dal testo modificato nella bozza. Mapping verificato nel codice della [policy del catalogo](../../../supabase/functions/_shared/admin-v2-field-policy.ts), della [pagina prodotto](../../../src/pages/ProductDetail.tsx) e dei [dati strutturati](../../../src/lib/storefront-structured-data.ts).

## Verifica e limiti

TypeScript frontend, verifica Deno dell’entry point Edge e build Vite. Le suite offline verificano forma 20/24/1, stati, citazioni, protezioni, prenotazioni e gestione del troncamento. Playwright usa risposte sintetiche per controllare quattro valori manuali preesistenti, rifiuto del titolo, modifica e accettazione dello slug, rigenerazione botanica, salvataggio e riapertura, oltre alla modalità di sola lettura.

La descrizione lunga osservata dal titolare resta sotto l’obiettivo editoriale indicativo di 350–500 parole. I 2.000 token di output sono condivisi fra testi, citazioni e struttura. I quattro campi aggiungono pressione sullo stesso limite. Lunghezza, qualità SEO, costo e frequenza di troncamento sul gateway reale restano da misurare con autorizzazione. Una risposta troncata produce un errore e lascia disponibili i testi precedenti. Nessun retry o incremento automatico della quota.

## Rilascio coordinato dopo autorizzazione

1. Registrare versioni ripristinabili del frontend e di `product-admin-ai`. Preparare entrambi dallo stesso commit candidato e confermare il delta rispetto alla produzione in quel momento.
2. Distribuire la sola Edge `product-admin-ai` con i moduli condivisi del candidato. Verificare versione e compatibilità 20/24/1 prima di pubblicare l’Admin. Il vecchio client può continuare a richiedere venti sezioni.
3. Pubblicare il frontend compatibile con l’Editor abilitato. Verificare versione del bundle, accesso Admin e apertura in lettura delle bozze. Un contratto incompatibile o una risposta incompleta interrompe la prova. Una generazione reale richiede autorizzazione separata.
4. Per ritirare la UI ripristinare il frontend precedente. Se esistono documenti con slug, nome separato o provenienza SEO, conservare l’Edge compatibile con quei documenti: la validazione della vecchia Edge rifiuterebbe un salvataggio. In quel caso ripristinare l’Edge solo con una versione capace di rileggere e salvare il formato esteso. Se nessuna bozza estesa è stata salvata, è possibile ripristinare anche l’Edge precedente dopo aver ritirato il frontend nuovo. Conservare revisioni e storico.

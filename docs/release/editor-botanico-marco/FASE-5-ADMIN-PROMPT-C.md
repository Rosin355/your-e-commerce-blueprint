# Fase 5 · Collaudo controllato del prompt C nell’Admin

3 dicembre 2026 · **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

## Candidato e perimetro

Il commit di raccordo `51a3901` conserva la release applicativa `d31c881` e ha come secondo genitore la Fase 4 `a636165106ac61aa4b3c56fc66c14c6ac4264689`. Il branch di audit da solo non conteneva il workspace botanico rilasciato. Per verificare il delta applicativo confrontare il candidato con `51a3901`. I test e le evidenze storiche restano disponibili. [Rapporto di Fase 4](FASE-4-PROMPT-C.md)

Il punto di composizione è `generateMarcoSheet` in `supabase/functions/product-admin-ai/marco-sheet.ts`, subito prima della chiamata al provider. B è il valore predefinito. C aggiunge al messaggio di sistema il suffisso originale congelato nel banco, con obiettivo indicativo di 350–500 parole solo quando le fonti lo consentono. Il modello, le venti sezioni, lo strumento obbligatorio, lo schema `suggested_value`, gli indici `atoms`, il parser e il validatore sono comuni. Il test confronta le impronte delle due richieste complete emesse dal percorso applicativo con quelle della Fase 4.

L’azione esistente `marco_generate` autentica l’operatore, verifica i grant, la proprietà e la revisione della bozza, valida il documento e ricava la sessione dal bearer verificato. Il workspace seleziona la variante e invoca lo stesso provider. La risposta C racchiude la proposta in `trialPreview`. L’Admin la mostra in sola lettura, con venti sezioni, fonti citate, avvisi e testo grezzo dove il validatore ha operato scarti. La proposta resta separata dal documento modificabile, dalla SEO e dal salvataggio. Un frontend precedente considera la risposta C incompleta e conserva i testi precedenti. B mantiene formato di risposta, anteprima e revisione ordinari.

## Autorizzazione e condizioni di attivazione

In assenza della variabile **server** `MARCO_C_UAT`, il percorso usa B. Un campo nel payload, un header o un controllo del browser non assegnano l’autorizzazione. La configurazione è riservata alla futura istanza locale di collaudo con `SUPABASE_URL=http://supabase_kong_marco-c-uat:8000`. L’operatore deve verificare che quel nome Docker identifichi il gateway del database isolato. Con configurazione presente e contesto incompatibile la generazione viene negata prima della prenotazione.

Il valore atteso è un oggetto JSON privato. I campi `actor`, `session` e `draft` contengono gli UUID dell’editor autorizzato, della sua sessione verificata e della sua bozza già salvata. `revision` è il numero intero della revisione autorizzata. `expiresAt` è la scadenza Unix in **millisecondi**. `requestKey` è un UUID nuovo, assegnato dall’operatore a questa sola prova e conservato identico per tutta la finestra. I dati della sessione e il valore effettivo restano fuori da Git e dal frontend.

C ammette una scheda completa su bozza privata priva di prodotto collegato, nome esatto *Yucca filamentosa*, i 28 fatti di riferimento nello stesso ordine e modello configurato `google/gemini-3-flash-preview`. Il server usa la chiave fissa per la prenotazione atomica e la ricevuta della release. Un doppio clic, una nuova chiave client o un riavvio con la stessa configurazione incontrano la stessa prenotazione persistente. Le riscritture di sezione sono escluse. La configurazione non attribuisce grant e non innalza i plafond.

## Verifiche eseguite

| Verifica | Esito |
|---|---|
| Banco qualità Fase 2 e runner Fasi 3–4 con rete negata | 13/13 e 10/10 |
| Deno su botanica, workspace e nuovo test UAT, provider e DB simulati | 10/10 con controllo tipi. Corretta l’asserzione storica sulla riga di bozza opzionale |
| Node su botanica e regressioni Step 1 | 12/12 |
| Node su regressioni editor AI, V2 e V3 | 33/33 |
| Chromium su `marco-botanico.spec.ts`, API intercettate | 3/3, compreso ritorno dall’anteprima C con SEO e correzione manuale conservate |
| TypeScript frontend, controllo Deno dell’entrypoint e build Vite locale | Superati |

Il test UAT passa dal workspace al provider reale con trasporto sostituito. Controlla il corpo B anche quando il client richiede C, i dinieghi per identità, sessione, grant, bozza, revisione, scadenza, fonti, target e ambiente, e il singolo invio di C con chiave persistente. Lo stub ammette sole letture della bozza e contabilizzazione. La regressione Fase 4 inietta individualmente campi prezzo, SKU, inventario, varianti, SEO, identità e stato: il validatore respinge la proposta. In Chromium nessuna azione salva o pubblica durante il collaudo. I test Node e Deno hanno alcune asserzioni in comune.

Per ripetere la verifica specifica dalla radice del checkout:

```sh
deno test --no-config --no-lock --cached-only --no-npm --deny-net --no-prompt \
  --allow-env=PRODUCT_ADMIN_WRITES_ENABLED,PRODUCT_ADMIN_DRAFTS_ENABLED,MARCO_C_UAT,MARCO_EDITOR_PROMPT,SUPABASE_URL,ADMIN_AI_MODEL,ADMIN_AI_TIMEOUT_MS,LOVABLE_API_KEY \
  --allow-read=docs/editor-step1 scripts/tests/marco-botanical.test.ts \
  scripts/tests/marco-workspace.test.ts scripts/tests/marco-prompt-c-uat_test.ts
VITE_MARCO_EDITOR_ENABLED=true npm run test:editor-browser -- marco-botanico.spec.ts
```

## Procedura futura per una Yucca

1. Il titolare approva commit, operatore, finestra, singola richiesta, trattamento dei dati sintetici e limite di spesa. Marco verifica i 28 fatti, inclusi i 12 contestuali. La prova richiede uno stack locale isolato con autenticazione e ledger della release, accesso autorizzato al gateway e quota già disponibile con tetto effettivo di 2.000. Fermarsi se uno di questi prerequisiti manca. [Revisione botanica](REVISIONE-BOTANICA-YUCCA-FASE-3B.md)
2. Nell’Admin di prova individuare la bozza privata e annotare ID, proprietario, sessione, revisione, testi e SEO di partenza. Controllare i fatti e il nome della pianta. Configurare il ticket soltanto nel processo Edge isolato. Verificare fuori banda identità dello stack, valore della configurazione, scadenza, quota disponibile e modello, senza invii preliminari.
3. Marco apre la revisione autorizzata e preme **Genera scheda con AI** una volta. Si attende l’anteprima **Collaudo editoriale C**. A fronte di errore, timeout, troncamento, schermata ordinaria o ricevuta mancante, fermarsi e registrare l’esito. Non riprovare né emettere un altro ticket.
4. Registrare in privato l’esito associato alla chiave, il modello riportato, token input/output e ragionamento se disponibili, il testo conservato, gli scarti e gli avvisi. Se un dato manca, riportarlo come sconosciuto. Chiudere l’anteprima e verificare uguaglianza di revisione, bozza e SEO rispetto alla baseline. Il solo effetto persistente previsto della generazione è la contabilizzazione ordinaria nella base di prova.
5. Marco valuta le venti sezioni rispetto ai fatti citati. Ogni affermazione deve conservare significato, qualificatori, unità e contesto geografico. Le fonti devono sostenere anche i consigli colturali. Se mancano fatti è accettabile una sezione vuota motivata. La descrizione lunga deve migliorare articolazione e leggibilità rispetto al riferimento B, evitare ripetizioni e distinguere caratteristiche adulte e misure commerciali. Informazioni inventate, avvertenze di sicurezza alterate o omissioni strutturali impediscono l’accettazione. Registrare il giudizio umano e i motivi.

## Limiti, blocchi e rollback

La fixture C della Fase 4 contiene 369 parole nella lunga e 4.536 byte di argomenti JSON complessivi. I byte non misurano i token Gemini. Il limite resta il minimo fra il plafond già autorizzato e 2.000 token. La sufficienza per la lunga **e** le altre 19 sezioni richiede una ricevuta reale e una scheda completa. Il provider tratta il troncamento come errore senza retry. Citazioni valide da sole non garantiscono fedeltà semantica. Il confronto manuale su Gemini 3.1 Flash Lite resta un’evidenza separata dal gateway.

La configurazione del futuro stack, la raggiungibilità del gateway con la sua credenziale, la quota effettiva, la spesa e l’accettazione editoriale restano da verificare. Nessuna prova reale è stata eseguita.

Per il rollback operativo chiudere l’anteprima, fermare l’istanza di collaudo, rimuovere il ticket dall’ambiente UAT e riavviare solo se serve tornare a B. Attendere la conclusione di un eventuale invio già partito e conservarne la ricevuta. La rimozione lascia intatti ledger, revisioni e SEO. Per il rollback del codice ripristinare il candidato precedente `51a3901` nell’ambiente isolato o fare revert del solo commit applicativo, preservando il raccordo con la Fase 4. Verificare offline l’impronta B prima di riaprire l’ambiente. La produzione non richiede operazioni.

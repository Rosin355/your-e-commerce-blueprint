# Online Garden — prova reale Editor AI V3 con Marco (30 novembre 2026)

**Ambito:** Punto 5 in produzione, Product Editor V3 sulla pagina `https://onlinegarden.it/admin/products/new`. Punto 4 (persistenza metafield Shopify) integrato ma **non certificato con scritture remote**. Pubblicazione V3 osservata: `d7ed284`, chunk `NewProductPage-JO4sPuby.js`. Account Marco: Editor con grant `ai`, `edit`, `drafts`, `sync` e campi principali; non attribuire Admin globale. **UAT personale ancora pendente**. Gemini 3 Flash Preview.

## Prova guidata (una sola generazione a consumo)

1. Marco entra col suo account su `/admin/products/new`. Verifica **Anteprima cliente** e il comando **Genera scheda completa con AI**; in caso di UI precedente aggiornare il browser e verificare la sessione.
2. Crea un prodotto tecnico intitolato **TEST — Yucca filamentosa — NON IN VENDITA**. Inserisce nel campo fatti la **descrizione originale verificata già usata durante la UAT**, non nuovi fatti inventati. Mantiene separate fonti, dati commerciali e supposizioni.
3. Preme **una volta** Genera scheda completa con AI; registra l'esito senza retry automatico. La sola operazione a consumo deve essere esplicita, senza invocazioni invisibili.
4. Verifica introduzione, portamento, fogliame, fioritura, coltivazione, breve, FAQ e SEO. Su fonte ricca, benchmark editoriale **250-450 parole** solo se giustificate dai fatti; il precedente fallimento reale era 137 parole, 5/15 fatti coperti, 10 da recuperare, introduzione e coltivazione mancanti, SEO minima. La fixture di regressione **254 parole / 15 su 15** era simulata, non Gemini live.
5. Con **Anteprima cliente**, giudica leggibilita' e resa. Verifica l'origine di fatti, conflitti, campi `MISSING/PROTECTED/UNSUPPORTED`, e proposte da correggere.
6. Usa **Modifica** per correggere una sezione, **Scarta** per un'altra proposta e, se necessario, una rigenerazione esplicita soltanto della sezione debole. Controlla che la modifica di una sezione non cancelli le altre.
7. Se la proposta e' corretta e gli obbligatori tecnici sono inseriti, **Approva scheda e applica alla bozza**, poi **Salva bozza nell'Admin**. Riapre la stessa bozza e verifica descrizione, FAQ e i soli valori effettivamente supportati e accettati. In caso di errore o dati incerti non approvare/salvare.
8. **Non premere** Crea bozza Shopify, Aggiorna sul sito o Pubblica sul sito: nessuna scrittura remota, nessun prezzo/inventario reale, nessun ordine. Il punto 4 richiedera' poi una prova distinta su DRAFT Shopify esplicitamente autorizzata.

## Criteri di accettazione

- Marco autentica e vede comando V3, puo' generare e visualizzare senza bypassare privilegi; accesso client non autorizzato negato.
- Qualita' botanica: fatti verificati conservati, nessun claim inventato, introduzione e coltivazione quando coperte dalla fonte; SEO non minimale se dati sufficienti; false omissioni evitate.
- Chiarezza UX: anteprima non equivale a salvataggio, salvataggio non equivale a invio Shopify. Stato chiaro su campi senza destinazione, es. `curiosita` soltanto preview senza grant.
- Bozza interna unica e riapribile, nessun doppio salvataggio; nessuna scrittura Shopify e nessuna modifica archivio Woo dei 5.450 clienti.
- Se il risultato e' incompleto, conservare **screenshot del risultato e diagnostica**, NON lanciare ulteriori chiamate AI per forzare il PASS.

**Stato:** pronto per il test personale di Marco; `PENDING_CLIENT_ACCEPTANCE`, SAL generale 57,75% in attesa di ricalcolo motivato. I test automatizzati di Lovable: 102 Node + 36 Deno + 8 browser, non equivalgono a test Gemini reale.

**Riferimenti:** `docs/release/editor-v3-marco-2026-11-30/README.md` del progetto Lovable, `docs/editor-step1/GUIDA-MARCO.md`, PR #78 (metafield), PR #83 (Editor V3).

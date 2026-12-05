# Confronto editoriale: Google (app consumer) vs Online Garden (Lovable AI)

**Data:** 30/11/2026. **Ambito:** collaudo di `Yucca filamentosa` con prompt originale di Marco e medesima fonte botanica. **Stato:** analisi comparativa in sola lettura; nessun deploy, Publish, variazione quote o scrittura Shopify.

**Seguito del 1° dicembre 2026.** Il registro del gateway conferma il modello e i token della prova. L’audit distingue l’output generato dagli scarti del validatore, documenta le mappature del negozio e propone una verifica a costo controllato. [Audit tecnico dell’Editor](AUDIT-AI-PRODUCT-EDITOR-2026-12-01.md)

Il confronto B/C con Gemini è predisposto e attende autorizzazione. [Protocollo Fase 3, fonti e limite di spesa](PROTOCOLLO-FASE-3-GEMINI-BC-2026-12-02.md)

## Materiale esaminato

- Risposta della normale app Google, fornita dal titolare come file testuale `Testo incollato(1).txt`. Non riprodurre in questo repository l'intero testo senza necessità; conservare originale nel contesto privato del collaudo.
- Prompt inviato esternamente: documento prova `test_gemini_yucca_marco.txt`, che contiene il prompt originale integrale di Marco, 20 sezioni ordinate e la fonte botanica già usata nell'Editor di Online Garden.
- Evidenze Online Garden dal collaudo reale: provider configurato `google/gemini-3-flash-preview`, una chiamata `sheet` con 2.084 token input / **973 output** / 3.057 totale, stato `ok`; tetto max `2000` output per chiamata. Diverse sezioni erano marcate `Informazione da verificare` anziché compilate. Il nuovo percorso conserva una bozza privata non pubblicata.

## Risultato misurato nel file Google

- **20 sezioni su 20** presenti e compilate (da descrizione breve a FAQ); **tre FAQ**; keyword, meta title, meta description.
- Circa **1.774 parole** di contenuto nelle venti sezioni, escludendo la sezione SEO finale; ~1.877 parole nel testo completo, inclusa la coda tecnica.
- Contenuto nettamente più ricco su irrigazione, malattie, temperature, fioritura, potatura e indicazioni colturali: l'output è un possibile **benchmark editoriale**, non una prova di accuratezza scientifica.
- Il file mostra quindici occorrenze della citazione `[1]`, ma **non include i link/dettagli della fonte**. Non considerare quelle citazioni validate né riprodurle come fonti verificate su PDP.
- Esempi di fatti extra **non presenti nella fonte utente iniziale**: altezza vegetativa 60-90 cm, rusticità −15/−20 °C, zone USDA 5-10, composizione substrato 30-40%, tossicità di determinate parti e sintomi, patogeni specifici, falene impollinatrici, benefici di consolidamento del terreno. Occorre controllo botanico/validazione di Marco (e fonti affidabili per informazioni sensibili), non approvazione automatica.
- Il testo usa a tratti formule assolute (es. "senza difficoltà", "ideale") che andrebbero ammorbidite; presenti piccole imperfezioni stilistiche. In generale il contenuto è più completo, non necessariamente pronto alla pubblicazione.

## Interpretazione tecnica

1. La prova della normale app Google **non prova l'identità di modello o di grounding** con l'API Lovable. Google app può applicare propria orchestrazione e strumenti; non è un benchmark modello-a-modello rigoroso.
2. Il prompt corrente di Online Garden aggiunge vincoli di **sole informazioni fornite**, risposta strutturata e controllo di incertezza: questo porta molte sezioni senza dati a restare vuote. **Non è necessariamente un errore del modello**, ma una scelta di contratto editoriale diversa da quella che produce la bozza Google.
3. Un output da soli 973 token è intrinsecamente molto più corto di un articolo da ~1.774 parole. Il massimale attuale `max_tokens=2000` restringe la capacità di produrre 20 sezioni lunghe, anche quando il modello sarebbe disponibile a scriverle.
4. La soluzione non è eliminare tutte le verifiche di sicurezza: occorre distinguere **fatti sorgente confermati** da **proposte integrate AI, da revisionare**.

## Raccomandazione — nessuna esecuzione automatica

**Obiettivo:** ottenere un articolo ricco in bozza, come quello Google, mantenendo revisione umana e controllo spesa.

- Separare in modo esplicito due classi: `CONFERMATO_DA_MARCO` (fatti esattamente supportati dagli appunti) e `PROPOSTA_DA_VERIFICARE` (fatti aggiunti con conoscenza generale). Mostrare un piccolo avviso per le seconde, non sostituirle con blocchi di testo `Informazione da verificare` quando la proposta è leggibile; per tossicità, fitosanitari, misure e rusticità usare cautela e verifica prima della pubblicazione.
- Usare il prompt integrale di Marco come testo di riferimento per la redazione delle 20 sezioni, senza imporre che ogni paragrafo si limiti esclusivamente alle poche righe fonte. Il controllo finale resta in capo al botanico.
- Eseguire un **test comparativo isocondizionale** tramite API/gateway effettivo, usando lo stesso prompt, stessi input e senza il validatore del tool; il risultato deve essere testo/JSON esportabile e NON salvato come prodotto, con massimale output adeguato (solo dopo calcolo costi e singola autorizzazione). Annotare eventuali differenze di ricerca/grounding Google app.
- Cap di token: valutare un budget per generare ~1.800 parole + struttura/JSON + eventuale reasoning (2000 output potrebbe non bastare). Non aumentare indiscriminatamente per 800 prodotti. Con quote previste e ledger server, abilitare solo un numero minuscolo di test prima di scalare.
- UI per Marco: testo principale completo, sezioni editabili, badge semplice `Da verificare` sulle informazioni aggiunte, nessun gergo algoritmico.
- Conservare versioni degli appunti e della bozza originale, l'identificativo prodotto e nessuna sincronizzazione automatica su Shopify.

## Prossimo gate

**Non abilitare batch né riaprire i budget AI** sulla sola base della risposta Google. Prima accettazione editoriale della singola prova da parte di Marco, poi una prova isolata del provider con limite di spesa tracciato, quindi revisione mirata del prompt/contratto. Il test Google è un buon riferimento di prodotto, non un rilascio o un test Gemini API certificato.

**Stato:** nuova UX manuale rilasciata; qualità AI su 20 sezioni **non ancora accettata**; `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75% invariato.

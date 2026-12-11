# Homepage e PDP · candidato dell’11 dicembre 2026

## Gate tecnico della preview Lovable · 11 dicembre 2026

**PREVIEW_TRUST_READY · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** La preview autenticata serve la nuova home e le schede prodotto. Il gate copre lo storefront e la protezione dell’accesso Admin. La sessione personale di Marco resta da collaudare.

| Revisione | SHA e utilizzo |
|---|---|
| Produzione effettiva | `97bce09d14cce62571382f1945df9558bbfdf0fd`, pubblicata l’11/12/2026 alle 12:00:35 CET. Lettura delle impostazioni di pubblicazione Lovable durante il gate. Punto di rollback della produzione. |
| Preview prima dell’import | `36f0ff11b4e4711522a2d1eecf61f987b35e1fe9`, con un successivo aggiornamento documentale rispetto alla produzione. Punto di ripristino della sola preview. |
| Candidato GitHub | `901991d79108b9e8f09b6ddb24c767f3ea51be16` più `d976211ca3f21a021bae7ce34f32ca1956d3b122`, correzione del solo URL fonte Trustpilot. Google conserva la provenienza dal mockup e la data di verifica vuota. |
| Preview dopo l’import | `625e74343c14cceeafee0991f524c09e0e124ca1` sul ramo collegato a Lovable. Build e controllo TypeScript superati. [Commit preview](https://github.com/Rosin355/your-e-commerce-blueprint/commit/625e74343c14cceeafee0991f524c09e0e124ca1) · [Apri preview](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/) |

La produzione include già il mega-menu successivo alla base storica `3b30b58`. Il confronto Git tra preview iniziale e finale contiene esattamente gli otto file frontend elencati nel commit. Il confronto dei loro contenuti con `d976211` è vuoto. La produzione è un antenato della nuova preview. Il delta applicativo preserva quindi anche Admin, footer, categorie, impostazioni Shopify, checkout e sanitizzazione HTML. Il ripristino consiste nel riportare la preview a `36f0ff1` dalla cronologia. Produzione e dati del negozio sono rimasti intatti. Rollback documentato, non esercitato.

### Prove nel browser della preview ospitata

| Prova | Riscontro |
|---|---|
| Homepage desktop e mobile | Sezione sotto selezioni ed editoriale. Barra con Google e Trustpilot, collegamento alla sezione, 12 e 490 recensioni. A 390 px, dopo il click la sezione si posiziona a 96 px dalla sommità del viewport. |
| Rosa Maizner Fastnacht | Titolo e catalogo reali, etichetta recensioni del negozio, apertura e chiusura zoom. Dal carrello vuoto, aggiunta di una Rosa, apertura drawer e rimozione fino al ritorno allo stato vuoto. Nessun checkout avviato. |
| Dalia Glory e Yucca gloriosa | Aperte entrambe le PDP reali, con rating del negozio, frame 345:361 e riquadro pagamenti. Handle Dalia `dalia-glory-bulbi-da-fiore-per-grandi-fioriture-estive`; handle Yucca `og-draft-3b789753-cc7f-4ac9-8080-ad3f2b4567e8`. |
| Miniature | Controllo aggiuntivo su Abelia Grandiflora Compacta, con due foto reali. A 390 px la miniatura selezionata è sotto il frame, passa allo stato attivo con il click e la freccia precedente riporta alla prima foto. |
| Fonti | I tre permalink aperti in Chrome mostrano le recensioni originali di Riccardo, Alessio e Ade. La pagina fonte e la CTA di lettura Trustpilot portano al profilo del negozio. Verifica del valore aggregato Google ancora manuale. |
| Pagamenti e correlati | Riquadro sotto «Acquista ora» con Visa, Mastercard, American Express, Apple Pay, Google Pay e Shop Pay. Correlati in fondo. |
| Admin | `/admin/products` presenta «Accesso personale Online Garden» al browser privo di sessione Admin sulla preview. Nessuna modifica nei sorgenti Admin rispetto alla produzione. Funzioni dopo l’accesso e sessione personale di Marco fuori dalla copertura osservata. |

**Schermate della preview ospitata.** [Homepage desktop](preview-625e743/home-desktop.jpg) · [Homepage mobile](preview-625e743/home-mobile.jpg) · [Recensioni desktop](preview-625e743/recensioni-desktop.jpg) · [Recensioni mobile](preview-625e743/recensioni-mobile.jpg) · [Rosa desktop](preview-625e743/rosa-desktop.jpg) · [Dalia desktop](preview-625e743/dalia-desktop.jpg) · [Yucca mobile](preview-625e743/yucca-mobile.jpg) · [Miniature mobile](preview-625e743/galleria-mobile.jpg) · [Drawer carrello](preview-625e743/carrello-desktop.jpg).

### Preparazione e collaudo locale precedenti


**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.** Branch `codex/trust-section-pdp`. Il genitore del commit di consegna è la produzione documentata `3b30b581c9ed9e71816cd71ad9976f64fa91e924`, pubblicata il 10 dicembre alle 19:26:18 UTC. Il registro del giorno successivo identifica questa versione e distingue i candidati di preview. [Registro di rilascio, revisione fissata](https://github.com/Rosin355/your-e-commerce-blueprint/blob/36f0ff11b4e4711522a2d1eecf61f987b35e1fe9/docs/release/navbar-footer/README.md).

## Delta rispetto alla produzione

- Homepage e barra annunci. Rating condivisi in alto, due schede e tre recensioni dopo le selezioni e il blocco editoriale, prima di «Ispirazioni».
- PDP. Valutazioni del negozio sotto il titolo, galleria 345:361 e miniature sotto il frame, loghi dei metodi accettati sotto «Acquista ora», prodotti correlati in fondo. Le schede mantengono il contenuto HTML sanificato del catalogo, i dati botanici e le condizioni di spedizione della baseline. La galleria conserva zoom, navigazione e ritorno del focus.
- L’integrazione riusa i loghi e la lettura delle impostazioni di pagamento presenti in produzione. La sorgente locale di partenza `7a7ed51` diverge dalla produzione in 1.175 percorsi tra alberi committati. Sono esclusi le modifiche locali al sync CSV, dipendenze, backfill, SQL, import lossless e bozze documentali, oltre ai candidati separati per menu, footer e workflow Marco. Nessun delta su navbar, footer, Admin, carrello, checkout, API Shopify, backend, Edge o migrazioni.
- Riproduzione dell’inventario: `git diff --name-status 3b30b581c9ed9e71816cd71ad9976f64fa91e924..origin/codex/trust-section-pdp`. I due file di collaudo aggiornano il provider presente nell’app reale e verificano la guida di cura nella scheda «Coltivazione».

## Fonti e verifica editoriale

I dati sono uno snapshot configurabile in [storeReviews.ts](../../../src/config/storeReviews.ts). Tutti i voti e gli estratti descrivono l’esperienza con il negozio. Il totale 502 somma i conteggi delle due piattaforme e non rappresenta utenti unici.

| Fonte | Rating e conteggio | Evidenza dell’11 dicembre 2026 |
|---|---|---|
| Google | 4,7/5 · 12 | Valori del [mockup cliente](mockup-approvato.png). Il cliente ha fornito il link alla scheda. Google ha richiesto la verifica anti-automazione. Data di verifica pubblica lasciata vuota. |
| Trustpilot | 4,2/5 · 490 | Voce onlinegarden.it nella [directory ufficiale dei vivai](https://it.trustpilot.com/categories/plant_nursery). Una copia indicizzata meno recente del profilo mostrava 489. Le CTA portano al [profilo italiano](https://it.trustpilot.com/review/onlinegarden.it) e al [modulo recensione](https://it.trustpilot.com/evaluate/onlinegarden.it). |

Estratti riscontrati sulla pagina del negozio con autore, stelle e permalink. Il testo di Ade è il titolo originale. Le tre voci sono contrassegnate «Su invito» sulla piattaforma. Nessuna testimonianza sintetica nel componente pubblico.

| Autore | Stelle | Pubblicazione | Fonte |
|---|---:|---|---|
| Riccardo | 5 | 22/09/2026 | [Recensione originale](https://it.trustpilot.com/reviews/6ab2c5874b652ff52568a756) |
| Alessio | 4 | 15/09/2026 | [Recensione originale](https://it.trustpilot.com/reviews/6aa952614c8827a04c2bea6e) |
| Ade | 1 | 15/09/2026 | [Recensione originale](https://it.trustpilot.com/reviews/6aa9bb4ff923dfea7ff64b5a) |

## Confronto visivo e prove

[Mockup originale](mockup-approvato.png) · [Confronto affiancato](confronto-desktop.jpg). I dati del prodotto e del checkout sono simulati esclusivamente nel browser di collaudo. Le foto di prova provengono dagli asset locali. Le recensioni visualizzate provengono dal file di configurazione applicativo.

| Larghezza | Homepage | Sezione recensioni | PDP |
|---|---|---|---|
| 390 px | [Home](screenshots/Home-390.png) | [Recensioni](screenshots/Recensioni-390.png) | [PDP](screenshots/PDP-390.png) |
| 768 px | [Home](screenshots/Home-768.png) | [Recensioni](screenshots/Recensioni-768.png) | [PDP](screenshots/PDP-768.png) |
| 1280 px | [Home](screenshots/Home-1280.png) | [Recensioni](screenshots/Recensioni-1280.png) | [PDP](screenshots/PDP-1280.png) |
| 1440 px | [Home](screenshots/Home-1440.png) | [Recensioni](screenshots/Recensioni-1440.png) | [PDP](screenshots/PDP-1440.png) |

- Quattro viewport in Chrome. Verificati proporzioni frame, posizione miniature, giro completo con le frecce, apertura/chiusura zoom, sei loghi di pagamento nella fixture, posizione successiva al pulsante, schede, aggiunta al carrello, collegamento alle recensioni e assenza di overflow orizzontale o eccezioni JavaScript. Verificato anche il rinvio a un checkout simulato. Il browser di collaudo blocca le richieste HTTPS esterne.
- `npm run typecheck`, `npm run build`, ESLint sui sette file TypeScript applicativi e `git diff --check` superati. Nove prove Playwright della suite `pdp-description.spec.ts` superate, inclusi i 32 blocchi e i 15 titoli Yucca, Dalia, HTML consentito e testo legacy.
- Suite Node completa con rete bloccata: 776 passati, 20 falliti su 796, sia sulla produzione documentata sia sul candidato. Confrontato l’elenco dei venti test falliti, identico. Riguardano suite storiche Admin, AI, lifecycle, Shopify e archivio Woo. [Elenco dei test falliti](test-preesistenti.txt). Nessuna transazione reale nel collaudo.

## Integrazione minima in Lovable

1. Annotare la revisione pubblicata e quella della preview al momento dell’import. Confrontare entrambe con la baseline documentata e preservare eventuali interventi successivi.
2. Applicare in preview il solo delta frontend del commit. Importare i componenti trust, galleria e pagamenti, la configurazione e il marchio Google. Negli esistenti HomepageV3, HomeAnnouncementBar e Pdp integrare gli hunk della consegna. L’hook pagamenti, i loghi e il renderer HTML provengono già dalla baseline. I documenti e le fixture browser restano nel repository.
3. Ripetere la [checklist cliente](CHECKLIST-CLIENTE.md) in preview e registrare il riscontro sul profilo Google. La consegna termina con l’accettazione della preview. Un eventuale Publish richiede una decisione distinta.

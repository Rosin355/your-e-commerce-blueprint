# Revisione delle pagine di vendita · 12 dicembre 2026

**LEGAL_REVIEW_REQUIRED · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

| Pagina in preview | Testo |
|---|---|
| [/termini-e-condizioni](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/termini-e-condizioni) | [Termini integrali candidati](termini-candidato.md) |
| [/reso-e-rimborsi](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/reso-e-rimborsi) | [Procedura candidata](resi-candidato.md) |
| [/spedizioni](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/spedizioni) | [Consegna e assistenza](spedizioni-candidato.md) |
| [/privacy-policy](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/privacy-policy) | Informativa Shopify, revisione interna del 9 dicembre. |

## Riscontri e fonti

La bozza di novembre manca nel ramo della preview. La versione recuperata dal repository è la revisione 4 del 23 novembre. I dati acquisiti nella scheda cliente identificano **M.G. PLANT DI GERON MARCO**, Via San Giovanni 25, 35010 Santa Giustina in Colle (PD), P. IVA 04347360242, REA PD-464045, PEC geronmarco@pec.agritel.it. Shopify conferma indirizzo ed email info@onlinegarden.it ma registra il cognome «Geran». P. IVA, REA e PEC provengono dal dossier aziendale. Il telefono è valorizzato su Shopify e resta da autorizzare come recapito commerciale. [Bozza originale](https://github.com/Rosin355/your-e-commerce-blueprint/blob/0f76d5170ac5306b2d3d24f8c142ffa3fa86bc53/docs/legal/DRAFT-TERMS-AND-CONDITIONS-2026-11-22.md) · [Scheda di approvazione](https://github.com/Rosin355/your-e-commerce-blueprint/blob/0f76d5170ac5306b2d3d24f8c142ffa3fa86bc53/docs/release/FINAL-CLIENT-APPROVALS.md).

Rispetto alla bozza i Termini esplicitano il termine legale suppletivo di consegna di 30 giorni, la varietà errata come possibile difetto di conformità, il percorso verso resi e informativa privacy. La pagina resi distingue il ripensamento dalla garanzia legale, presenta il modulo facoltativo e le regole su spese, termini e rimborso standard. L’eccezione per deterioramento rapido richiede una valutazione sul bene concreto. La pagina spedizioni rinvia al preventivo corrente del checkout per importi e destinazione. [Codice del consumo](https://www.mimit.gov.it/it/mercato-e-consumatori/tutela-del-consumatore/codice-del-consumo) · [Garanzie e resi nell’UE](https://europa.eu/youreurope/citizens/consumers/shopping/guarantees-returns/index_it.htm) · [D.lgs. 209/2025, funzione di recesso](https://www.gazzettaufficiale.it/eli/id/2026/01/08/26G00002/sg).

Tutti e tre gli snapshot sono stati recuperati e letti. Nel 2024 il negozio descriveva assistenza via email, foto dei danni, sostituzione o rimborso. La finestra commerciale di reclamo di 15 giorni, la risposta in 24–48 ore e le foto obbligatorie non sono state assunte come condizioni attuali. Le pagine storiche indicavano 1–2 giorni di preparazione, 5–7 di consegna e partenze concentrate nei primi giorni della settimana. Va confermata la promessa logistica effettiva. Anche civico e identificativo fiscale del vecchio footer divergono dal dossier attuale. [Resi storici](https://web.archive.org/web/20241013231912/https://www.onlinegarden.it/reso-e-rimborsi/) · [Spedizioni storiche](https://web.archive.org/web/20241110074437/https://www.onlinegarden.it/spedizioni/).

La privacy storica trattava commenti WordPress, Gravatar, Google Analytics e cookie di login. Lo storefront attuale usa Shopify e propone assistenza via email sulla pagina Contatti. Il dossier di novembre registra lo spegnimento di Visitor Analytics. Il perimetro di pixel, eventi cliente, consenso e attività effettivamente abilitate dal gestore ospitante richiede riscontro sul runtime corrente. Il testo Shopify è consultabile in preview tramite Storefront e una copia di continuità dell’informativa ottenuta dall’Admin API in sola lettura. Il link ufficiale esterno, provato senza sessione, conduceva alla pagina password del negozio. [Privacy storica](https://web.archive.org/web/20241014000924/https://www.onlinegarden.it/privacy-policy/).

Il 12 dicembre l’Admin API del negozio ha restituito solo PRIVACY_POLICY. Termini, resi e spedizioni candidati non risultano configurati tra le policy del checkout. I metodi presentati nella PDP seguono la lettura Storefront esistente. Nessuna evidenza separata per attestare PayPal, Klarna o Satispay.

## Checklist del titolare e pubblicazione

- [ ] Riconciliare la denominazione con il documento fiscale e autorizzare il telefono per il pubblico.
- [ ] Confermare momento di conclusione del contratto, contenuto dell’email d’ordine ed eventuali obblighi ADR.
- [ ] Confermare zone, eccezioni, tempi di preparazione e transito e tariffe applicate alle isole.
- [ ] Indicare destinatario, indirizzo di rientro, costi del ripensamento, eventuali beni non postali ed eccezioni motivate per singolo articolo.
- [ ] Verificare la funzione di recesso elettronico dell’art. 54-bis, accesso ospite, conferma esplicita e ricevuta su supporto durevole.
- [ ] Verificare cookie, eventuali analytics e marketing, responsabili, tempi di conservazione e trattamento dei contatti con il referente privacy.
- [ ] Approvare il testo esatto, allineare separatamente le policy Shopify previa autorizzazione e controllare i collegamenti del checkout.
- [ ] Estendere alle destinazioni di produzione i testi approvati e collaudare prima di un Publish espressamente autorizzato.

Il gate sui nomi host abilita rotte e voci footer candidate solo nella preview stabile di questo progetto e nello sviluppo su loopback. La pagina privacy di produzione mantiene il comportamento precedente. Per il rollback della preview creare un revert del commit di questa consegna sul branch collegato e confrontare con la baseline 4c57f17b60e941b8fb2ad1e444a184c836d11448. Nessuna migrazione o operazione sui dati.

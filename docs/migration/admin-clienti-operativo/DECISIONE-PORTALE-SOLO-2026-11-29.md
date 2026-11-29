# Decisione del titolare - Archivio storico WooCommerce esclusivamente nel portale Admin

La procedura tecnica aggiornata per attuare questa decisione è nel [runbook Lovable Cloud](RILASCIO-2026-11-29.md). I riferimenti alla migrazione originaria identificano il candidato storico.

La presenza dei backup del 29 e 28 novembre è confermata dal titolare. La recuperabilità, la copertura puntuale, la base e la durata per ciascuna coorte e il GO al trasferimento restano da attestare. La decisione finale può limitare il lotto ai soli ID ammessi. [Stato aggiornato](GATE-FINALE.md)

Data: 29 novembre 2026. Stato: `SCOPE_APPROVED_IMPLEMENTATION_PENDING`. Riferimenti: PR #84, [README](README.md), [Gate finale](GATE-FINALE.md).

## Obiettivo di prodotto

Il titolare richiede l'importazione dei clienti **storici WooCommerce nel database privato esistente del portale Online Garden**, per consultazione operativa da parte del titolare e di Marco in `/admin/clienti-storici`. Non desidera importare questi clienti in Shopify, ne creare Customer Accounts, ne migrare ordini storici. La clientela **attuale Shopify deve rimanere esattamente com'e'**.

La funzione e' predisposta per un eventuale **futuro uso newsletter** in modo separato dal rilascio dell'archivio: nominativi e email disponibili in un CRM privato non equivalgono a iscrizioni marketing o a un'autorizzazione a inviare email promozionali. Nessuna sincronizzazione automatica verso newsletter provider; nessuna campagna o invio.

## Perimetro tecnico approvato (senza GO automatico sui dati personali)

- Riutilizzare la PR #84, la migrazione `20261127153041_woo_private_customer_archive.sql`, l'importatore `sync/history/import-private-archive.py`, le RPC e la pagina `src/adminv2/pages/CustomerArchivePage.tsx`, adeguando quanto necessario al **backend realmente collegato a Lovable Cloud**, senza creare un nuovo progetto Supabase.
- Importare **solo minimizzazione dei dati**: ID Woo, nome, cognome, email storica, contatore ordini per customer. Non importare indirizzi, telefoni, password, hash, token, pagamenti, consensi non documentati, singole transazioni. Coorte di riferimento riconciliata nel preflight: **5.453 account sorgente, 5.450 customer, 857 acquirenti customer, 952 acquisti customer**; 953 e' il numero generale storico che comprende un acquisto fuori dalla coorte customer. I totali sono **attesi**, non prove di scrittura in produzione.
- Creare una **vista personale staff** con ricerca, filtri, scheda, paginazione, audit e CSV protetto: accesso nominativamente verificato per il titolare e Marco tramite autorizzazione server; nessuna esposizione pubblica, nessun bypass delle ACL o concessione generica a tutti gli Editor.
- **Non assegnare automaticamente ad alcun account il ruolo Admin globale** e non alterare i grant catalogo: la parita' Admin globale del titolare e Marco resta una richiesta separata gia' documentata. L'accesso **alla sezione Clienti storici** deve essere paritario tramite controllo nominativo circoscritto e test con due sessioni reali. Ogni eventuale promozione globale ha gate e approvazione specifici.
- Tracciare `marketing_status` separato e **unknown/non verificato** per l'intero import; ove disponibile evidenza autentica di consenso/documento di opt-out, acquisirla in un processo distinto con prova, data, fonte e revoca, non dedurla da acquisti o ruolo customer. Per eventuali contatti promozionali richiedere verifica della base giuridica: regola generale consenso; possibile eccezione art. 130 c.4 (soft spam) soltanto se specifici requisiti documentabili e previa valutazione del titolare, prodotti analoghi e possibilita' effettiva di opposizione. In assenza di prova, non esportare come contatti contattabili. Nessun invio.
- Preservare l'archivio clienti Shopify esistente: non usare Customer API per create/update/import, non collegare identita' per email, non aggiornare newsletter flags su Shopify, non importare gli ordini storici.

## Gate operativi e verifica

- Confermare in modo privato identita' dei due staff, il database Lovable Cloud effettivamente in uso, fonte Woo privata integra e ACL; distinguere progetto gestito Lovable Cloud da altri progetti Supabase eventualmente elencati.
- Validare backup di produzione ripristinabile per schema/ruoli/Auth e la documentazione legale minima: finalita', base giuridica dell'archivio, informativa applicabile, tempi di conservazione, gestione cancellazioni/opt-out/export. Non prendere la prova locale come prova di backup di produzione. Se una dipendenza e' assente, completare tutto il lavoro reversibile e generare **handoff minimo a Lovable / gestore**, con SQL e operazioni esatte, senza dichiarare eseguita l'importazione.
- Migrazione DB privata sicura e accesso nominativo; import idempotente con riconciliazione **5.450 clienti/857 acquirenti/952 conteggio ordini** oppure spiegazione documentata di ogni differenza. Zero PII nel repo, log, tracking o report. Audit separati per i due operatori. Verificare accessi negativi anon/clienti, Editor non nominati e sessione scaduta.
- Pubblicare frontend solo dopo GO distinti, verificare `/admin/clienti-storici` con login reale del titolare e Marco, filtri, schede e CSV motivato, nessuna modifica Shopify. Il rilascio non si dichiara completo senza verifica delle due sessioni.
- Aggiornare `docs/migration/admin-clienti-operativo/{README.md,GATE-FINALE.md}` e `docs/PROJECT_STATUS.md`, con stato privacy, backup, import, deployment e UAT; lasciare `PENDING_CLIENT_ACCEPTANCE` fino ad accettazione personale.

## Fonti normative da verificare per future newsletter

- Garante Privacy, provvedimento 23 ottobre 2025 (docweb 10197577): https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/10197577
- Garante Privacy, provvedimento 3 settembre 2026 (docweb 10301671): https://www.garanteprivacy.it/web/guest/home/docweb/-/docweb-display/docweb/10301671

**Decisione implementativa:** archivio nel portale SI, storico Shopify NO, mailing automatico NO. La scelta di ambito non costituisce approvazione implicita di migrazione PII o accessi privilegiati, da verificare nei gate di sicurezza e privacy.

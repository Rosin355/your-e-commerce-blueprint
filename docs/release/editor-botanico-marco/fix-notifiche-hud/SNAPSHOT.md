# Snapshot pre-fix — 5 dicembre 2026

Baseline Git `e18b3f0fb7571d735a484024a0dd38f26d575e78`, bundle dichiarato `index-DPXfc3X1.js`.
Sessione personale del titolare disponibile e UUID confrontato con Auth e ruoli DB, senza email o credenziali nel verbale.
Titolare Admin + Editor, grant attivo edit/sync/drafts/images/categories/prices/publish/ai: 17 chiavi, elencate esattamente in up.sql.
Marco Editor senza Admin/tech_admin; grant invariato: 28 chiavi, comprese le sei destinazioni botaniche.
RPC baseline md5 `65dbc32660d11383fff955705f3184e2`, sorgente ricostruibile da migrazione 0032 e baseline Git; nuovo md5 previsto `e128c5e43154ee9bcad2438f74452ece`.
Budget md5 `a26e021b349e16cf7f8b920d1bb0e20b`, policy V1 attiva, generici 0/0, botanici 2/6 nella finestra titolare; nessuna modifica prevista.
Registro AI 4, bozze 6, versioni 17. Nessun valore prodotto da modificare.
Rollback selettivo preparato prima dell'applicazione: rollback.sql, ripristina solo il predicato nominativo e rimuove solo sei chiavi del titolare; nessun dato o storico cancellato.
Frontend ripristinabile recuperando esclusivamente i sei file Admin toccati dalla baseline, senza rollback generale. Nessun deploy Edge necessario.

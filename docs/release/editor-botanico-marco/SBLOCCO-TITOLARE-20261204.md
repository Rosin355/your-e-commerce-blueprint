# Sblocco temporaneo AI Editor — solo titolare (2026-12-04)

Esito: OWNER_AI_READY_NO_SEND

- Migrazione applicata: `drizzle/migrations/0030_marco_owner_botanical_window.sql` (una volta).
- Perché: il CHECK `marco_editor_pilot_yucca_owner_only` legava ogni prenotazione all'UUID della bozza Yucca `bce01e5a…`; sostituito con `marco_editor_pilot_owner_only` (`actor = 7c7cf913-b565-4931-9bc9-7f9b82e2be92`, NOT VALID: righe storiche conservate).
- `marco_botanical_trial_complete` sostituito: finestra per bozza singola (≤1/≤1) oppure finestra titolare senza bozza (solo titolare, ≤2/giorno, ≤6/mese).
- `marco_editor_reserve`: le generazioni botaniche richiedono sempre una finestra nominativa attiva, operazione `sheet`, bozza privata del titolare senza prodotto collegato; la finestra titolare non si chiude dopo la prima prenotazione. Limite 1 generazione completa per bozza invariato.
- Account abilitati: solo titolare. Marco e altri staff: rifiutati sia dalla finestra sia dal CHECK sul registro.
- Quote: botanico 2/giorno, 6/mese, scadenza 2026-12-31 23:59:59 UTC. Consumi di dicembre: 1 chiamata botanica (residue 2 oggi, 5 nel mese). Generici 0/0. Output 2.000.
- Limite token mensile 30.000: già prenotati 14.949; ogni prenotazione riserva input + 2.000, quindi il tetto token può fermare le generazioni prima di 6 (non modificato).
- Verifiche: 2 righe di registro, 5 bozze, 10 versioni, 3 ruoli invariati; nessuna chiamata AI, nessun deploy Edge/Publish/Shopify.
- Richiudere: `UPDATE public.marco_editor_budget SET botanical_day_calls=0, botanical_month_calls=0, botanical_trial_until='-infinity' WHERE id;`
- Rollback schema: nuova migrazione che ripristina il CHECK precedente (NOT VALID) e il corpo di `marco_editor_reserve` della 0028.
- Abilitazione futura di Marco: richiede nuova migrazione autorizzata che sostituisca il CHECK titolare e apra una finestra nominativa per Marco.

Stato: PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

-- PREPARATO, NON ESEGUITO. Richiede autorizzazione separata del titolare.
-- Una sola generazione botanica 'sheet', vincolata ad attore + bozza + scadenza UTC.
-- La funzione marco_editor_reserve chiude la quota nella stessa transazione della prenotazione.
-- Sostituire :SCADENZA_UTC con un istante esplicito, es. '2026-12-04 12:00:00+00'.
update public.marco_editor_budget set
  botanical_trial_actor = '7c7cf913-b565-4931-9bc9-7f9b82e2be92',
  botanical_trial_draft = '42ff1821-a568-4582-9a27-09ed79f1400a',
  botanical_trial_until = :SCADENZA_UTC,
  botanical_day_calls = 1, botanical_month_calls = 1
where id;
-- IMPEDIMENTO: product_generations = 1 e la bozza ha già 1 prenotazione 'sheet' (30/11, pool ordinario).
-- Senza una decisione esplicita la prenotazione viene rifiutata. Opzione NON autorizzata:
-- update public.marco_editor_budget set product_generations = 2 where id;  -- globale; da riportare a 1 dopo.
-- I suggerimenti generici restano day_calls = 0, month_calls = 0: non modificarli.

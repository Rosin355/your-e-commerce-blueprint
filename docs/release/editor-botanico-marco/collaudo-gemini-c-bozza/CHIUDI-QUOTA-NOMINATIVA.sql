-- Chiusura/rollback non distruttivo della quota nominativa (PREPARATO, NON ESEGUITO).
update public.marco_editor_budget set botanical_day_calls = 0, botanical_month_calls = 0,
  botanical_trial_actor = null, botanical_trial_draft = null, botanical_trial_until = null,
  product_generations = 1
where id;

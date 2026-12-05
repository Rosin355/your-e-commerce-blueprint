-- NON APPLICATA. Sostituisce solo il vincolo pilota: stesso titolare, stessa operazione, nuova bozza autorizzata.
ALTER TABLE public.marco_editor_usage DROP CONSTRAINT marco_editor_pilot_yucca_owner_only;
ALTER TABLE public.marco_editor_usage ADD CONSTRAINT marco_editor_pilot_yucca_owner_only
  CHECK (actor = '7c7cf913-b565-4931-9bc9-7f9b82e2be92'::uuid
         AND target = 'bce01e5a-bb39-4da9-b378-7df25f49ad63'::uuid
         AND operation = 'sheet'::text) NOT VALID;

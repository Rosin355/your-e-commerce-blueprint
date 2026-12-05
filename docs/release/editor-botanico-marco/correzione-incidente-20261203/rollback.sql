-- Ripristina esattamente la definizione precedente.
ALTER TABLE public.marco_editor_usage DROP CONSTRAINT marco_editor_pilot_yucca_owner_only;
ALTER TABLE public.marco_editor_usage ADD CONSTRAINT marco_editor_pilot_yucca_owner_only
  CHECK (actor = '7c7cf913-b565-4931-9bc9-7f9b82e2be92'::uuid
         AND target = '42ff1821-a568-4582-9a27-09ed79f1400a'::uuid
         AND operation = 'sheet'::text) NOT VALID;

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { validResolutionReason } from '../../../supabase/functions/_shared/marco-sheet';

function OpenWarning({ warning, resolve }: { warning: string; resolve: (reason: string) => void }) {
  const [reason, setReason] = useState('');
  return (
    <li className='space-y-1'>
      <p>{warning.startsWith('Conflitto.') ? <strong>{warning}</strong> : warning}</p>
      <details>
        <summary>Risolvi con motivazione</summary>
        <label className='block'>
          Motivazione
          <Textarea maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} />
        </label>
        <Button disabled={!validResolutionReason(reason)} onClick={() => resolve(reason.trim())}>
          Segna come risolto
        </Button>
      </details>
    </li>
  );
}

export default function SourceWarningReview({ warnings, resolutions, onResolve }: {
  warnings: string[];
  resolutions: { warning: string; reason: string }[];
  onResolve: (warning: string, reason: string) => void;
}) {
  if (!warnings.length) return null;
  const decisions = new Map(resolutions.map((entry) => [entry.warning, entry.reason]));
  const open = [...new Set(warnings)].filter((warning) => !decisions.has(warning));
  return (
    <details className='space-y-2'><summary>Verifica fonti e avvisi ({open.length})</summary>
      {open.length > 0 && (
        <section aria-label='Avvisi da verificare'>
          <h3 className='font-medium'>Avvisi da verificare ({open.length})</h3>
          <p className='text-sm'>
            Segnalazioni sulle fonti della generazione. Verifica il testo corrente e registra l’esito nella
            bozza.
          </p>
          <ul className='space-y-2'>
            {open.map((warning) => (
              <OpenWarning
                key={warning}
                warning={warning}
                resolve={(reason) => onResolve(warning, reason)}
              />
            ))}
          </ul>
        </section>
      )}
      <details>
        <summary>Storico degli avvisi della generazione</summary>
        <ul>
          {[...new Set(warnings)].filter(w => decisions.has(w)).map((warning) => (
            <li key={warning}>
              {warning} ·{' '}
              {decisions.has(warning)
                ? 'Risolto nella revisione: ' + decisions.get(warning)
                : 'Da verificare'}
            </li>
          ))}
        </ul>
      </details>
    </details>
  );
}

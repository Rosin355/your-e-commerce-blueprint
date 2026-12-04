import ValueDisplay from './ValueDisplay';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { callAdminAiApi } from '../lib/adminApi';
import { marcoCatalogFields } from '../lib/marcoCatalog';
import type { DraftRow } from './MarcoBotanicalEditor';

const labels: Record<string, string> = {
  description: 'Descrizione estesa e sezioni botaniche',
  short_description: 'Descrizione breve',
  nome_botanico: 'Nome botanico',
  curiosita: 'Curiosità',
  key_features: 'Caratteristiche',
  key_benefits: 'Benefici',
  faq: 'Domande frequenti',
  seo_title: 'Titolo SEO',
  seo_description: 'Meta description',
};
export default function MarcoCatalogTransfer(
  { id, productId, destination, revision, onAvailable, allowed, current, prepare }: {
    id: string;
    productId: string | null;
    destination?: string;
    revision: number;
    onAvailable?: (ready: boolean) => void;
    allowed: (key: string) => boolean;
    current: (key: string) => unknown;
    prepare: (key: string, value: unknown) => void;
  },
) {
  const [row, setRow] = useState<DraftRow>();
  const [linked, setLinked] = useState<string>();
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setRow(undefined);
    setLinked(undefined);
    setError('');
    onAvailable?.(false);
    callAdminAiApi<{ row: DraftRow | null; catalogProductId?: string | null }>({
      action: 'marco_open',
      id,
      productId,
      catalogTransfer: true,
    }).then(({ row, catalogProductId }) => {
      if (!active) return;
      if (!productId && catalogProductId === undefined) {
        setError('Aggiornare la Edge compatibile prima del trasferimento.');
      } else if (destination && catalogProductId !== destination) {
        setError('Questa scheda non è associata al prodotto aperto.');
      } else if (catalogProductId && !destination) setLinked(catalogProductId);
      else if (row?.state === 'ready' && row.revision === revision) {
        setRow(row);
        onAvailable?.(true);
      } else setError('La revisione è cambiata. Riapri la scheda botanica.');
    }).catch(() => {
      if (active) setError('Revisione botanica non disponibile.');
    });
    return () => {
      active = false;
    };
  }, [id, productId, destination, revision, onAvailable]);
  const fields = row ? marcoCatalogFields(row.document) : [];
  return (
    <section className='space-y-2 rounded-lg border p-4' aria-label='Trasferimento scheda botanica'>
      <h2 className='font-semibold'>Campi della revisione botanica {revision}</h2>
      {linked && (
        <Link className='underline' to={'/admin/products/' + linked + '?gestione=1&scheda=' + id + '&revisione=' + revision}>
          Apri il prodotto già associato e verifica l’operazione
        </Link>
      )}
      {error && <p role='alert'>{error}</p>}
      {row && row.document.texts['Domande frequenti (Q&A)']?.trim() &&
        !fields.some(([key]) => key === 'faq') &&
        (
          <p role='status'>
            Le FAQ restano nella scheda privata. Per trasferirle, separa ogni domanda e risposta dalla coppia
            successiva con una riga vuota e revisiona la scheda.
          </p>
        )}
      {fields.map(([key, value]) => (
        <details key={key}>
          <summary>{labels[key]}</summary>
          <p>Valore corrente</p>
          <ValueDisplay value={current(key)} richText={key==='description'} />
          <p>Valore dalla scheda</p>
          <ValueDisplay value={value} richText={key==='description'} />
          <details><summary>Dettagli avanzati</summary><pre className="whitespace-pre-wrap break-all">{JSON.stringify({attuale:current(key),proposto:value},null,2)}</pre></details>
          <Button disabled={!allowed(key)} onClick={() => prepare(key, value)}>Prepara questo campo</Button>
        </details>
      ))}
    </section>
  );
}

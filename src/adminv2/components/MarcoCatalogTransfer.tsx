import { readEditorialFaq } from '../lib/editorialFaq';
import { toast } from '@/components/ssntl/toast';
import { PDP_LABELS } from '../../../supabase/functions/_shared/marco-pdp-fields';
import FieldEditor from './FieldEditor';
import { normalizeEditorValue } from '../lib/fieldValueCodecs';
import type { AdminField } from '../lib/adminApi';
import ValueDisplay from './ValueDisplay';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { callAdminAiApi } from '../lib/adminApi';
import { combineDestination } from '../lib/marcoWorkspace';
import { marcoCatalogFields } from '../lib/marcoCatalog';
import type { DraftRow } from './MarcoBotanicalEditor';

const labels: Record<string, string> = {
  description: 'Descrizione estesa e sezioni botaniche',
  short_description: 'Descrizione breve',
  nome_botanico: 'Nome botanico',
  ...PDP_LABELS,
  key_features: 'Caratteristiche',
  key_benefits: 'Benefici',
  difficolta_di_coltivazione: 'Difficoltà di coltivazione',
  periodo_di_raccolta: 'Calendario · Raccolta',
  periodo_di_messa_a_dimora: 'Calendario · Messa a dimora',
  special_bullets: 'Cosa lo rende speciale',
  periodo_di_fioritura: 'Calendario · Fioritura',
  periodo_ottimale_di_potatura: 'Calendario · Potatura',
  faq: 'Domande frequenti',
  seo_title: 'Titolo SEO',
  seo_description: 'Meta description',
};
type TransferDefinition = Pick<
  AdminField,
  'key' | 'label' | 'editorType' | 'dataType' | 'required' | 'validationRules'
>;

function TransferProposal({ name, original, current, definition, allowed, prepare }: {
  name: string;
  original: unknown;
  current: unknown;
  definition?: TransferDefinition;
  allowed: boolean;
  prepare: (value: unknown) => void;
}) {
  const [proposal, setProposal] = useState(original);
  const [editing, setEditing] = useState(false);
  const [rejected, setRejected] = useState(false);
  const [error, setError] = useState('');
  function accept() {
    const normalized = definition && proposal !== original
      ? normalizeEditorValue(definition, proposal)
      : { ok: true as const, value: proposal };
    if (normalized.ok === false) {
      setError(normalized.message);
      return;
    }
    if (
      current != null && current !== '' &&
      JSON.stringify(current) !== JSON.stringify(normalized.value) &&
      !window.confirm('Sostituire il valore corrente di ' + labels[name] + ' nella preparazione locale?')
    ) return;
    prepare(normalized.value);
    toast.info('Campo preparato nella compilazione',{id:'marco-trasferimento:'+name});
    setEditing(false);
    setError('');
  }
  return (
    <details>
      <summary>{labels[name]}</summary>
      <p>Valore corrente</p>
      <ValueDisplay value={current} richText={name === 'description'} />
      {rejected
        ? (
          <p>
            Proposta esclusa da questa preparazione.{' '}
            <button className='underline' onClick={() => setRejected(false)}>Rivedi proposta</button>
          </p>
        )
        : (
          <>
            <p>Valore proposto</p>
            {editing && definition
              ? (
                <FieldEditor
                  disabled={!allowed}
                  field={definition}
                  value={proposal}
                  onChange={(v) => {
                    setProposal(v);
                    setError('');
                  }}
                />
              )
              : <ValueDisplay value={proposal} richText={name === 'description'} />}
            {error && <p role='alert'>{error}</p>}
            <details>
              <summary>Dettagli avanzati</summary>
              <pre className='whitespace-pre-wrap break-all'>{JSON.stringify({attuale:current,revisione:original,proposto:proposal},null,2)}</pre>
            </details>
            {!allowed && <p>Destinazione non disponibile per questa bozza o per il tuo account.</p>}
            <Button disabled={!allowed} onClick={accept}>Prepara questo campo</Button>
            {allowed && definition && (
              <Button variant='outline' onClick={() => setEditing((v) => !v)}>
                {editing ? 'Chiudi modifica' : 'Modifica proposta'}
              </Button>
            )}
            {JSON.stringify(current) !== JSON.stringify(proposal) && (
              <Button
                variant='outline'
                onClick={() => {
                  setProposal(original);
                  setEditing(false);
                  setRejected(true);
                  setError('');
                }}
              >
                Rifiuta proposta
              </Button>
            )}
          </>
        )}
    </details>
  );
}
export default function MarcoCatalogTransfer(
  { id, productId, destination, revision, workspace, onAvailable, allowed, current, definitionFor, prepare }: {
    id: string;
    productId: string | null;
    destination?: string;
    workspace?: boolean;
    revision: number;
    onAvailable?: (ready: boolean, row?: DraftRow) => void;
    allowed: (key: string) => boolean;
    definitionFor: (key: string) => TransferDefinition | undefined;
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
      else if (!productId && row?.document.sourceWarnings?.some(w =>
        !row.document.sourceWarningResolutions?.some(r => r.warning === w))) {
        setError('Verifica gli avvisi sulle fonti nella scheda botanica prima di continuare.');
      } else if (row?.state === 'ready' && row.revision === revision) {
        setRow(row);
        onAvailable?.(true, row);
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
    <section id='trasferimento-botanico' tabIndex={-1} className='space-y-2 rounded-lg border p-4' aria-label='Trasferimento scheda botanica'>
      <h2 className='font-semibold'>Campi della revisione botanica {revision}</h2>
      {linked && (
        <Link
          className='underline'
          to={'/admin/products/' + linked + '?gestione=1&scheda=' + id + '&revisione=' + revision}
        >
          Apri il prodotto già associato e verifica l’operazione
        </Link>
      )}
      {error && <p role='alert'>{error} {!productId && <Link className="underline" to={'/admin/products/new?bozza='+id}>Riapri la bozza privata</Link>}</p>}
      {row && !productId && !destination && <p className="text-sm">Apri i testi verificati e scegli «Prepara questo campo» per trasferirli. Controlla la descrizione estesa e completa i mesi manualmente.</p>}
      {row && row.document.texts['Domande frequenti (Q&A)']?.trim() &&
        !fields.some(([key]) => key === 'faq') &&
        (
          <p role='status'>
            Le FAQ restano nella scheda privata. {readEditorialFaq(row.document).issue || 'Controlla la revisione prima di trasferirle.'}
          </p>
        )}
      {row && !workspace && (
        <Link
          className='underline'
          to={productId
            ? '/admin/products/' + productId + '?botanica=1'
            : '/admin/products/new?bozza=' + id}
        >
          Modifica o rigenera nella scheda botanica
        </Link>
      )}
      {fields.filter(([key])=>(!workspace && (productId || destination)) || !key.startsWith('periodo_')).map(([key, value]) => (
        <TransferProposal
          key={id + ':' + revision + ':' + key + (workspace ? ':'+JSON.stringify(current(key)) : '')}
          name={key}
          definition={definitionFor(key)}
          original={workspace ? combineDestination(key,current(key),value) : value}
          current={current(key)}
          allowed={allowed(key)}
          prepare={(v) => prepare(key, v)}
        />
      ))}
    </section>
  );
}

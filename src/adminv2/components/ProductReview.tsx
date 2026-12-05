import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { type AdminField, callAdminApi, callCatalogCommand, type ProductDetail } from '../lib/adminApi';
import { normalizeEditorValue } from '../lib/fieldValueCodecs';
import { fieldWriteVersion } from '../lib/fieldWriteVersion';
import ValueDisplay from './ValueDisplay';
import AiErrorNotice from './AiErrorNotice';

export type StagedField = { value: unknown; version: number | null; hash?: string; revision: number };
interface Item {
  field: AdminField;
  change: StagedField;
  send: boolean;
}
function equal(a: unknown, b: unknown) {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}
export default function ProductReview(
  { productId, items, onDone, onRefresh, savedOnly = false }: {
    productId: string;
    savedOnly?: boolean;
    items: Item[];
    onDone: (fieldKey: string) => void;
    onRefresh: () => Promise<unknown>;
  },
) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [done, setDone] = useState<string[]>([]);
  const [review, setReview] = useState<Item[]>();
  const submitting = useRef(false);
  const [selected, setSelected] = useState<string[]>([]);
  async function submit() {
    if (!review || submitting.current || error) return;
    submitting.current = true;
    setBusy(true);
    setDone([]);
    async function getField(key: string) {
      const detail = await callAdminApi<ProductDetail>({ action: 'get_product', productId });
      if (detail.product.productId !== productId) throw new Error('Identità prodotto cambiata.');
      return {
        field: detail.sections.flatMap((s) => s.fields).find((f) => f.key === key),
        live: detail.shopifyLive,
      };
    }
    try {
      for (const { field, change, send } of review.filter(item => !savedOnly || selected.includes(item.field.key))) {
        const { field: before, live } = await getField(field.key);
        if (
          !before?.capabilities.canUpdate || fieldWriteVersion(before) !== change.version ||
          before.shopifyBaselineHash !== change.hash ||
          (send && (!live.identityVerified || !before.shopifySyncAllowed || !change.hash))
        ) throw new Error('Il confronto è cambiato. Rileggi ' + field.label + '.');
        let saved = before;
        let after = live;
        if (savedOnly) {
          if (!equal(saved.value,change.value)) throw new Error('Il valore approvato è cambiato. Rileggi ' + field.label + '.');
        } else {
          const normalized = normalizeEditorValue(before, change.value);
          if (normalized.ok === false) throw new Error(normalized.message);
          await callCatalogCommand({
            action: 'update_field',
            productId,
            fieldKey: field.key,
            value: normalized.value,
            expectedVersion: change.version,
            expectedShopifyHash: change.hash,
          }, { reviewed: true });
          const refreshed = await getField(field.key);
          if (!refreshed.field || !equal(refreshed.field.value, normalized.value)) {
            throw new Error('Controllare il salvataggio locale di ' + field.label + '.');
          }
          saved = refreshed.field;
          after = refreshed.live;
        }
        if (send) {
          if (
            !after.identityVerified || !saved.shopifySyncAllowed || saved.version === null ||
            saved.shopifyBaselineHash !== change.hash ||
            (savedOnly && (saved.version !== change.version || saved.publishBlocked || saved.reviewStatus !== "approved" || saved.shopifyDestination !== field.shopifyDestination))
          ) throw new Error('Shopify è cambiato dopo il salvataggio di ' + field.label + '.');
          await callCatalogCommand({
            action: 'sync_field',
            productId,
            fieldKey: field.key,
            expectedVersion: saved.version,
            expectedShopifyHash: change.hash,
          }, { reviewed: true });
        }
        setDone(
          (old) => [...old, field.label + (send ? ' · aggiornamento verificato' : ' · salvato in Admin')],
        );
        onDone(field.key);
      }
      setReview(undefined);
    } catch (e) {
      setError(
        (e instanceof Error ? e.message : 'Esito incerto.') +
          ' Controlla lo storico e rileggi i valori prima di proseguire.',
      );
    } finally {
      try {
        await onRefresh();
      } finally {
        submitting.current = false;
        setBusy(false);
      }
    }
  }
  if (!items.length && !review && !done.length) return null;
  return (
    <section className='space-y-3 rounded-lg border p-4' aria-label={savedOnly ? 'Sincronizzazione prodotto' : 'Revisione modifiche'}>
      <h2 className='font-semibold'>{savedOnly ? 'Modifiche salvate da sincronizzare' : 'Modifiche preparate'}</h2>
      {!review && !!items.length && (
        <Button
          variant='editorial'
          onClick={() => {
            setReview(items);
            setSelected([]);
            setDone([]);
          }}
        >
          {savedOnly ? 'Sincronizza con Shopify' : 'Rivedi modifiche'} ({items.length})
        </Button>
      )}
      {review && (
        <>
          <ul className='space-y-3'>
            {review.map(({ field, change, send }) => (
              <li key={field.key} className='rounded border p-3'>
                {savedOnly && <label><input type="checkbox" disabled={busy} checked={selected.includes(field.key)}
                  onChange={event => setSelected(keys => event.target.checked ? [...keys,field.key] : keys.filter(key => key !== field.key))}/> Invia {field.label}</label>}
                <strong className="block">{field.label}</strong>
                <p>{savedOnly ? 'Shopify · '+field.shopifyDestination : send ? 'Admin e Shopify' : 'Solo Admin'}</p>
                <p>Valore attuale</p>
                <ValueDisplay
                  richText={field.editorType === 'richtext'}
                  value={send ? field.shopifyLiveValue : field.value}
                  label={field.label}
                />
                <p>Nuovo valore</p>
                <ValueDisplay
                  richText={field.editorType === 'richtext'}
                  value={change.value}
                  label={field.label}
                />
              </li>
            ))}
          </ul>
          <div className='flex flex-wrap gap-2'>
            <Button
              variant='outline'
              disabled={busy}
              onClick={() => {
                setReview(undefined);
                setError('');
              }}
            >
              Chiudi riepilogo
            </Button>
            <Button
              variant='shopify'
              disabled={busy || !!error || (savedOnly && !selected.length) ||
                !review.every((i) =>
                  items.some((v) => v.field.key === i.field.key && v.change.revision === i.change.revision)
                )}
              onClick={() => void submit()}
            >
              {busy ? 'Operazione in corso…' : savedOnly ? 'Conferma invio dei campi selezionati' : review.some((i) => i.send) ? 'Sincronizza con Shopify' : 'Conferma salvataggio interno'}
            </Button>
          </div>
        </>
      )}
      {error && <AiErrorNotice>{error}</AiErrorNotice>}
      {!!done.length && <ul role='status'>{done.map((s) => <li key={s}>{s}</li>)}</ul>}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {useAuth} from '@/hooks/useAuth';
import {marcoOwnerId} from '../../../supabase/functions/_shared/marco-owner';
import MarcoCosts from '../components/MarcoCosts';
import { useAdminContext } from '../hooks/useAdminData';
import { callAdminAiApi } from '../lib/adminApi';
import { type MarcoState, stateLabels } from '../../../supabase/functions/_shared/marco-sheet';
type Item = { id: string; product_id: string | null; name: string; state: MarcoState };
const labels = {
  day_calls: 'Altri suggerimenti Admin · chiamate al giorno',
  month_calls: 'Altri suggerimenti Admin · chiamate al mese',
  day_tokens: 'Token riservabili al giorno',
  month_tokens: 'Token riservabili al mese',
  product_generations: 'Generazioni per prodotto',
  session_rewrites: 'Riscritture per sessione',
  output_tokens: 'Token di output per chiamata',
};
type Limits = Record<keyof typeof labels, number>;
type Summary = {
  limits: Limits;
  usage: {
    calls: number;
    reservations: number;
    input_tokens: number | null;
    output_tokens: number | null;
    reasoning_tokens: number | null;
    total_tokens: number | null;
    unknown_calls: number;
  };
  completed: number;
  remainingDayTokens: number;
  remainingMonthTokens: number;
};
function Budget() {
  const [summary, setSummary] = useState<Summary>(),
    [limits, setLimits] = useState<Limits>(),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function load(change = false) {
    if (change && !window.confirm('Applicare questi limiti alle nuove richieste AI?')) return;
    setBusy(true);
    setError('');
    try {
      const res = await callAdminAiApi<{ summary: Summary }>(
        change ? { action: 'marco_limits', limits, confirm: true } : { action: 'marco_budget' },
      );
      setSummary(res.summary);
      setLimits(res.summary.limits);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  return (
    <section className='space-y-3'>
      <h2 className='text-xl font-semibold'>Consumi AI del mese</h2>
      {error && <p role='alert'>{error}</p>}
      {summary && limits && (
        <>
          <dl className='grid gap-2 sm:grid-cols-2'>
            {Object.entries({
              'Chiamate inoltrate': summary.usage.calls,
              'Richieste prenotate': summary.usage.reservations,
              'Token di input riportati': summary.usage.input_tokens,
              'Token di output riportati': summary.usage.output_tokens,
              'Di cui ragionamento': summary.usage.reasoning_tokens,
              'Token totali riportati': summary.usage.total_tokens,
              'Chiamate senza totale riportato': summary.usage.unknown_calls,
              'Token ancora riservabili oggi': summary.remainingDayTokens,
              'Token ancora riservabili nel mese': summary.remainingMonthTokens,
              'Schede revisionate o pronte': summary.completed,
              'Costo monetario stimato': null,
              'Crediti Lovable addebitati': null,
            }).map(([k, v]) => (
              <div key={k}>
                <dt className='text-sm text-muted-foreground'>{k}</dt>
                <dd>{v ?? 'Non disponibile'}</dd>
              </div>
            ))}
          </dl>
          <details>
            <summary>Configura limiti</summary>
            <fieldset disabled={busy} className='mt-3 grid gap-3 sm:grid-cols-2'>
              {(Object.keys(labels) as (keyof Limits)[]).map((k) => (
                <label key={k}>
                  {labels[k]}
                  <Input
                    type='number'
                    step='1'
                    min={0}
                    value={limits[k]}
                    onChange={(e) => setLimits({ ...limits, [k]: e.target.valueAsNumber })}
                  />
                </label>
              ))}
              <Button onClick={() => void load(true)}>Salva limiti</Button>
            </fieldset>
          </details>
        </>
      )}
      <Button variant='outline' disabled={busy} onClick={() => void load()}>Aggiorna consumi</Button>
    </section>
  );
}
export default function MarcoDraftsPage() {
  const {user}=useAuth();
  const { data: ctx } = useAdminContext();
  const [items, setItems] = useState<Item[]>([]),
    [offset, setOffset] = useState(0),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(true);
  const [budget, setBudget] = useState(()=>new URLSearchParams(location.search).has('consumi'));
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError('');
    callAdminAiApi<{ items: Item[] }>({ action: 'marco_list', offset }).then((r) => {
      if (active) setItems(r.items);
    })
      .catch((e) => {
        if (active) setError(e.message);
      }).finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [offset]);
  return (
    <div className='max-w-3xl space-y-5'>
      <Link className='underline' to='/admin/products'>Cerca un prodotto</Link>
      <h1 className='text-2xl font-semibold'>Bozze salvate</h1>
      <Link className='underline' to='/admin/products/new'>Nuova scheda botanica</Link>
      {error
        ? <p role='alert'>{error}</p>
        : busy
        ? <p role='status'>Caricamento…</p>
        : (
          <ul className='divide-y'>
            {items.map((i) => (
              <li key={i.id} className='py-3'>
                <Link
                  className='font-medium underline'
                  to={i.product_id ? '/admin/products/' + i.product_id + '?botanica=1' : '/admin/products/new?bozza=' + i.id}
                >
                  {i.name}
                </Link>
                <span className='ml-3 text-sm'>{stateLabels[i.state]}</span>
              </li>
            ))}
            {!items.length && <li>Nessuna bozza in questa pagina.</li>}
          </ul>
        )}
      <div className='flex gap-2'>
        <Button variant='outline' disabled={!offset || busy} onClick={() => setOffset((n) => n - 30)}>
          Precedenti
        </Button>
        <Button
          variant='outline'
          disabled={items.length < 30 || busy}
          onClick={() => setOffset((n) => n + 30)}
        >
          Successive
        </Button>
      </div>
      {user?.id===marcoOwnerId && ctx?.roles.includes('admin') && (
        <>
          <Button variant='outline' aria-expanded={budget} onClick={() => setBudget(!budget)}>
            Consumi AI
          </Button>
          {budget && <MarcoCosts pilot={<Budget/>} />}
        </>
      )}
    </div>
  );
}

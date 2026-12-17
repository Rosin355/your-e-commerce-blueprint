import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { canOpenBotanicalDrafts } from '../lib/flags';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {useAuth} from '@/hooks/useAuth';
import {marcoOwnerId} from '../../../supabase/functions/_shared/marco-owner';
import MarcoCosts from '../components/MarcoCosts';
import TeamDrafts from '../components/TeamDrafts';
import { useAdminContext } from '../hooks/useAdminData';
import { callAdminAiApi } from '../lib/adminApi';
import { type MarcoState, stateLabels } from '../../../supabase/functions/_shared/marco-sheet';
type Item = { id: string; product_id: string | null; name: string; state: MarcoState; revision: number };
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
  const { data: ctx, isLoading } = useAdminContext();
  const canRead = canOpenBotanicalDrafts(ctx);
  const owner = user?.id === marcoOwnerId && ctx?.roles.includes('admin');
  const [budget, setBudget] = useState(() => new URLSearchParams(location.search).has('consumi'));
  if (isLoading) return <p role="status">Verifica accesso…</p>;
  return (
    <div className="max-w-3xl space-y-5">
      <Link className="underline" to="/admin/products">Cerca un prodotto</Link>
      <h1 className="text-2xl font-semibold">Bozze salvate</h1>
      {canRead ? (
        <DraftArchive key={user?.id} privateDrafts={ctx?.operationalCapabilities?.drafts === true} />
      ) : <p role="alert">Accesso alle bozze non disponibile per questo account.</p>}
      {ctx?.roles.includes('admin') && <TeamDrafts key={'team:' + user?.id} />}
      {owner && (
        <>
          <Button variant="outline" aria-expanded={budget} onClick={() => setBudget(!budget)}>Consumi AI</Button>
          {budget && <MarcoCosts pilot={<Budget />} />}
        </>
      )}
    </div>
  );
}

function DraftArchive({ privateDrafts }: { privateDrafts: boolean }) {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const privateOnly = privateDrafts && params.has('private');
  const [search, setSearch] = useState(() => privateOnly && typeof location.state?.search === 'string' ? location.state.search : '');
  const [state, setState] = useState('');
  const [items, setItems] = useState<Item[]>([]),
    [offset, setOffset] = useState(0),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(true);
  const allPages = privateOnly || !!search.trim() || !!state;
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError('');
    async function readArchive() {
      const found = new Map<string, Item>();
      for (let start = allPages ? 0 : offset; active; start += 30) {
        const {items: page} = await callAdminAiApi<{ items: Item[] }>({ action: 'marco_list', offset:start });
        if (!active) return;
        const before = found.size;
        for (const item of page) found.set(item.id, item);
        if (!allPages || page.length < 30) break;
        if (before === found.size) throw Error('Archivio in aggiornamento. Riprova la ricerca.');
      }
      if (active) setItems([...found.values()]);
    }
    void readArchive()
      .catch((e) => {
        if (active) setError(e.message);
      }).finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [offset, allPages, attempt]);
  const query = search.trim().toLocaleLowerCase('it');
  const visible = items.filter(item =>
    (privateDrafts || item.product_id) && (!privateOnly || !item.product_id) && (!state || item.state === state) &&
    item.name.toLocaleLowerCase('it').includes(query)
  );
  return (
    <section aria-label="Archivio botanico" className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {privateOnly ? 'Le mie bozze private · schede botaniche personali per nuovi prodotti. Apri la scheda per verificare se è già collegata al catalogo.' :
          'Schede interne dalla più recente. Lo stato Shopify si verifica nella scheda prodotto.'}
      </p>
      {privateDrafts && <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" aria-pressed={privateOnly} onClick={()=>{
          setOffset(0);setParams(privateOnly ? {} : {private:'1'});
        }}>{privateOnly ? 'Mostra tutte le schede' : 'Solo le mie bozze private'}</Button>
        <Link className="underline" to="/admin/products/new">Nuova scheda botanica</Link>
      </div>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-medium">
          <span>Cerca per nome nell’archivio</span>
          <Input type="search" value={search} onChange={event => setSearch(event.target.value)} />
        </label>
        <label className="space-y-1 text-sm font-medium">
          <span>Stato della scheda</span>
          <select className="block h-10 w-full rounded-md border border-input bg-background px-3"
            value={state} onChange={event => setState(event.target.value)}>
            <option value="">Tutti gli stati</option>
            {Object.entries(stateLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>
      {error ? <p role="alert">{error} <Button onClick={()=>retry(n=>n+1)}>Riprova</Button></p> : busy ? <p role="status">Caricamento…</p> : (
        <ul className="divide-y rounded-lg border bg-card">
          {visible.map(item => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0 flex-1 basis-60 space-y-1 [overflow-wrap:anywhere]">
                <p className="text-sm text-muted-foreground">
                  {item.product_id ? 'Revisione di prodotto in catalogo' : 'Nuovo prodotto · bozza privata'}
                </p>
                <h2 className="font-semibold">{item.name || 'Scheda senza titolo'}</h2>
                <p className="text-sm">{stateLabels[item.state]} · Revisione {item.revision}</p>
              </div>
              <Button asChild variant="outline" className="min-h-11">
                <Link aria-label={'Continua modifica · ' + item.name}
                  to={item.product_id ? '/admin/products/' + item.product_id : '/admin/products/new?bozza=' + item.id}>
                  Continua modifica
                </Link>
              </Button>
            </li>
          ))}
          {!visible.length && <li className="p-4" role="status">
            {privateOnly ? 'Nessuna bozza privata corrispondente.' : allPages ? 'Nessun risultato in archivio.' : 'Nessuna bozza in questa pagina.'}
          </li>}
        </ul>
      )}
      {!allPages && (offset > 0 || items.length === 30) && (
        <div className="flex gap-2">
          <Button variant="outline" disabled={busy || offset === 0} onClick={() => setOffset(offset - 30)}>Precedenti</Button>
          <Button variant="outline" disabled={busy || items.length < 30} onClick={() => setOffset(offset + 30)}>Successive</Button>
        </div>
      )}
    </section>
  );
}

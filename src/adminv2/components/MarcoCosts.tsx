import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { callAdminAiApi } from '../lib/adminApi';
import { notifyOperation } from '../lib/operationFeedback';
import { useAuth } from '@/hooks/useAuth';
import { costCsv, costNotice, type CostReport, type CostRow } from '../lib/marcoCosts';

const euro = (n: number) =>
  n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 5 });
const read = (day: string, offset: number, cutoff?: string) =>
  callAdminAiApi<{ report: CostReport; cutoff: string }>({ action: 'marco_costs', day, offset, cutoff });
export function OwnerCostNotice() {
  const {user} = useAuth();
  const { data, isError } = useQuery({
    queryKey: ['admin', 'costs', user?.id, new Date().toISOString().slice(0, 10), 0],
    enabled: Boolean(user),
    queryFn: () => read(new Date().toISOString().slice(0, 10), 0),
    select: result => costNotice(result.report.month),
    staleTime: 60000,
    refetchInterval: 60000,
    retry: false,
  });
  return data || isError
    ? (
      <aside className='rounded border p-3' role='status'>
        {isError ? 'Monitoraggio dei costi temporaneamente indisponibile.' : data}{' '}
        <Link className='underline' to='/admin/bozze-editoriali?consumi=1'>Consumi AI</Link>
      </aside>
    )
    : null;
}
export default function MarcoCosts({pilot}:{pilot:React.ReactNode}) {
  const {user} = useAuth();
  const [pilotOpen,setPilotOpen]=useState(false);
  const [day, setDay] = useState(() => new Date().toISOString().slice(0, 10));
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const costs = useQuery({
    queryKey: ['admin', 'costs', user?.id, day, offset],
    enabled: Boolean(user),
    queryFn: () => read(day, offset),
    refetchInterval: 60000,
    staleTime: 60000,
    retry: false,
  });
  const report = costs.data?.report;
  async function refreshCosts() {
    if (busy || costs.isFetching) return;
    setBusy(true);
    try {
      await notifyOperation({action:'marco_costs'}, async () => {
        const result = await costs.refetch();
        if (result.error) throw result.error;
        return result.data;
      }, {explicit:true});
      setError('');
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  async function exportMonth() {
    setBusy(true);
    try {
      const first = await read(day, 0);
      const rows: CostRow[] = [...first.report.rows];
      while (rows.length < first.report.month.reservations) {
        const next = await read(day, rows.length, first.cutoff);
        if (!next.report.rows.length) throw Error('Esportazione incompleta. Riprova.');
        rows.push(...next.report.rows);
      }
      if (new Set(rows.map((r) => r.request_id)).size !== first.report.month.reservations) {
        throw Error('Registro cambiato. Ripeti l’esportazione.');
      }
      const url = URL.createObjectURL(
        new Blob(['\ufeff' + costCsv(rows)], { type: 'text/csv;charset=utf-8' }),
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = 'consumi-ai-' + day.slice(0, 7) + '.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function toggle() {
    if (
      !report || !window.confirm(
        report.suspended
          ? 'Riprendere le generazioni secondo la policy configurata?'
          : 'Sospendere le nuove generazioni AI?',
      )
    ) return;
    setBusy(true);
    try {
      await callAdminAiApi({ action: 'marco_suspend', confirm: true, suspended: !report.suspended });
      await costs.refetch();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label='Consumi AI' className='space-y-4 rounded-lg border p-4'>
      <h2 className='text-xl font-semibold'>Consumi AI</h2>
      <label>
        Giorno di riferimento (UTC){' '}
        <input
          type='date'
          value={day}
          onChange={(e) => {
            if (e.target.value) {
              setDay(e.target.value);
              setOffset(0);
            }
          }}
        />
      </label>
      {(error || costs.error) && <p role='alert'>{error || (costs.error as Error).message}</p>}
      <Button type='button' variant='outline' disabled={busy || costs.isFetching} onClick={refreshCosts}>Aggiorna</Button>
      {report && (
        <>
          <p>
            {report.suspended
              ? 'Generazioni sospese'
              : report.version === 1
              ? 'Policy ordinaria attiva'
              : 'Policy pilota attiva'}
          </p>
          {([['Giorno', report.day], ['Mese', report.month]] as const).map(([label, t]) => (
            <p key={label}>
              {label}: {t.calls} chiamate · STIMA sui consumi valorizzati{' '}
              {t.unknown === t.calls && t.calls > 0 ? 'non disponibile' : euro(t.known_eur)}{' '}
              · senza stima {t.unknown}
            </p>
          ))}
          {costNotice(report.month) && <p role='status'>{costNotice(report.month)}</p>}
          <p>
            Le soglie sono avvisi. Importo effettivo disponibile nella fatturazione Cloud e AI del
            workspace Lovable. I crediti di sviluppo sono separati.
          </p>
          <div className='flex flex-wrap gap-2'>
            <Button disabled={busy} onClick={toggle}>
              {report.suspended ? 'Riprendi generazioni' : 'Sospendi generazioni'}
            </Button>
            <Button variant='outline' disabled={busy} onClick={exportMonth}>Esporta mese in CSV</Button>
          </div>
          <div className='max-w-full overflow-x-auto'>
            <table>
              <caption>Registro delle prenotazioni AI dell’app</caption>
              <thead>
                <tr>
                  {[
                    'Operatore',
                    'Data UTC',
                    'Modello',
                    'Operazione',
                    'Chiamate',
                    'Token input',
                    'Token output',
                    'STIMA €',
                    'Effettivo €',
                  ].map((s) => <th className='p-2' key={s}>{s}</th>)}
                </tr>
              </thead>
              <tbody>
                {report.rows.map((r) => (
                  <tr key={r.request_id}>
                    {[
                      r.operator,
                      r.reserved_at,
                      r.model,
                      (r.botanical ? 'Botanica ' : 'Catalogo ') +
                      (r.operation === 'sheet' ? 'Scheda' : 'Riscrittura'),
                      Number(r.sent),
                      r.input_tokens,
                      r.output_tokens,
                      r.estimate_eur === null ? null : euro(r.estimate_eur),
                      null,
                    ].map((v, i) => <td key={i} className='p-2'>{v ?? 'N/D'}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button disabled={!offset} onClick={() => setOffset((n) => n - 100)}>Precedenti</Button>{' '}
          <Button
            disabled={offset + 100 >= report.month.reservations}
            onClick={() => setOffset((n) => n + 100)}
          >
            Successive
          </Button>
          {report.version===0 && <details onToggle={e=>setPilotOpen(e.currentTarget.open)}>
            <summary>Dettagli avanzati · Limiti del pilota</summary>
            {pilotOpen && pilot}
          </details>}
        </>
      )}
    </section>
  );
}

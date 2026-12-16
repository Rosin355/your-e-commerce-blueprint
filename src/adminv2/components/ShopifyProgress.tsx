import { useEffect, useRef } from 'react';
import { AlertTriangle, Check, CheckCircle2, Circle, ExternalLink, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const phases = {
  preparing: 'Preparazione aggiornamento',
  waiting: 'In attesa',
  saving: 'Salvataggio interno',
  sending: 'Sincronizzazione in corso',
  checking: 'Rilettura Shopify',
  verified: 'Verificato su Shopify',
  failed: 'Non aggiornato',
  uncertain: 'Esito incerto',
};

export type SyncProgress = {
  fields: {key:string; label:string}[];
  verified: number;
  phase: Exclude<keyof typeof phases, 'waiting' | 'verified'> | 'success';
};

function fieldPhase(run: SyncProgress, index: number): keyof typeof phases {
  if (index < run.verified) return 'verified';
  if (run.phase === 'uncertain') return index === run.verified ? 'uncertain' : 'failed';
  if (run.phase === 'failed') return 'failed';
  return index === run.verified && run.phase !== 'success' ? run.phase : 'waiting';
}

export default function ShopifyProgress({run, title, error, href, close}: {
  run: SyncProgress; title: string; error: string; href?: string; close: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.focus({preventScroll:true});
    panel.current?.scrollIntoView({block:'start',behavior:'instant'});
  }, []);
  const total = run.fields.length;
  const percent = 100 * run.verified / total;
  const complete = run.verified === total;
  const stopped = run.phase === 'failed' || run.phase === 'uncertain';
  const active = !complete && !stopped && run.fields[run.verified];
  const Icon = stopped ? AlertTriangle : complete ? CheckCircle2 : Loader2;
  const tone = stopped ? 'text-amber-900' : complete ? 'text-green-800' : 'text-blue-800';
  return <div ref={panel} tabIndex={-1} className="scroll-mt-36 rounded-xl border bg-card text-sm focus:outline-none">
    <div className="space-y-3 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Icon aria-hidden className={cn('mt-0.5 size-6 shrink-0',tone,active && 'motion-safe:animate-spin')}/>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold leading-tight">
            {complete ? 'Prodotto aggiornato su Shopify' : stopped ? 'Aggiornamento Shopify interrotto' : 'Aggiornamento Shopify in corso'}
          </h2>
          <p className="mt-1 text-muted-foreground">{title}</p>
        </div>
        <strong className={cn('text-xl tabular-nums',tone)}>{Math.floor(percent)}%</strong>
      </div>
      <div role="progressbar" aria-label="Campi verificati su Shopify" aria-valuenow={run.verified}
        aria-valuemin={0} aria-valuemax={total} aria-valuetext={run.verified+' di '+total}
        className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={cn('h-full rounded-full motion-safe:transition-[width] motion-safe:duration-200',
          complete ? 'bg-green-700' : 'bg-blue-800')} style={{width:percent+'%'}}/>
      </div>
      <div role="status" aria-atomic="true" className="flex flex-wrap justify-between gap-x-3 gap-y-1">
        <strong className="font-medium tabular-nums">{run.verified} di {total} {total===1?'campo sincronizzato e verificato.':'campi sincronizzati e verificati.'}</strong>
        {active && <span className={tone}>{phases[fieldPhase(run,run.verified)]} · {active.label}</span>}
      </div>
      {error && <p role="alert" className="rounded-md bg-amber-50 p-3 text-amber-950">{error}</p>}
    </div>
    <ul className="divide-y border-t px-4 sm:px-5">
      {run.fields.map(({key,label},index)=>{
        const state = fieldPhase(run,index);
        const waiting = state==='waiting', verified = state==='verified';
        const warning = state==='failed' || state==='uncertain';
        const StepIcon = verified ? Check : waiting ? Circle : warning ? AlertTriangle : Loader2;
        return <li key={key} data-phase={state} className="flex items-center gap-3 py-2.5">
          <StepIcon aria-hidden className={cn('size-4 shrink-0', verified ? 'text-green-700' :
            waiting ? 'text-muted-foreground' : warning ? 'text-amber-800' : 'text-blue-800 motion-safe:animate-spin')}/>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <span className="font-medium">{label}</span>
            <span className={cn('text-xs', verified ? 'text-green-800' : warning ? 'text-amber-900' :
              waiting ? 'text-muted-foreground' : 'text-blue-800')}>{phases[state]}</span>
          </div>
        </li>;
      })}
    </ul>
    {(stopped || complete) && <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 sm:px-5">
      <Button variant="outline" size="sm" onClick={close}>Chiudi riepilogo</Button>
      {href && <a className="inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4" href={href}>
        Visualizza prodotto sul sito <ExternalLink size={15} aria-hidden/>
      </a>}
    </div>}
  </div>;
}

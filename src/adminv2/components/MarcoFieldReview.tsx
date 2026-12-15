import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  allMarcoFields, isSeoField, seoFields, validSlug, marcoHeadings,
  type MarcoField, type MarcoDocument, type MarcoHeading, type MarcoAssessment,
} from '../../../supabase/functions/_shared/marco-sheet';

export type FieldProposal = {
  original: string;
  edited: string;
  // The earlier Edge contract only carries claim and reason. Keep the
  // optional V2 classification local so the UI ships without an Edge update.
  assessment: Omit<MarcoAssessment, 'issues'> & {
    issues: (MarcoAssessment['issues'][number] & {kind?: keyof typeof reasons})[];
  };
  atoms: number[];
  sources: string[];
  warnings: string;
};
export type Decisions = Partial<Record<MarcoField, 'accepted' | 'rejected'>>;
export type Proposals = Partial<Record<MarcoField, FieldProposal>>;
export const fieldLabel = (h: MarcoField) => isSeoField(h) ? seoFields[h].label : h;
const valueOf = (doc: MarcoDocument, h: MarcoField) =>
  (isSeoField(h) ? doc.seo[seoFields[h].key] : doc.texts[h]) ?? '';
const support = { SUPPORTED: 'Con riscontro', REVIEW_REQUIRED: 'Da verificare', MISSING: 'Dati insufficienti' };
const reasons = {
  SAFETY: 'Controllo sensibile', FIELD: 'Pertinenza', INSUFFICIENT: 'Riscontro insufficiente',
  PARAPHRASE: 'Riformulazione', FORMAT: 'Formato',
};
const filters = ['Tutti', 'Da verificare', 'Mancanti', 'Accettati', 'Rifiutati'] as const;
export type Filter = typeof filters[number];

export function keywordError(value: string) {
  if (!value.trim()) return false;
  const words = value.toLocaleLowerCase('it').split(',').map(word => word.trim());
  return words.length > 5 || new Set(words).size !== words.length || words.includes('');
}

export function Proposal({ h, field, edit, decide, regenerate }: {
  h: MarcoField; field: FieldProposal; edit: (text: string) => void;
  decide: (accepted: boolean) => void; regenerate?: () => void;
}) {
  const max = isSeoField(h) ? seoFields[h].max : 8000;
  const { edited, assessment } = field;
  const error = edited.length > max ? 'Riduci il testo a ' + max + ' caratteri.'
    : h === 'seo_slug' && edited && !validSlug(edited) ? 'Usa minuscole, numeri e trattini singoli.'
    : h === 'seo_keywords' && keywordError(edited) ? 'Usa fino a cinque espressioni distinte, separate da virgole.' : '';
  return <section aria-label={'Proposta ' + fieldLabel(h)} className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <strong>Proposta AI</strong>
      <span data-status={assessment.status} className="rounded-md bg-muted px-2 py-1">{support[assessment.status]}</span>
    </div>
    <Textarea aria-label={'Modifica proposta ' + fieldLabel(h)} rows={isSeoField(h) ? 2 : h === marcoHeadings[1] ? 9 : 4}
      value={edited} onChange={event => edit(event.target.value)} />
    {isSeoField(h) && <p className="text-right text-xs text-muted-foreground">{edited.length} / {max}</p>}
    {error && <p role="alert">{error}</p>}
    <div className="flex flex-wrap gap-2">
      <Button disabled={!edited.trim() || !!error} onClick={() => decide(true)}>Accetta campo</Button>
      <Button variant="outline" onClick={() => decide(false)}>Rifiuta proposta</Button>
      {regenerate && <Button variant="link" onClick={regenerate}>Rigenera campo</Button>}
    </div>
    {!!assessment.issues.length && <div className="space-y-2 border-l-2 border-amber-500 pl-3 text-sm">
      <p className="font-medium">Da controllare nel testo originale</p>
      {assessment.issues.map(({claim, kind, reason}, i) => <p key={i}>
        <strong>{kind && reasons[kind] || 'Verifica del campo'}</strong> · {reason}
        {kind !== 'FORMAT' && <mark className="mt-1 block bg-amber-50 text-amber-950">{claim}</mark>}
      </p>)}
    </div>}
    {!assessment.issues.length && field.warnings && <p className="text-sm">{field.warnings}</p>}
    <details className="text-sm">
      <summary className="cursor-pointer">Originale AI e fonti ({field.sources.length})</summary>
      <p className="my-2 whitespace-pre-line">{field.original || 'Nessuna proposta documentata.'}</p>
      {field.sources.map((source, i) => <p key={i} className="mt-2">Fonte {field.atoms[i]} · {source}</p>)}
    </details>
  </section>;
}

export default function MarcoFieldReview({ doc, pending, decisions, change, onEdit, onDecision, regenerate, preview, selected, select, filter, setFilter }: {
  doc: MarcoDocument; pending: Proposals; decisions: Decisions;
  change: (next: MarcoDocument) => void; onEdit: (h: MarcoField, text: string) => void;
  onDecision: (h: MarcoField, accepted: boolean) => void; regenerate?: (h: MarcoHeading) => void;
  preview: boolean; selected: MarcoField; select: (h: MarcoField) => void;
  filter: Filter; setFilter: (filter: Filter) => void;
}) {
  const [manual, setManual] = useState<MarcoField>();
  const missing = (h: MarcoField) => pending[h] ? pending[h]?.assessment.status === 'MISSING' : !valueOf(doc,h).trim();
  const review = (h: MarcoField) => pending[h] ? pending[h]?.assessment.status === 'REVIEW_REQUIRED' : !!doc.warnings[h];
  const groups = {
    'Tutti': allMarcoFields,
    'Da verificare': allMarcoFields.filter(review),
    'Mancanti': allMarcoFields.filter(missing),
    'Accettati': allMarcoFields.filter(h => decisions[h] === 'accepted'),
    'Rifiutati': allMarcoFields.filter(h => decisions[h] === 'rejected'),
  };
  const visible = groups[filter];
  const h = visible.includes(selected) ? selected : visible[0];
  const index = visible.indexOf(h);
  useEffect(() => setManual(undefined), [h, preview]);
  const field = pending[h];
  const label = h && fieldLabel(h);
  const caption = (key: MarcoField) => {
    const state = pending[key]?.assessment.status;
    if (state) return support[state];
    const decision = decisions[key] === 'accepted' ? 'Accettato' : decisions[key] === 'rejected' ? 'Rifiutato' : '';
    return [decision, review(key) ? 'Da verificare' : missing(key) ? 'Mancante' : 'In bozza'].filter(Boolean).join(' · ');
  };
  const counts = Object.values(pending).map(item => item.assessment.status);
  const max = h && isSeoField(h) ? seoFields[h].max : 8000;
  return <div className="space-y-4">
    <div className="space-y-1 text-sm">
      <p><strong>Proposte aperte · {counts.length}</strong> · {counts.filter(s => s === 'SUPPORTED').length} con riscontro · {counts.filter(s => s === 'REVIEW_REQUIRED').length} da verificare · {counts.filter(s => s === 'MISSING').length} senza dati</p>
      <p>Decisioni di questa sessione · {groups.Accettati.length} accettati · {groups.Rifiutati.length} rifiutati</p>
      <p className="text-muted-foreground">Il salvataggio conserva i testi della bozza. Proposte aperte e decisioni restano solo nella sessione.</p>
    </div>
    <nav aria-label="Filtra campi" className="flex flex-wrap gap-1">
      {filters.map(key => <Button key={key} size="sm" variant={filter === key ? 'default' : 'outline'}
        aria-pressed={filter === key} onClick={() => {setFilter(key); select(groups[key][0] ?? selected);}}>
        {key} ({groups[key].length})
      </Button>)}
    </nav>
    {!h ? <p role="status">Nessun campo per questo filtro.</p> :
    <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-label="Campi della scheda" className="hidden max-h-[68vh] overflow-y-auto rounded-lg border bg-card lg:block">
        {visible.map(key => <button key={key} type="button" aria-current={key === h ? 'true' : undefined}
          className={cn('block w-full border-l-4 px-3 py-2 text-left text-sm hover:bg-muted', key === h ? 'border-primary bg-secondary font-semibold' : 'border-transparent')}
          onClick={() => select(key)}>
          {fieldLabel(key)}<span className="block text-xs font-normal text-muted-foreground">{caption(key)}</span>
        </button>)}
      </nav>
      <div className="min-w-0 lg:space-y-0 space-y-3">
        <div className="space-y-2 lg:hidden">
          <select aria-label="Campo della scheda" className="h-11 w-full rounded-md border bg-background px-2"
            value={h} onChange={event => select(event.target.value as MarcoField)}>
            {visible.map(key => <option key={key} value={key}>{fieldLabel(key)} · {caption(key)}</option>)}
          </select>
          <div className="flex items-center justify-between gap-1">
            <Button size="sm" variant="outline" disabled={!index} onClick={() => select(visible[index-1])}>Precedente</Button>
            <span className="text-sm">{index+1} / {visible.length}</span>
            <Button size="sm" variant="outline" disabled={index === visible.length-1} onClick={() => select(visible[index+1])}>Successivo</Button>
          </div>
        </div>
        <section key={h} aria-label={'Campo corrente · ' + label} className="min-w-0 space-y-4 rounded-lg border bg-card p-4 md:p-5">
          <h3 className="text-lg font-semibold">{label}</h3>
          {h === 'seo_slug' && <p className="text-sm">Solo un suggerimento. L’indirizzo del prodotto resta invariato.</p>}
          {field && <Proposal h={h} field={field} edit={value => onEdit(h, value)} decide={ok => onDecision(h, ok)}
            regenerate={regenerate && !isSeoField(h) ? () => regenerate(h) : undefined} />}
          <div className="space-y-2 border-t pt-3">
            <p className="text-sm font-medium">Testo attuale della bozza</p>
            {preview && manual !== h ? <p className="whitespace-pre-line">{valueOf(doc,h) || 'Da completare'}</p> :
              <Textarea aria-label={label} id="marco-current" maxLength={max} rows={h === marcoHeadings[1] ? 8 : 3}
                value={valueOf(doc,h)} onChange={event => {
                  if (filter === 'Mancanti' && !field) { select(h); setFilter('Tutti'); }
                  change(isSeoField(h)
                  ? {...doc, seo: {...doc.seo, [seoFields[h].key]:event.target.value}}
                  : {...doc, texts: {...doc.texts, [h]: event.target.value}}); }} />}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => {
                setManual(h);
                requestAnimationFrame(() => document.getElementById('marco-current')?.focus());
              }}>Modifica manualmente</Button>
              {!field && regenerate && !isSeoField(h) && <Button variant="link" onClick={() => regenerate(h)}>Rigenera campo</Button>}
            </div>
            {doc.warnings[h] && <p className="text-sm text-amber-900">Avviso sulla proposta accettata · {doc.warnings[h]}</p>}
            {doc.generated[h] && <details className="text-sm"><summary>Originale AI e fonti della bozza</summary>
              <p className="whitespace-pre-line">{doc.generated[h]}</p>
              {doc.evidence?.[h]?.map((source,i) => <p key={i}>Fonte {doc.citations?.[h]?.[i]} · {source}</p>)}
            </details>}
          </div>
        </section>
      </div>
    </div>}
  </div>;
}

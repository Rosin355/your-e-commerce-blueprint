import { notifyOperation } from '../lib/operationFeedback';
import { toast } from '@/components/ssntl/toast';
import WorkflowGuide from './WorkflowGuide';
import { marcoCatalogFields } from '../lib/marcoCatalog';
import SourceWarningReview from './SourceWarningReview';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { callAdminAiApi } from '../lib/adminApi';
import { MARCO_EDITOR_ENABLED } from '../lib/flags';
import {
  emptyMarcoDocument,
  type MarcoDocument,
  type MarcoHeading,
  marcoHeadings,
  type MarcoState,
  allMarcoFields, type MarcoField, seoFields, seoKeys, isSeoField, validSlug, speciesName,
  marcoVersion,
  stateLabels,
  type MarcoAssessment,
} from '../../../supabase/functions/_shared/marco-sheet';

export const marcoEnabled = MARCO_EDITOR_ENABLED;
export type DraftRow = { revision: number; state: MarcoState; document: MarcoDocument };
type OpenResult = {
  row: DraftRow | null;
  original: string;
  botanicalName?: string;
  history: { revision: number; state: MarcoState }[];
  previous?: MarcoDocument;
};
type Generated = Pick<
  MarcoDocument,
  'generated' | 'warnings' | 'sourceWarnings' | 'promptVersion' | 'citations' | 'evidence'
> & { texts: Partial<Record<MarcoField, string>>; assessments: Partial<Record<MarcoField, MarcoAssessment>> };
type FieldProposal = { original: string; edited: string; assessment: MarcoAssessment; atoms: number[]; sources: string[]; warnings: string; sourceWarnings: string[] };
function ReviewField({ heading, field, onEdit, onAccept, onReject, onRegenerate }: {
  heading: MarcoField;
  field: FieldProposal;
  onEdit: (value: string) => void;
  onAccept: () => void;
  onReject: () => void;
  onRegenerate?: () => void;
}) {
  const label = isSeoField(heading) ? seoFields[heading].label : heading;
  const max = isSeoField(heading) ? seoFields[heading].max : 8000;
  const warningCount = field.assessment.issues.length + new Set(field.sourceWarnings).size +
    (field.warnings && !field.assessment.issues.length ? 1 : 0);
  return <section id={'proposta-'+allMarcoFields.indexOf(heading)} aria-label={'Proposta ' + label} className='space-y-2 rounded-md border p-3'>
    <p>Proposta originale · <span className="rounded border px-2 py-0.5 text-xs">{field.assessment.status}</span></p>
    <Textarea aria-label={'Modifica proposta ' + label} maxLength={max} value={field.edited}
      onChange={e => onEdit(e.target.value)} />
    <details>
      <summary>Verifica fonti e avvisi ({warningCount})</summary>
      <p className="whitespace-pre-line">{field.original}</p>
      {field.assessment.issues.map((issue,i) => <p key={i}><mark>{issue.claim}</mark> — {issue.reason}</p>)}
      {field.warnings && <p>{field.warnings}</p>}
      {field.sourceWarnings.map((w,i) => <p key={i}>{w}</p>)}
      {field.sources.map((source,i) => <p key={i}>Fonte {field.atoms[i]} · {source}</p>)}
    </details>
    {field.edited.length > max && <p>Riduci il testo a {max} caratteri prima di accettare.</p>}
    {heading === 'seo_slug' && field.edited && !validSlug(field.edited) && <p>Usa minuscole, numeri e trattini singoli.</p>}
    <Button disabled={!field.edited.trim() || field.edited.length > max || (heading === 'seo_slug' && !validSlug(field.edited))} onClick={onAccept}>Accetta campo</Button>
    <Button variant='outline' onClick={onReject}>Rifiuta proposta</Button>
    {onRegenerate && <Button variant='link' onClick={onRegenerate}>Rigenera campo</Button>}
  </section>;
}
function plainOriginal(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html.replace(/<\/(?:p|div|li|h[1-6])>/gi, '$&\n').replace(/<br\s*\/?>/gi, '\n');
  return template.content.textContent?.trim() ?? '';
}
const describeError = (e: unknown) =>
  e instanceof Error ? e.message : 'Operazione interrotta. I testi restano disponibili.';
export default function MarcoBotanicalEditor({ id, productId, title, canAi, owner, management, catalogSources = [] }: {
  id: string;
  productId: string | null;
  title: string;
  canAi: boolean;
  owner: boolean;
  management: string;
  catalogSources?: {label:string; text:string}[];
}) {
  const [doc, setDoc] = useState<MarcoDocument>(() => emptyMarcoDocument(title));
  const [version, setVersion] = useState(0), [state, setState] = useState<MarcoState>('incomplete');
  const [original, setOriginal] = useState(''), [history, setHistory] = useState<OpenResult['history']>([]);
  const [loaded, setLoaded] = useState(false), [reload, setReload] = useState(0);
  const [trial, setTrial] = useState<Generated>();
  const savedDocument=useRef(doc);
  const [pending, setPending] = useState<Partial<Record<MarcoField, FieldProposal>>>({});
  const scope = useRef(0);
  const [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(''),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const [preview, setPreview] = useState(false), [showSheet, setShowSheet] = useState(false);
  const [inputsOpen, setInputsOpen] = useState(true);
  const [editing, setEditing] = useState<MarcoHeading>();
  const running = useRef(false);
  useEffect(() => {
    let active = true;
    setLoaded(false);
    setTrial(undefined);
    setPending({});
    setError('');
    callAdminAiApi<OpenResult>({ action: 'marco_open', id, productId }).then((res) => {
      if (!active) return;
      const notes = plainOriginal(res.original);
      setOriginal(notes);
      setHistory(res.history);
      savedDocument.current=res.row?.document ?? emptyMarcoDocument(res.botanicalName || title, notes);
      setDoc(savedDocument.current);
      setVersion(res.row?.revision ?? 0);
      setState(res.row?.state ?? 'incomplete');
      setInputsOpen(!res.row);
      setShowSheet(!!res.row);
      setDirty(false);
      setLoaded(true);
    }).catch((e) => {
      if (active) setError(describeError(e));
    });
    return () => {
      active = false;
      scope.current++;
    };
  }, [id, productId, title, reload]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function change(next: MarcoDocument, restoring = false) {
    if (next.botanicalName !== doc.botanicalName || next.name !== doc.name || next.notes !== doc.notes) setPending({});
    if (!restoring && next.sourceWarningResolutions?.length && (next.texts !== doc.texts ||
      next.seo !== doc.seo || next.notes !== doc.notes || next.name !== doc.name ||
      next.botanicalName !== doc.botanicalName || next.generated !== doc.generated)) {
      next = {...next};
      delete next.sourceWarningResolutions;
    }
    setDoc(next);
    setDirty(true);
    setMessage('');
    setError('');
  }
  async function perform(kind: string, fn: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(kind);
    setMessage('');
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(describeError(e));
    } finally {
      running.current = false;
      setBusy('');
    }
  }
  function generate(target?: MarcoHeading) {
    if (target && !window.confirm('Rigenerare questo campo con Gemini? La richiesta consuma quota AI.')) return;
    if (!target && Object.keys(pending).length && !window.confirm('Sostituire le proposte ancora da valutare?')) return;
    const generationScope = scope.current;
    void perform(target ?? 'generation', async () => {
      await notifyOperation({action:'marco_generate',id,productId,target},async () => {
        const current = target && pending[target];
        const response = await callAdminAiApi<{ proposal: Generated } | { trialPreview: Generated }>({
          action: 'marco_generate', id, productId, version, includeSeo: !target, requestKey: crypto.randomUUID(), target,
          document: target && current ? { ...doc, texts: { ...doc.texts, [target]: current.edited } } : doc,
        });
        if (generationScope !== scope.current) throw Object.assign(new Error('Scheda cambiata.'),{code:'CANCELLED'});
        const result = 'trialPreview' in response ? response.trialPreview : response.proposal;
        if (
          !result || result.promptVersion !== marcoVersion || !result.texts || !result.generated || !result.warnings ||
          !(target ? [target] : allMarcoFields).every((h) =>
            typeof result.texts[h] === 'string' && typeof result.generated[h] === 'string'
          )
        ) throw new Error('Risposta incompleta. I testi precedenti sono conservati.');
        if ('trialPreview' in response) {
          setTrial(result);
          return response;
        }
        const next = target ? { ...pending } : {};
        for (const h of target ? [target] : allMarcoFields) {
          const assessment = result.assessments?.[h];
          if (!assessment) throw new Error('Manca la valutazione della proposta.');
          const generated = result.generated[h];
          if (typeof generated !== 'string') throw new Error('Risposta incompleta. I testi precedenti sono conservati.');
          next[h] = { original: generated, edited: generated, assessment,
            atoms: result.citations?.[h] ?? [], sources: result.evidence?.[h] ?? [],
            warnings: result.warnings[h] ?? '', sourceWarnings: result.sourceWarnings };
        }
        setPending(next);
        setShowSheet(true);
        setInputsOpen(false);
        setMessage('Proposte disponibili per la revisione.');
        return response;
      });
    });
  }
  function dismiss(h: MarcoField, accepted = false) {
    toast.info(accepted ? "Proposta accettata nella compilazione" : "Proposta rifiutata", {id:"marco-proposta:"+h});
    setPending(previous => { const next = { ...previous }; delete next[h]; return next; });
  }
  function accept(h: MarcoField, field: FieldProposal) {
    if (!field.edited.trim()) return;
    const value = isSeoField(h)
      ? { seo: { ...doc.seo, [seoFields[h].key]: field.edited } }
      : { texts: { ...doc.texts, [h]: field.edited } };
    change({ ...doc, ...value,
      generated: { ...doc.generated, [h]: field.original }, warnings: { ...doc.warnings, [h]: field.warnings },
      citations: { ...doc.citations, [h]: field.atoms }, evidence: { ...doc.evidence, [h]: field.sources },
      sourceWarnings: field.sourceWarnings, promptVersion: marcoVersion });
    dismiss(h,true);
    setMessage('Campo accettato nella bozza in lavorazione.');
  }
  function save(intent: 'edit' | 'review' | 'ready') {
    if (doc.seo.slug && !validSlug(doc.seo.slug)) {
      setError('Correggi lo slug SEO usando minuscole ASCII, cifre e trattini singoli.');
      return;
    }
    if (
      intent !== 'edit' && !window.confirm(
        intent === 'review'
          ? 'Confermi di aver letto la scheda e verificato le informazioni botaniche?'
          : 'Confermi che questa revisione è pronta per una futura sincronizzazione?',
      )
    ) return;
    void perform('save', async () => {
      const res = await callAdminAiApi<{ revision: number; state: MarcoState }>({
        action: 'marco_save',
        id,
        productId,
        version,
        document: doc,
        intent,
        confirm: intent !== 'edit',
      });
      savedDocument.current=doc;
      setState(res.state);
      setVersion(res.revision);
      setDirty(false);
      setHistory((prev) => [
        { revision: res.revision, state: res.state },
        ...prev.filter((x) => x.revision !== res.revision),
      ]);
      setMessage('Bozza salvata nell’Admin. Il prodotto non è pubblicato.');
    });
  }
  function restore(revision: number) {
    if (!window.confirm('Caricare questa versione per la modifica? Potrai salvarla come nuova revisione.')) {
      return;
    }
    void perform('restore', async () => {
      const res = await callAdminAiApi<OpenResult>({ action: 'marco_open', id, productId, revision });
      if (!res.previous || res.row?.revision !== version) {
        throw new Error('La bozza è cambiata. Riaprila prima di recuperare una versione.');
      }
      setPending({});
      change(res.previous, true);
      setPreview(false);
      setShowSheet(true);
    });
  }
  const incomplete = allMarcoFields.filter(h => !(isSeoField(h) ? doc.seo[seoFields[h].key] : doc.texts[h])?.trim());
  const changedFields=allMarcoFields.filter(h=>isSeoField(h)
    ? doc.seo[seoFields[h].key]!==savedDocument.current.seo[seoFields[h].key]
    : doc.texts[h]!==savedDocument.current.texts[h]);
  const firstProposal = allMarcoFields.find(h=>pending[h]);
  const hasTexts = Object.values(doc.texts).some(text=>text?.trim());
  const canTransfer = state === 'ready' && marcoCatalogFields(doc).length > 0;
  const catalogUrl = productId ? '/admin/products/'+productId+'?catalogo=1'+(canTransfer?'&revisione='+version:'')
    : management+'&revisione='+version;
  function leave(e: React.MouseEvent) {
    if (busy || ((dirty || Object.keys(pending).length > 0) && !window.confirm('Uscire senza salvare le modifiche?'))) e.preventDefault();
  }
  return (
    <div className='mx-auto max-w-3xl space-y-6'>
      <nav aria-label='Catalogo' className='flex flex-wrap gap-5 text-sm underline'>
        <Link to='/admin/products' onClick={leave}>Cerca un prodotto</Link>
        <Link to='/admin/bozze-editoriali' onClick={leave}>Bozze salvate</Link>
        <Link to={management} onClick={leave}>{owner ? 'Editor avanzato' : 'Gestione catalogo'}</Link>
      </nav>
      <header>
        <h1 className='text-2xl font-semibold'>
          {showSheet && doc.name ? doc.name : productId ? title : 'Nuova scheda botanica'}
        </h1>
        <p className='mt-1 text-sm text-muted-foreground'>
          {dirty ? 'Modifiche da salvare' : stateLabels[state]} · Bozza interna
        </p>
        {dirty && <p role="status">Bozza non salvata · {changedFields.length ? changedFields.join(', ') : 'Nome, appunti o revisione editoriale'}</p>}
      </header>
      {loaded && !trial && <WorkflowGuide action={!busy && (
        firstProposal ? <a className="underline" href={'#proposta-'+allMarcoFields.indexOf(firstProposal)}>Rivedi la proposta</a> :
        dirty && doc.name.trim() ? <a className="underline" href="#marco-save">Vai alle opzioni di salvataggio</a> :
        !dirty && version > 0 && (productId || canTransfer) ? <Link className="font-semibold underline" onClick={leave} to={catalogUrl}>
          {productId ? 'Continua alla scheda prodotto' : 'Continua alla compilazione della nuova bozza'}
        </Link> : version > 0 && hasTexts ? <a className="underline" href="#marco-save">Completa la revisione</a> :
        !showSheet ? <a className="underline" href="#marco-input">Vai alle informazioni botaniche</a> :
        <a className="underline" href="#marco-review">Vai ai testi della scheda</a>)}>
        {!dirty && version > 0 && productId && 'Scheda salvata. Ora puoi continuare alla scheda prodotto. '}
        {firstProposal ? 'Accetta o rifiuta le proposte ancora aperte prima di uscire.' :
         dirty || !version ? 'Completa i testi e salva la bozza botanica.' :
         canTransfer ? 'La revisione è pronta per il trasferimento.' :
         !hasTexts ? 'Aggiungi almeno un testo da revisionare.' :
         state==='reviewed' ? 'Segna la revisione come pronta per trasferire i campi.' :
         state==='ready' ? 'La revisione non contiene campi trasferibili.' : 'Revisiona i contenuti per poterli trasferire.'}
      </WorkflowGuide>}
      {error && (
        <div role='alert' className='rounded-md border p-3'>
          {error}
          {!loaded && (
            <Button
              variant='link'
              onClick={() => setReload((n) => n + 1)}
            >
              Ricarica
            </Button>
          )}
        </div>
      )}
      {!loaded && !error && <p role='status'>Apertura della bozza…</p>}
      {loaded && trial && (
        <section aria-label='Collaudo editoriale C' className='space-y-4'>
          <h2 className='text-xl font-semibold'>Collaudo editoriale C</h2>
          {trial.sourceWarnings?.map((warning) => <p key={warning}>{warning}</p>)}
          {allMarcoFields.map((heading) => (
            <section key={heading}>
              <h3 className='font-semibold'>{isSeoField(heading) ? seoFields[heading].label : heading}</h3>
              <p className='whitespace-pre-line'>{trial.texts[heading] || 'Sezione da completare'}</p>
              {trial.warnings[heading] && <p>{trial.warnings[heading]}</p>}
              {trial.generated[heading] !== trial.texts[heading] && (
                <details><summary>Testo prima della validazione</summary>
                  <p className='whitespace-pre-line'>{trial.generated[heading]}</p>
                </details>
              )}
              {!!trial.evidence?.[heading]?.length && (
                <details><summary>Fonti citate</summary>
                  <ul>{trial.evidence[heading]!.map((fact) => <li key={fact}>{fact}</li>)}</ul>
                </details>
              )}
            </section>
          ))}
          <Button onClick={() => setTrial(undefined)}>Chiudi il collaudo</Button>
        </section>
      )}
      {loaded && !trial && (
        <fieldset disabled={!!busy} className='space-y-7'>
          {showSheet && (
            <Button
              variant='outline'
              aria-expanded={inputsOpen}
              onClick={() => setInputsOpen(!inputsOpen)}
            >
              Nome e appunti originali
            </Button>
          )}
          {inputsOpen && (
            <section aria-labelledby='marco-input' className='space-y-3'>
              <h2 id='marco-input' className='text-xl font-semibold'>Inserisci informazioni</h2>
              <label className='block'>
                Nome botanico<Input
                  value={speciesName(doc)}
                  maxLength={255}
                  onChange={(e) => change(doc.botanicalName !== undefined || speciesName(doc) !== doc.name
                    ? { ...doc, botanicalName: e.target.value } : { ...doc, name: e.target.value })}
                />
              </label>
              <label className='block'>
                Etichetta interna della bozza (facoltativa)<Input maxLength={255}
                  value={doc.botanicalName !== undefined || speciesName(doc) !== doc.name ? doc.name : ''}
                  onChange={e => change({ ...doc, name: e.target.value || speciesName(doc),
                    botanicalName: e.target.value ? speciesName(doc) : undefined })} />
              </label>
              {catalogSources.length > 0 && <details><summary>Testi esistenti del catalogo</summary>
                {catalogSources.map(({label,text}) => <section key={label}>
                  <h3>{label}</h3><p className="whitespace-pre-line">{text}</p>
                  <Button type="button" disabled={[doc.notes,text].filter(Boolean).join('\n').length > 12000}
                    onClick={() => change({...doc,notes:[doc.notes,text].filter(Boolean).join('\n')})}>
                    Ho verificato il testo di {label}, aggiungi agli appunti
                  </Button>
                </section>)}
              </details>}
              <label className='block'>
                Descrizione originale o appunti<Textarea
                  className='min-h-32'
                  value={doc.notes}
                  maxLength={12000}
                  onChange={(e) => change({ ...doc, notes: e.target.value })}
                />
              </label>
              <div className='flex flex-wrap gap-2'>
                <Button disabled={!canAi || !speciesName(doc).trim() || !doc.notes.trim()} onClick={() => generate()}>
                  Genera scheda completa con AI
                </Button>
                {!showSheet && (
                  <Button variant='outline' onClick={() => setShowSheet(true)}>Scrivi a mano</Button>
                )}
              </div>
            </section>
          )}
          {showSheet && (
            <section aria-labelledby='marco-review' className='space-y-4'>
              <h2 id='marco-review' className='text-xl font-semibold'>Controlla e modifica</h2>
              <div className='flex gap-2'>
                <Button
                  variant={preview ? 'default' : 'outline'}
                  aria-pressed={preview}
                  onClick={() => {
                    setPreview(true);
                    setEditing(undefined);
                  }}
                >
                  Anteprima
                </Button>
                <Button
                  variant={!preview ? 'default' : 'outline'}
                  aria-pressed={!preview}
                  onClick={() => setPreview(false)}
                >
                  Modifica testi
                </Button>
                <a href='#marco-save' className='my-auto ml-auto underline'>Vai al salvataggio</a>
              </div>
              <details><summary>Campi da completare ({incomplete.length})</summary>
                <ul>{incomplete.map(h=><li key={h}>{isSeoField(h)?seoFields[h].label:h}</li>)}</ul>
              </details>
              <SourceWarningReview warnings={doc.sourceWarnings} resolutions={doc.sourceWarningResolutions ?? []}
                onResolve={(warning, reason) => {
                  change({...doc, sourceWarningResolutions:[...(doc.sourceWarningResolutions ?? []), {warning, reason}]});
                  setMessage('Avviso risolto nella copia di lavoro. Salva la bozza per registrare la motivazione.');
                }}/>
              <nav aria-label="Sezioni della scheda" className="flex flex-wrap gap-4 underline">
                <a href="#marco-testi">Testi</a><a href="#marco-botanica">Botanica</a><a href="#marco-seo">SEO</a>
              </nav>
              {marcoHeadings.map((h) => (
                <section key={h} id={h===marcoHeadings[0]?'marco-testi':h===marcoHeadings[2]?'marco-botanica':undefined} aria-label={h} className='space-y-2 border-b py-3'>
                  <h3 className='text-lg font-semibold'>{h}</h3>
                  {pending[h] && <ReviewField heading={h} field={pending[h]}
                    onEdit={edited => setPending({ ...pending, [h]: { ...pending[h]!, edited } })}
                    onAccept={() => accept(h, pending[h]!)} onReject={() => dismiss(h)}
                    onRegenerate={canAi ? () => generate(h) : undefined} />}
                  {pending[h] && <p className='text-sm font-medium'>Testo attuale della bozza</p>}
                  {doc.generated[h] && <details><summary>Originale AI e fonti</summary>
                    <p className='whitespace-pre-line'>{doc.generated[h]}</p>
                    <p>{doc.warnings[h]}</p>
                    <details><summary>Dettagli avanzati · Fonti AI</summary>{doc.evidence?.[h]?.map((source, i) => <p key={i}>Fonte {doc.citations?.[h]?.[i]} · {source}</p>)}</details>
                  </details>}
                  {preview && editing !== h
                    ? <p className='whitespace-pre-line break-words leading-relaxed'>{doc.texts[h]}</p>
                    : (
                      <Textarea
                        aria-label={h}
                        rows={h === marcoHeadings[1] ? 6 : 3}
                        value={doc.texts[h] ?? ''}
                        maxLength={8000}
                        onChange={(e) => change({ ...doc, texts: { ...doc.texts, [h]: e.target.value } })}
                      />
                    )}
                  {(!doc.texts[h]?.trim() || doc.warnings[h]) && (
                    <p className='text-sm text-amber-900'>Informazione da verificare</p>
                  )}
                  {preview && (
                    <Button
                      variant='link'
                      className='px-0'
                      aria-label={'Modifica ' + h}
                      onClick={() => setEditing(editing === h ? undefined : h)}
                    >
                      {editing === h ? 'Chiudi modifica' : 'Modifica'}
                    </Button>
                  )}
                  {!pending[h] && (!preview || editing === h) && canAi && (
                    <Button
                      variant='link'
                      className='px-0'
                      disabled={!doc.notes.trim() || !doc.name.trim()}
                      onClick={() => generate(h)}
                    >
                      Riscrivi con AI
                    </Button>
                  )}
                </section>
              ))}
              <details id="marco-seo" open={seoKeys.some(h => pending[h]) || undefined}>
                <summary className='cursor-pointer font-medium'>Anteprima nei motori di ricerca</summary>
                <div className='mt-3 space-y-3'>
                  {seoKeys.map(h => {
                    const { key, label, max } = seoFields[h];
                    const field = pending[h];
                    return <section key={h}>
                      <label className='block'>{label}
                        <Input value={doc.seo[key] ?? ''} maxLength={max}
                          onChange={e => change({ ...doc, seo: { ...doc.seo, [key]: e.target.value } })} />
                      </label>
                      {field && <ReviewField heading={h} field={field}
                        onEdit={edited => setPending({ ...pending, [h]: { ...field, edited } })}
                        onAccept={() => accept(h, field)} onReject={() => dismiss(h)} />}
                      {doc.generated[h] && <details><summary>Originale AI e fonti · {label}</summary>
                        <p>{doc.generated[h]}</p><p>{doc.warnings[h]}</p>
                        <details><summary>Dettagli avanzati · Fonti AI</summary>{doc.evidence?.[h]?.map((source, i) => <p key={i}>Fonte {doc.citations?.[h]?.[i]} · {source}</p>)}</details>
                      </details>}
                    </section>;
                  })}
                </div>
              </details>
            </section>
          )}
          <section id='marco-save' tabIndex={-1} className='space-y-3'>
            <h2 className='text-xl font-semibold'>Salva</h2>
            <div className='flex flex-wrap gap-2'>
              <Button disabled={!doc.name.trim() || (!dirty && version > 0)} onClick={() => save('edit')}>
                Salva bozza
              </Button>
              <Button
                variant='outline'
                disabled={!Object.values(doc.texts).some((t) => t?.trim())}
                onClick={() => save('review')}
              >
                Segna come revisionata
              </Button>
              {!dirty && state === 'reviewed' && (
                <Button variant='outline' onClick={() => save('ready')}>Pronta per sincronizzazione</Button>
              )}
            </div>
            <p className='text-sm text-muted-foreground'>
              La bozza resta privata nell’Admin. Puoi riaprirla da Bozze salvate.
            </p>
          </section>
          {(original || history.length > 0) && (
            <details>
              <summary className='cursor-pointer'>Descrizione precedente e versioni salvate</summary>
              {original && <p className='my-3 whitespace-pre-line'>{original}</p>}
              {history.filter((v) => v.revision < version).map((v) => (
                <Button
                  key={v.revision}
                  variant='link'
                  onClick={() => restore(v.revision)}
                >
                  Recupera versione {v.revision}
                </Button>
              ))}
            </details>
          )}
        </fieldset>
      )}
      {owner && loaded && doc.promptVersion && (
        <details>
          <summary>Dettagli avanzati · Diagnostica editoriale</summary>
          <p>Prompt {doc.promptVersion}</p>
          <dl>
            {marcoHeadings.map((h) => (
              <div key={h}>
                <dt>{h}</dt>
                <dd>{doc.warnings[h]}</dd>
                <dd>Fonti {doc.citations?.[h]?.join(', ') || 'assenti'}</dd>
                <dd className='whitespace-pre-line'>{doc.generated[h] || 'Nessun testo generato'}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      <p role='status' aria-live='polite'>
        {busy ? (busy === 'save' ? 'Salvataggio…' : 'Operazione in corso…') : message}
      </p>
    </div>
  );
}

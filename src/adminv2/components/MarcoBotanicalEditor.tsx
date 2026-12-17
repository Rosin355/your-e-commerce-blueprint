import { usePlantColors } from './usePlantColors';
import { sameValue } from '../lib/marcoSync';
import MarcoProductWorkspace, { type WorkspaceCatalog } from './MarcoProductWorkspace';
import { acceptFields, commercialName } from '../lib/marcoWorkspace';
import MarcoFieldReview, { fieldLabel, keywordError, type Decisions, type Filter, type FieldProposal, type Proposals } from './MarcoFieldReview';
import { notifyOperation } from '../lib/operationFeedback';
import { toast } from '@/components/ssntl/toast';
import WorkflowGuide from './WorkflowGuide';
import { marcoCatalogFields } from '../lib/marcoCatalog';
import SourceWarningReview from './SourceWarningReview';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  allMarcoFields, type MarcoField, seoFields, isSeoField, validSlug, speciesName,
  marcoVersion,
  stateLabels,
  type MarcoAssessment,
} from '../../../supabase/functions/_shared/marco-sheet';

export const marcoEnabled = MARCO_EDITOR_ENABLED;
export type DraftRow = { revision: number; state: MarcoState; document: MarcoDocument };
type OpenResult = {
  editorRuntime?: {prompt:string;geminiFlash:boolean};
  row: DraftRow | null;
  original: string;
  botanicalName?: string;
  history: { revision: number; state: MarcoState }[];
  previous?: MarcoDocument;
};
type Generated = Pick<
  MarcoDocument,
  'generated' | 'warnings' | 'sourceWarnings' | 'promptVersion' | 'citations' | 'evidence'
> & { promptRevision?: string; texts: Partial<Record<MarcoField, string>>; assessments: Partial<Record<MarcoField, MarcoAssessment>> };
function plainOriginal(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html.replace(/<\/(?:p|div|li|h[1-6])>/gi, '$&\n').replace(/<br\s*\/?>/gi, '\n');
  return template.content.textContent?.trim() ?? '';
}
const describeError = (e: unknown) =>
  e instanceof Error ? e.message : 'Operazione interrotta. I testi restano disponibili.';
export default function MarcoBotanicalEditor({ id, productId, title, canAi, owner, management, sku, photo, format, workspace, calendar, catalogSources = [] }: {
  id: string;
  productId: string | null;
  title: string;
  canAi: boolean;
  owner: boolean;
  management: string;
  calendar?: React.ReactNode;
  workspace?: WorkspaceCatalog;
  sku?: string;
  photo?: string;
  format?: string;
  catalogSources?: {label:string; text:string}[];
}) {
  const navigate = useNavigate();
  const colors=usePlantColors(workspace);
  const [doc, setDoc] = useState<MarcoDocument>(() => emptyMarcoDocument(title));
  const [version, setVersion] = useState(0), [state, setState] = useState<MarcoState>('incomplete');
  const [original, setOriginal] = useState(''), [history, setHistory] = useState<OpenResult['history']>([]);
  const [loaded, setLoaded] = useState(false), [reload, setReload] = useState(0);
  const [runtime,setRuntime]=useState<OpenResult['editorRuntime']>();
  const [trial, setTrial] = useState<Generated>();
  const savedDocument=useRef(doc);
  const [structuredName,setStructuredName] = useState('');
  const [aiError,setAiError] = useState(false);
  const [pending, setPending] = useState<Proposals>({});
  const [decisions, setDecisions] = useState<Decisions>({});
  const [warnings, setWarnings] = useState<string[]>([]);
  const [promptRevision, setPromptRevision] = useState<string>();
  const [selected, select] = useState<MarcoField>(marcoHeadings[0]);
  const [filter, setFilter] = useState<Filter>('Tutti');
  const hasPending = Object.keys(pending).length > 0;
  function resetSession() {
    setPending({});
    setWarnings([]);
    setDecisions({});
    setPromptRevision(undefined);
    setFilter('Tutti');
    select(marcoHeadings[0]);
  }
  const scope = useRef(0);
  const dirty = doc !== savedDocument.current && !sameValue(doc, savedDocument.current);
  const temporary = Object.values(pending).some(field => field?.edited.trim() || field?.original.trim());
  const [busy, setBusy] = useState(''),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const [preview, setPreview] = useState(false), [showSheet, setShowSheet] = useState(false);
  const [inputsOpen, setInputsOpen] = useState(true);
  const running = useRef(false);
  useEffect(() => {
    let active = true;
    setLoaded(false);
    setTrial(undefined);
    resetSession();
    setError('');
    callAdminAiApi<OpenResult>({ action: 'marco_open', id, productId }).then((res) => {
      if (!active) return;
      const notes = plainOriginal(res.original);
      setRuntime(res.editorRuntime);
      setOriginal(notes);
      setHistory(res.history);
      const botanical = res.botanicalName || workspace?.sources.find(s=>s.key==='nome_botanico')?.text || '';
      const initialName = workspace && commercialName(botanical) ? '' : botanical;
      setStructuredName(initialName);
      savedDocument.current=res.row?.document ?? emptyMarcoDocument(initialName || (workspace ? '' : title), workspace ? '' : notes);
      setDoc(savedDocument.current);
      setVersion(res.row?.revision ?? 0);
      setState(res.row?.state ?? 'incomplete');
      setInputsOpen(!res.row);
      setShowSheet(!!res.row);
      setLoaded(true);
    }).catch((e) => {
      if (active) setError(describeError(e));
    });
    return () => {
      active = false;
      scope.current++;
    };
  }, [id, productId, reload]);
  const operating = !!busy || !!workspace?.saving;
  const exitWarning = [
    dirty && 'Uscire senza salvare le modifiche editoriali?',
    (workspace?.editing || colors.dirty) && 'Le modifiche al catalogo non salvate andranno perse uscendo.',
    temporary && (!dirty && version > 0
      ? 'I testi accettati sono stati salvati. Rimangono proposte AI da revisionare che andranno perse uscendo.'
      : 'Le proposte AI ancora da revisionare andranno perse uscendo.'),
  ].filter(Boolean).join(' ');
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (exitWarning || operating) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [exitWarning, operating]);
  // BrowserRouter links in the Admin sidebar also leave the sheet without unloading the page.
  const unified = !!workspace && !trial;
  useEffect(() => {
    if (!unified || (!operating && !exitWarning)) return;
    function guard(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.target || link.origin !== location.origin ||
          (link.pathname === location.pathname && link.search === location.search)) return;
      if (operating || !window.confirm(exitWarning)) event.preventDefault();
    }
    document.addEventListener('click', guard, true);
    return () => document.removeEventListener('click', guard, true);
  }, [unified, operating, exitWarning]);
  function change(next: MarcoDocument, restoring = false) {
    if (next.botanicalName !== doc.botanicalName || next.name !== doc.name || next.notes !== doc.notes) {
      if (!restoring && hasPending && !window.confirm('Cambiare le fonti scarta le proposte aperte. Continuare?')) return false;
      resetSession();
    }
    if (!restoring && next.sourceWarningResolutions?.length && (next.texts !== doc.texts ||
      next.seo !== doc.seo || next.notes !== doc.notes || next.name !== doc.name ||
      next.botanicalName !== doc.botanicalName || next.generated !== doc.generated)) {
      next = {...next};
      delete next.sourceWarningResolutions;
    }
    setDoc(next);
    setMessage('');
    setError('');
    return true;
  }
  async function perform(kind: string, fn: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(kind);
    setAiError(kind==='generation' || marcoHeadings.some(key=>key===kind));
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
    if (running.current || !canAi) return;
    if (target && !window.confirm(workspace
      ? 'Migliorare '+target+'? Verrà sostituita solo la proposta di questo campo con una richiesta AI a consumo.'
      : 'Rigenerare questo campo con Gemini? La richiesta consuma quota AI.')) return;
    if (workspace && !target && !Object.keys(pending).length && !window.confirm('Generare le proposte per tutta la scheda? Una richiesta AI a consumo, senza salvare né inviare a Shopify.')) return;
    if (!target && Object.keys(pending).length && !window.confirm('Sostituire le proposte ancora da valutare? La richiesta consuma quota AI.')) return;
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
            warnings: result.warnings[h] ?? '' };
        }
        setWarnings([...new Set([...(target ? warnings : []), ...result.sourceWarnings])]);
        setPromptRevision(result.promptRevision);
        setDecisions(previous => {
          if (!target) return {};
          const keep = { ...previous };
          delete keep[target];
          return keep;
        });
        setFilter('Tutti');
        select(target ?? marcoHeadings[0]);
        setPreview(false);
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
    setDecisions(previous => ({...previous, [h]: accepted ? 'accepted' : 'rejected'}));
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
      sourceWarnings: [...new Set([...doc.sourceWarnings, ...warnings])], promptVersion: marcoVersion });
    dismiss(h,true);
    setMessage('Campo accettato nella bozza in lavorazione.');
  }
  function acceptMany(keys:MarcoField[]) {
    const pairs = keys.flatMap(k=>pending[k]?.edited.trim() ? [[k,pending[k]!] as [MarcoField,FieldProposal]] : []);
    if (!pairs.length) return;
    change(acceptFields(doc,pairs,warnings,marcoVersion));
    setPending(previous=>{ const next={...previous}; for(const [k] of pairs) delete next[k]; return next; });
    setDecisions(previous=>{ const next={...previous}; for(const [k] of pairs) next[k]='accepted'; return next; });
    setMessage('Proposte accettate nella copia di lavoro · '+pairs.length+'. Salva la bozza per conservarle.');
  }
  function recordRevision(res: Pick<DraftRow,'revision'|'state'>) {
    setState(res.state);
    setVersion(res.revision);
    setHistory(prev => [res, ...prev.filter(x => x.revision !== res.revision)]);
    setMessage('');
  }
  function save(intent: 'edit' | 'review' | 'ready', proceed = false) {
    const saveColors = workspace && !trial && intent==='edit' && colors.dirty;
    if (saveColors && !dirty) {
      if (!colors.confirmSave()) return;
      void perform('save', async()=>{
        await colors.save();
        setMessage('Colori salvati nell’Admin. Nessun invio a Shopify.');
      });
      return;
    }
    if (!speciesName(doc).trim() || !doc.name.trim()) {
      setError('Inserisci il nome botanico prima del salvataggio.'); return;
    }
    if (keywordError(doc.seo.keyword)) {
      setError('Correggi le parole chiave SEO. Sono ammesse fino a cinque espressioni distinte.');
      setFilter('Tutti');
      select('seo_keywords');
      return;
    }
    if (doc.seo.slug && !validSlug(doc.seo.slug)) {
      setError('Correggi lo slug SEO usando minuscole ASCII, cifre e trattini singoli.');
      return;
    }
    if (
      intent !== 'edit' && !window.confirm(
        intent === 'review'
          ? 'Confermi di aver letto la scheda e verificato le informazioni botaniche?'
          : proceed ? 'Confermi che la scheda è pronta per compilare i dati prodotto? Shopify resta invariato.'
          : 'Confermi che questa revisione è pronta per una futura sincronizzazione?',
      )
    ) return;
    if (saveColors && !colors.confirmSave()) return;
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
      if (!Number.isSafeInteger(res.revision) || res.revision <= version || !stateLabels[res.state]) {
        throw new Error('Salvataggio non confermato. Controlla la revisione.');
      }
      savedDocument.current = doc;
      recordRevision({revision: res.revision, state: res.state});
      if (proceed && !productId) {
        if (res.state !== 'ready') throw Error('Revisione non pronta. Riapri la scheda prima di continuare.');
        navigate(management + '&revisione=' + res.revision);
        return;
      }
      if (saveColors) {
        try { await colors.save(); }
        catch (e) { throw Error('Bozza botanica salvata. Colori da controllare. '+describeError(e)); }
      }
      setMessage('Bozza salvata nell’Admin. Le modifiche non sono ancora state inviate a Shopify.');
    });
  }
  function restore(revision: number) {
    const warning = dirty || temporary ? 'La copia in lavorazione e le proposte aperte saranno sostituite. ' : '';
    if (!window.confirm(warning + 'Caricare questa versione per la modifica? Potrai salvarla come nuova revisione.')) {
      return;
    }
    void perform('restore', async () => {
      const res = await callAdminAiApi<OpenResult>({ action: 'marco_open', id, productId, revision });
      if (!res.previous || res.row?.revision !== version) {
        throw new Error('La bozza è cambiata. Riaprila prima di recuperare una versione.');
      }
      resetSession();
      change(res.previous, true);
      setPreview(false);
      setShowSheet(true);
    });
  }
  const globalWarnings = [...new Set([...doc.sourceWarnings, ...(hasPending ? warnings : [])])];
  const changedFields=allMarcoFields.filter(h=>isSeoField(h)
    ? doc.seo[seoFields[h].key]!==savedDocument.current.seo[seoFields[h].key]
    : doc.texts[h]!==savedDocument.current.texts[h]);
  const firstProposal = allMarcoFields.find(h => {
    const proposal = pending[h];
    return productId ? proposal : proposal?.edited.trim() || proposal?.original.trim();
  });
  const hasTexts = Object.values(doc.texts).some(text=>text?.trim());
  const canTransfer = state === 'ready' && marcoCatalogFields(doc).length > 0;
  const sourceBlocked = globalWarnings.some(w => !doc.sourceWarningResolutions?.some(r => r.warning === w));
  const nextProduct = !productId && !dirty && !firstProposal && !sourceBlocked && version > 0 &&
    (state === 'reviewed' || state === 'ready');
  const catalogUrl = productId ? '/admin/products/'+productId+'?catalogo=1'+(canTransfer?'&revisione='+version:'')
    : management+'&revisione='+version;
  function leave(e: React.MouseEvent) {
    if (operating || (exitWarning && !window.confirm(exitWarning))) e.preventDefault();
  }
  if (workspace && !trial) {
    if (!loaded) return error ? <div role="alert">{error} <Button onClick={()=>setReload(n=>n+1)}>Ricarica</Button>
      <Link to="?catalogo=1" className="underline">Apri il catalogo</Link></div> : <p role="status">Apertura della bozza…</p>;
    const existing = original && !workspace.sources.some(s=>s.key==='description' || s.text===original)
      ? [{key:'original',label:'Descrizione iniziale',origin:'Archivio',text:original}] : [];
    return <MarcoProductWorkspace colors={colors} catalog={{...workspace,editing:workspace.editing || colors.dirty,sources:[...workspace.sources,...existing]}} doc={doc} saved={savedDocument.current} version={version}
      state={state} history={history} busy={busy || (workspace.saving ? 'catalog' : '')}
      onRevision={recordRevision} onSending={active=>{
        running.current=active;
        setBusy(active?'sync':'');
        setMessage('');
        setError('');
      }}
      dirty={dirty} error={error} message={message} warnings={globalWarnings} structuredName={structuredName} aiError={aiError}
      pending={pending} decisions={decisions} change={change} generate={generate} save={save} restore={restore}
      canAi={canAi && runtime?.prompt!=='UAT'} prompt={promptRevision ?? runtime?.prompt}
      discardBlanks={keys=>setPending(prev=>{
        const next={...prev};
        for(const k of keys) if (!next[k]?.edited.trim() || (next[k]?.assessment.status==='MISSING' && next[k]?.edited===next[k]?.original)) delete next[k];
        return next;
      })}
      accept={acceptMany} dismiss={dismiss}
      edit={(h,text)=>setPending({...pending,[h]:{...pending[h]!,edited:text}})}/>;
  }
  return (
    <div className='mx-auto max-w-5xl min-w-0 space-y-4 [overflow-wrap:anywhere]'>
      <nav aria-label='Catalogo' className='flex flex-wrap gap-x-5 gap-y-2 text-sm underline'>
        {productId && <Link to={'/admin/products/'+productId+'?catalogo=1'} onClick={leave}>Torna al prodotto</Link>}
        <Link to='/admin/products' onClick={leave}>Cerca un prodotto</Link>
        <Link to='/admin/bozze-editoriali' onClick={leave}>Bozze salvate</Link>
        {productId && <Link to={management} onClick={leave}>{owner ? 'Editor avanzato' : 'Gestione catalogo'}</Link>}
      </nav>
      <header className="flex items-center gap-3">
        {photo && <img className="h-16 w-16 shrink-0 rounded-lg object-cover" alt="" src={photo} />}
        <div className="min-w-0">
        <h1 className='text-2xl font-semibold'>
          {showSheet && doc.name ? doc.name : productId ? title : 'Nuova scheda botanica'}
        </h1>
        {sku && <p className="text-sm">SKU {sku} · Formato {format || 'non disponibile'}</p>}
        <p className='mt-1 text-sm text-muted-foreground'>
          {stateLabels[state]} · Bozza interna · Revisione {version}
        </p>
        {dirty && <p role="status">Bozza non salvata · {changedFields.length ? changedFields.map(fieldLabel).join(', ') : 'Nome, appunti o revisione editoriale'}</p>}
        </div>
      </header>
      {loaded && !trial && <WorkflowGuide action={!busy && (
        firstProposal ? <a className="underline" href="#marco-review" onClick={() => {setFilter('Tutti'); select(firstProposal);}}>Rivedi la proposta</a> :
        dirty && doc.name.trim() ? <a className="underline" href="#marco-save">Vai alle opzioni di salvataggio</a> :
        !productId && version > 0 && hasTexts ? <a className="underline" href="#marco-save">{nextProduct ? 'Vai alla creazione del prodotto' : 'Completa la revisione'}</a> :
        !dirty && version > 0 && productId ? <Link className="font-semibold underline" onClick={leave} to={catalogUrl}>
          Continua alla scheda prodotto
        </Link> : version > 0 && hasTexts ? <a className="underline" href="#marco-save">Completa la revisione</a> :
        !showSheet ? <a className="underline" href="#marco-input">Vai alle informazioni botaniche</a> :
        <a className="underline" href="#marco-review">Vai ai testi della scheda</a>)}>
        {!dirty && !firstProposal && version > 0 && productId && 'Scheda salvata. Ora puoi continuare alla scheda prodotto. '}
        {firstProposal ? 'Accetta o rifiuta le proposte ancora aperte prima di uscire.' :
         dirty || !version ? 'Completa i testi e salva la bozza botanica.' :
         !productId && sourceBlocked ? 'Controlla gli avvisi sulle fonti prima di continuare.' :
         nextProduct ? 'Ora puoi compilare i dati commerciali e controllare il calendario. La bozza è ancora privata.' :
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
        <fieldset disabled={!!busy} className='flex min-w-0 flex-col gap-4 [&_button]:scroll-my-20 [&_textarea]:scroll-my-20'>
          <div className="sticky bottom-0 z-10 order-last sm:order-first sm:bottom-auto sm:top-0 flex items-center justify-between gap-2 border-y bg-background px-2 py-2">
            <span className="text-sm">{dirty ? 'Modifiche da salvare' : version ? 'Revisione ' + version : 'Nuova bozza'}</span>
            <Button disabled={!doc.name.trim() || (!dirty && version > 0)} onClick={() => save('edit')}>Salva bozza</Button>
          </div>
          {showSheet && (
            <Button
              variant='outline'
              className='self-start'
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
            <section aria-labelledby='marco-review' className='scroll-mt-20 space-y-4'>
              <h2 className='scroll-mt-20 text-xl font-semibold' id='marco-review'>Controlla e modifica</h2>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant={preview ? 'default' : 'outline'} aria-pressed={preview} onClick={() => setPreview(true)}>Anteprima</Button>
                <Button variant={!preview ? 'default' : 'outline'} aria-pressed={!preview} onClick={() => setPreview(false)}>Modifica testi</Button>
                <a href="#marco-save" className="text-sm underline">Revisione e storico</a>
              </div>
              <SourceWarningReview warnings={globalWarnings} resolutions={doc.sourceWarningResolutions ?? []}
                onResolve={(warning, reason) => {
                  change({...doc, sourceWarnings:globalWarnings, sourceWarningResolutions:[...(doc.sourceWarningResolutions ?? []), {warning, reason}]});
                  setMessage('Avviso risolto nella copia di lavoro. Salva la bozza per registrare la motivazione.');
                }}/>
              <MarcoFieldReview doc={doc} pending={pending} decisions={decisions} change={change}
                preview={preview} selected={selected} select={select} filter={filter} setFilter={setFilter}
                onEdit={(h, edited) => setPending({...pending, [h]: {...pending[h]!, edited}})}
                onDecision={(h, ok) => ok ? accept(h, pending[h]!) : dismiss(h)}
                regenerate={canAi && doc.notes.trim() && speciesName(doc).trim() ? generate : undefined} />
            </section>
          )}
          {!productId && calendar}
          <section id='marco-save' tabIndex={-1} className='scroll-mt-20 space-y-3'>
            <h2 className='text-xl font-semibold'>Revisione</h2>
            <div className='flex flex-wrap gap-2'>
              {nextProduct ? (
                <Button variant="editorial" className="min-h-11 h-auto whitespace-normal" disabled={operating}
                  onClick={() => state === 'ready' ? navigate(catalogUrl) : save('ready', true)}>
                  Continua alla creazione del prodotto
                </Button>
              ) : <Button
                variant='outline'
                disabled={!hasTexts || (!productId && (!!firstProposal || sourceBlocked))}
                onClick={() => save('review')}
              >
                Segna come revisionata
              </Button>}
              {productId && !dirty && state === 'reviewed' && (
                <Button variant='outline' onClick={() => save('ready')}>Pronta per sincronizzazione</Button>
              )}
            </div>
            <p className='text-sm text-muted-foreground'>
              {productId ? 'La bozza resta privata nell’Admin. Puoi riaprirla da Bozze salvate.' :
                'Trovi questa scheda in Bozze salvate. Comparirà fra i prodotti dopo il salvataggio nel catalogo interno.'}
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
      {owner && loaded && (doc.promptVersion || promptRevision) && (
        <details>
          <summary>Dettagli avanzati · Diagnostica editoriale</summary>
          <p>Formato bozza {doc.promptVersion ?? marcoVersion}</p>
          {promptRevision && <p>Ultima richiesta della sessione · Prompt {promptRevision}</p>}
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

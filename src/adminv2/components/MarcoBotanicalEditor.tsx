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
  type MarcoTexts,
  marcoVersion,
  stateLabels,
  suggestMarcoSeo,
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
  'texts' | 'generated' | 'warnings' | 'sourceWarnings' | 'promptVersion' | 'citations' | 'evidence'
>;
function plainOriginal(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html.replace(/<\/(?:p|div|li|h[1-6])>/gi, '$&\n').replace(/<br\s*\/?>/gi, '\n');
  return template.content.textContent?.trim() ?? '';
}
const describeError = (e: unknown) =>
  e instanceof Error ? e.message : 'Operazione interrotta. I testi restano disponibili.';
export default function MarcoBotanicalEditor({ id, productId, title, canAi, owner, management }: {
  id: string;
  productId: string | null;
  title: string;
  canAi: boolean;
  owner: boolean;
  management: string;
}) {
  const [doc, setDoc] = useState<MarcoDocument>(() => emptyMarcoDocument(title));
  const [version, setVersion] = useState(0), [state, setState] = useState<MarcoState>('incomplete');
  const [original, setOriginal] = useState(''), [history, setHistory] = useState<OpenResult['history']>([]);
  const [loaded, setLoaded] = useState(false), [reload, setReload] = useState(0);
  const [trial, setTrial] = useState<Generated>();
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
    setError('');
    callAdminAiApi<OpenResult>({ action: 'marco_open', id, productId }).then((res) => {
      if (!active) return;
      const notes = plainOriginal(res.original);
      setOriginal(notes);
      setHistory(res.history);
      setDoc(res.row?.document ?? emptyMarcoDocument(res.botanicalName || title, notes));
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
  function change(next: MarcoDocument) {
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
    if (
      !target && Object.values(doc.texts).some(Boolean) &&
      !window.confirm('Sostituire la scheda in lavorazione con una nuova proposta AI?')
    ) return;
    void perform(target ?? 'generation', async () => {
      const response = await callAdminAiApi<Generated | { trialPreview: Generated }>({
        action: 'marco_generate',
        id,
        productId,
        document: doc,
        version,
        requestKey: crypto.randomUUID(),
        target,
      });
      const result = 'trialPreview' in response ? response.trialPreview : response;
      if (
        result.promptVersion !== marcoVersion || !result.texts || !result.generated || !result.warnings ||
        !(target ? [target] : marcoHeadings).every((h) =>
          typeof result.texts[h] === 'string' && typeof result.generated[h] === 'string'
        )
      ) throw new Error('Risposta incompleta. I testi precedenti sono conservati.');
      if ('trialPreview' in response) {
        setTrial(result);
        return;
      }
      if (target && !result.texts[target]?.trim()) {
        throw new Error(
          'Informazione da verificare. La riscrittura non contiene testo utilizzabile. Puoi correggere la sezione a mano.',
        );
      }
      const replace = (old: MarcoTexts, next: MarcoTexts): MarcoTexts =>
        target ? { ...old, [target]: next[target] ?? '' } : next;
      const texts = replace(doc.texts, result.texts);
      change({
        ...doc,
        texts,
        generated: replace(doc.generated, result.generated),
        warnings: replace(doc.warnings, result.warnings),
        evidence: target ? { ...doc.evidence, [target]: result.evidence?.[target] ?? [] } : result.evidence,
        citations: target
          ? { ...doc.citations, [target]: result.citations?.[target] ?? [] }
          : result.citations,
        promptVersion: marcoVersion,
        sourceWarnings: result.sourceWarnings ?? [],
        seo: target ? doc.seo : suggestMarcoSeo(doc.name, texts),
      });
      setShowSheet(true);
      setInputsOpen(false);
      if (!target) {
        setEditing(undefined);
        setPreview(true);
      }
      setMessage(
        target
          ? 'Sezione riscritta. Controlla il testo.'
          : 'Scheda generata. Puoi leggere e modificare ogni sezione.',
      );
    });
  }
  function save(intent: 'edit' | 'review' | 'ready') {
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
      change(res.previous);
      setPreview(false);
      setShowSheet(true);
    });
  }
  function leave(e: React.MouseEvent) {
    if (busy || (dirty && !window.confirm('Uscire senza salvare le modifiche?'))) e.preventDefault();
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
      </header>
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
          {marcoHeadings.map((heading) => (
            <section key={heading}>
              <h3 className='font-semibold'>{heading}</h3>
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
                  value={doc.name}
                  maxLength={255}
                  onChange={(e) => change({ ...doc, name: e.target.value })}
                />
              </label>
              <label className='block'>
                Descrizione originale o appunti<Textarea
                  className='min-h-32'
                  value={doc.notes}
                  maxLength={12000}
                  onChange={(e) => change({ ...doc, notes: e.target.value })}
                />
              </label>
              <div className='flex flex-wrap gap-2'>
                <Button disabled={!canAi || !doc.name.trim() || !doc.notes.trim()} onClick={() => generate()}>
                  Genera scheda con AI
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
              {doc.sourceWarnings.map((w) => <p key={w} className='text-sm text-amber-900'>{w}</p>)}
              {marcoHeadings.map((h) => (
                <section key={h} aria-label={h} className='space-y-2 border-b py-3'>
                  <h3 className='text-lg font-semibold'>{h}</h3>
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
                  {(!preview || editing === h) && canAi && (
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
              <details>
                <summary className='cursor-pointer font-medium'>Anteprima nei motori di ricerca</summary>
                <div className='mt-3 space-y-2'>
                  {([['keyword', 'Parola chiave', 255], ['title', 'Titolo SEO', 60], [
                    'description',
                    'Descrizione SEO',
                    160,
                  ]] as const).map(([key, label, max]) => (
                    <label key={key} className='block'>
                      {label}
                      <Input
                        value={doc.seo[key]}
                        maxLength={max}
                        onChange={(e) => change({ ...doc, seo: { ...doc.seo, [key]: e.target.value } })}
                      />
                    </label>
                  ))}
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
          <summary>Diagnostica editoriale</summary>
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

import { toast } from '@/components/ssntl/toast';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import AiErrorNotice from './AiErrorNotice';
import ValueDisplay from './ValueDisplay';
import FieldEditor from './FieldEditor';
import { suggestConfirmedField, type AdminField } from '../lib/adminApi';
import { explainAiRequestError } from '../lib/explainAiError';
import { confirmedFacts, factsFromText } from '../../../supabase/functions/_shared/admin-ai-facts';

interface Props {
  field: Pick<AdminField, 'key' | 'label' | 'editorType' | 'dataType' | 'validationRules' | 'required'>;
  initialText?: string;
  onApply: (value: unknown) => void;
  onShortApply?: (value: string) => void;
  generate?: typeof suggestConfirmedField;
}

export default function ConfirmedAiAssistant({field, initialText, onApply, onShortApply, generate = suggestConfirmedField}: Props) {
  const [text, setText] = useState(initialText ?? '');
  const [short, setShort] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [proposal, setProposal] = useState<Awaited<ReturnType<typeof suggestConfirmedField>>>();
  const [editingProposal,setEditingProposal] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const revision = useRef(0);
  const inFlight = useRef(false);
  useEffect(() => () => { revision.current++; }, []);

  function invalidate() {
    revision.current++;
    setProposal(undefined);
    setShort('');
    setError('');
  }

  async function requestProposal() {
    if (inFlight.current) return;
    let facts: string[];
    try {
      facts = initialText !== undefined ? factsFromText(text,confirmed) : confirmedFacts(text.split('\n').map(line => line.trim()).filter(Boolean), confirmed);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Controlla le righe inserite e confermale.');
      return;
    }
    const current = revision.current;
    setError('');
    inFlight.current = true;
    setBusy(true);
    try {
      const result = await generate({ fieldKey:field.key, facts, confirmed:true, requestKey:crypto.randomUUID() });
      if (revision.current === current) {
        setProposal(result);
        setEditingProposal(false);
        setGeneration(value => value + 1);
        if (onShortApply && facts.length > 1) setShort(facts.find(line => line.length <= 320 &&
          line !== String(result.value).replace(/<[^>]*>/g, '').trim()) ?? '');
      }
    } catch (cause) {
      if (revision.current === current) {
        setError(explainAiRequestError(cause));
      }
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return <section aria-label={`Assistenza AI ${field.label}`} className="mt-4 space-y-3 rounded border p-3">
    <h3 className="font-semibold">Aiutami a compilare con informazioni verificate</h3>
    <p className="text-sm">Inserisci da 1 a 12 righe di 12–500 caratteri. Una riga può contenere più frasi. Per esempio, se lo hai verificato: «La scheda riporta il nome Quercus robur». L’AI può riordinare le frasi confermate. Evita dati personali, prezzi, stock, SKU e certificazioni da dedurre.</p>
    <label className="block">Fatti verificati da dare all’AI
      <Textarea aria-label={`Informazioni fattuali ${field.label}`} maxLength={6011} value={text}
        onChange={e => { invalidate(); setConfirmed(false); setText(e.target.value); }} />
    </label>
    <label className="flex min-h-11 items-center gap-2">
      <input type="checkbox" checked={confirmed} onChange={e => { invalidate(); setConfirmed(e.target.checked); }} />
      Confermo che queste informazioni sono verificate e utilizzabili per il prodotto
    </label>
    <Button type="button" disabled={busy || !confirmed || (initialText === undefined && proposal !== undefined && !proposal.descriptionIssues?.length)} onClick={requestProposal}>
      {busy ? 'Preparazione proposta…' : initialText !== undefined && proposal ? 'Rigenera' : proposal?.descriptionIssues?.length ? 'Riprova la descrizione' : 'Organizza le informazioni con AI'}
    </Button>
    {error && <AiErrorNotice>{error}</AiErrorNotice>}
    {proposal !== undefined && <div className="space-y-3">
      {onShortApply && <section className="space-y-2">
        <h4>Descrizione breve</h4>
        {short ? <>
          <p>Sintesi ricavata da una riga confermata, con selezione deterministica.</p>
          <Textarea aria-label="Proposta breve" value={short} maxLength={320} onChange={e => setShort(e.target.value)} />
          <Button variant="editorial" type="button" onClick={() => {
            if (window.confirm('Usare la sintesi nella descrizione breve? Sostituirà eventuali modifiche aperte in quel campo.')) onShortApply(short);
          }}>Applica alla descrizione breve</Button>
        </> : <p>Per proporre una sintesi distinta occorrono almeno due fatti e una riga entro 320 caratteri.</p>}
      </section>}
      <h4>{onShortApply ? 'Descrizione estesa da revisionare' : 'Proposta da revisionare'}</h4>
      {proposal.descriptionIssues?.map((issue, index) => <AiErrorNotice key={index}>{issue.section} · {issue.message}</AiErrorNotice>)}
      {proposal.source === 'model' && <p role="status">Proposta editoriale generata con AI. Verifica il testo prima di accettarlo.</p>}
      {proposal.source === 'confirmed_facts' && <p role="status" className="text-sm">Il modello ha modificato o omesso alcune parole. L’anteprima iniziale è stata composta con le tue righe originali, nello stesso ordine.</p>}
      {initialText !== undefined && !editingProposal ? <>
        <ValueDisplay label={field.label} value={proposal.value} richText={field.editorType === 'richtext'}/>
        <Button type="button" variant="outline" onClick={()=>setEditingProposal(true)}>Modifica proposta</Button>
      </> : <FieldEditor key={generation} field={field} value={proposal.value} onChange={value => setProposal({ ...proposal, value })} />}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => {invalidate();toast.info('Proposta rifiutata',{id:'proposta:'+field.key});}}>{initialText===undefined?'Scarta proposta':'Rifiuta proposta'}</Button>
        <Button variant="editorial" type="button" onClick={() => {
          if (window.confirm(onShortApply ? 'Sostituire il testo della descrizione estesa in modifica? Potrai verificarlo prima di salvarlo.' : 'Applicare la proposta alla compilazione locale? Il salvataggio richiede una conferma separata.')) {
            onApply(proposal.value);
            toast.info('Proposta accettata nella compilazione',{id:'proposta:'+field.key});
            if (!onShortApply) invalidate();
          }
        }}>{initialText===undefined?'Applica alla compilazione':'Accetta proposta'}</Button>
      </div>
    </div>}
  </section>;
}

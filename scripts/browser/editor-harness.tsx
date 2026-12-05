import RichTextEditor from '../../src/adminv2/components/RichTextEditor';
import ConfirmedAiAssistant from '../../src/adminv2/components/ConfirmedAiAssistant';
// Development-only fixture entry. Not routed or included in the application build.
import { Toaster } from '../../src/components/ssntl/toast';
import '../../src/components/ssntl/feedback.css';
import { notifyOperation } from '../../src/adminv2/lib/operationFeedback';
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import { TooltipProvider } from '../../src/components/ui/tooltip';
import FieldCard from '../../src/adminv2/components/FieldCard';
import FieldEditor from '../../src/adminv2/components/FieldEditor';
import VariantEditor from '../../src/adminv2/components/VariantEditor';
import { AdminApiError, type AdminField, type AdminAiSuggestion } from '../../src/adminv2/lib/adminApi';
const html='<p>Descrizione <strong>verificata</strong>.</p><ul><li>Informazione fornita</li></ul>';
function Harness() {
 const [attributes,setAttributes]=useState<unknown>([]);
 const [newDraft,setNewDraft]=useState('');const [newDraftRevision,setNewDraftRevision]=useState(0);const [confirmedCalls,setConfirmedCalls]=useState(0);
 const generateConfirmed = async (input: {facts:string[];confirmed:boolean}) => { if(!input.confirmed || !input.facts.length) throw Error('not confirmed');setConfirmedCalls(n=>n+1); return {ok:true as const,value:input.facts.join('\n\n')}; };
 const [value,setValue]=useState<string | null>(new URLSearchParams(location.search).has('missing') ? null : html); const [version,setVersion]=useState(new URLSearchParams(location.search).has('missing') ? 0 : 1); const [writes,setWrites]=useState(0); const [syncs,setSyncs]=useState(0); const [list,setList]=useState(['Primo','Secondo']); const [variants,setVariants]=useState([{sku:'TECH',option:'Formato unico',price:'',compareAtPrice:null}]); const [suggestion,setSuggestion]=useState<AdminAiSuggestion>(); const [conflict,setConflict]=useState(false);
 const field={key:'description',label:'Descrizione',editorType:'richtext',dataType:'text',validationRules:{},value,version:version || null,expectedUpdateVersion:version,sourceState:'original_absent',sourceStateLabel:'Assente',baselineValue:null,shopifyLiveValue:html,shopifyBaselineHash:'synthetic-hash',shopifySyncSupported:true,publishable:true,syncState:'INTERNAL_ONLY',capabilities:{canUpdate:true,currentValueExists:version>0,canSuggestAi:true,aiAllowed:true},reviewStatus:'approved',formatHint:'Testo visuale'} as AdminField;
 return <TooltipProvider><Toaster/><main className="mx-auto max-w-5xl space-y-6 p-4"><h1>Fixture tecnica non pubblicata</h1><label><input type="checkbox" checked={conflict} onChange={e=>setConflict(e.target.checked)}/>Simula concorrenza</label><button onClick={()=>setVersion(v=>v+1)}>Simula aggiornamento esterno</button><FieldCard simple={new URLSearchParams(location.search).has('simple')} onGenerateConfirmed={generateConfirmed} field={field} syncEnabled onCommand={input=>notifyOperation(input,async()=>{if(version===0 && input.expectedShopifyHash!=='synthetic-hash') throw new Error('Missing remote proof'); if(conflict || input.expectedVersion!==version) throw new AdminApiError('VERSION_CONFLICT','Conflitto sintetico',{currentVersion:version+1}); setValue(input.value as string);setVersion(v=>v+1);setWrites(n=>n+1);return {ok:true,result:{version:version+1}};})} onSync={async()=>{setSyncs(n=>n+1);return {ok:true};}} onConflict={()=>{setConflict(false);}} aiSuggestion={suggestion} onGenerateAi={async()=>{const s={id:'synthetic',fieldKey:'description',baseVersion:version,suggestedValue:'<p>Proposta sintetica da approvare.</p>',status:'pending',promptVersion:'mock@1'} as AdminAiSuggestion;setSuggestion(s);}} onRejectAi={async()=>setSuggestion(undefined)} onAcceptAi={async input=>{setValue(input.value as string);setVersion(v=>v+1);setWrites(n=>n+1);setSuggestion(undefined);}}/>
 <output aria-label="Salvataggi">{writes}</output><output aria-label="Sincronizzazioni">{syncs}</output><pre className="whitespace-pre-wrap break-all" data-testid="stored">{value}</pre>
 <ConfirmedAiAssistant field={{...field,label:'Descrizione nuova bozza'}} generate={generateConfirmed} onApply={v=>{setNewDraft(v as string);setNewDraftRevision(n=>n+1);}}/><output data-testid="new-draft-ai">{newDraft}</output><output aria-label="Generazioni confermate">{confirmedCalls}</output><RichTextEditor key={newDraftRevision} value={newDraft} onChange={setNewDraft} label="Descrizione compilata nuova bozza"/>
 <FieldEditor field={{...field,key:'attributi_prodotto',label:'Specifiche rapide',editorType:'json',dataType:'json'}} value={attributes} onChange={setAttributes}/>
 <output data-testid="attributes">{JSON.stringify(attributes)}</output>
 <h2>Punti di forza</h2><FieldEditor field={{...field,key:'key_benefits',label:'Punti di forza',editorType:'multiselect',dataType:'json'}} value={list} onChange={v=>setList(v as string[])}/><output data-testid="list">{list.join('|')}</output>
 <VariantEditor sku="TECH" variants={variants} onChange={setVariants}/><output className="block break-all" data-testid="variants">{JSON.stringify(variants)}</output>
 </main></TooltipProvider>;
}
function ListSyncHarness() {
 const [value,setValue]=useState(['Primo','Secondo']);const [version,setVersion]=useState(1);const [saves,setSaves]=useState(0);const [syncs,setSyncs]=useState(0);const [compatible,setCompatible]=useState(true);
 const field={key:'key_benefits',label:'Punti di forza',editorType:'multiselect',dataType:'json',validationRules:{},value,version:version || null,expectedUpdateVersion:version,sourceState:'original_absent',sourceStateLabel:'Assente',baselineValue:null,shopifyBaselineHash:'synthetic-list-hash',shopifySyncSupported:true,shopifySyncAllowed:compatible,shopifySyncBlockReason:compatible?undefined:'Tipo o definizione Shopify non verificabile: sincronizzazione bloccata.',publishable:true,syncState:'PENDING_SYNC',capabilities:{canUpdate:true,currentValueExists:true,canSuggestAi:false,aiAllowed:true},reviewStatus:'approved'} as AdminField;
 return <TooltipProvider><Toaster/><main><h1>Sync elenco sintetico</h1><button onClick={()=>setCompatible(false)}>Simula definizione incompatibile</button><FieldCard field={field} syncEnabled={compatible} onCommand={input=>notifyOperation(input,async()=>{if(input.expectedVersion!==version)throw Error('synthetic stale version');setValue(input.value as string[]);setVersion(v=>v+1);setSaves(n=>n+1);return {ok:true,result:{version:version+1}};})} onSync={async input=>{if(!compatible || input.expectedVersion!==version || input.expectedShopifyHash!=='synthetic-list-hash')throw Error('synthetic blocked');setSyncs(n=>n+1);return {ok:true};}}/><output aria-label="Salvataggi elenco">{saves}</output><output aria-label="Sync elenco">{syncs}</output><output aria-label="Valore elenco">{value.join('|')}</output></main></TooltipProvider>;
}
createRoot(document.getElementById('root')!).render(new URLSearchParams(location.search).has('listSync')?<ListSyncHarness/>:<Harness/>);

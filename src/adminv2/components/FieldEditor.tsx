import { attributeRows } from '../../../supabase/functions/_shared/marco-pdp-fields';
import RichTextEditor from './RichTextEditor';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { AdminField } from '../lib/adminApi';
import { editorKind, parseFaqValue, toggleMonth } from '../lib/fieldValueCodecs';
import FaqEditor from './FaqEditor';
import { MONTHS, type Month } from '../../../supabase/functions/_shared/admin-v2-field-policy.ts';

interface FieldEditorProps {
  field: Pick<AdminField, 'key' | 'label' | 'editorType' | 'dataType' | 'validationRules' | 'required'>;
  value: unknown;
  onChange: (value: unknown) => void;
  onMonthToggle?: (month: Month, checked: boolean) => void;
  disabled?: boolean;
}

export default function FieldEditor({ field, value, onChange, onMonthToggle, disabled = false }: FieldEditorProps) {
  const kind = editorKind(field);

  if (kind === 'richtext') return <RichTextEditor value={typeof value === 'string' ? value : ''} onChange={onChange} disabled={disabled} label={field.label} />;

  if (kind === 'attributes') {
    const rows = attributeRows(value ?? []);
    if (!rows) return <p role="status">Formato storico non modificabile.</p>;
    return <fieldset disabled={disabled} className="space-y-2"><legend>{field.label}</legend>
      {rows.map((row, i) => <div key={i} className="grid gap-2 sm:grid-cols-3">
        {(['key','value'] as const).map(part => <Input key={part} aria-label={(part === 'key' ? 'Attributo ' : 'Valore ') + (i+1)}
          value={row[part]} onChange={event => onChange(rows.map((item,j) => i === j ? {...item,[part]:event.target.value} : item))}/>)}
        <Button type="button" variant="outline" onClick={() => onChange(rows.filter((_,j) => j !== i))}>Rimuovi attributo {i+1}</Button>
      </div>)}
      {!rows.some(r => r.key.trim().toLowerCase() === 'utilizzo') &&
        <Button type="button" variant="outline" onClick={() => onChange([...rows, {key:'Utilizzo',value:''}])}>Aggiungi utilizzo</Button>}
      <Button type="button" variant="outline" onClick={() => onChange([...rows,{key:'',value:''}])}>Aggiungi attributo</Button>
    </fieldset>;
  }
  if (kind === 'faq') {
    const parsed = parseFaqValue(value);
    if (parsed.kind === 'unsupported') {
      return <p className="text-xs text-destructive">{parsed.reason}</p>;
    }
    return <FaqEditor value={parsed.items} onChange={onChange} disabled={disabled} />;
  }

  if (kind === 'number') {
    return (
      <Input
        type="number"
        value={typeof value === 'number' ? value : ''}
        min={typeof field.validationRules.min === 'number' ? field.validationRules.min : undefined}
        max={typeof field.validationRules.max === 'number' ? field.validationRules.max : undefined}
        step="any"
        onChange={(event) => {
          const next = event.target.valueAsNumber;
          onChange(Number.isNaN(next) ? null : next);
        }}
        aria-label={`Modifica ${field.label}`}
        disabled={disabled}
      />
    );
  }

  if (kind === 'boolean') {
    return (
      <Select
        value={typeof value === 'boolean' ? String(value) : undefined}
        onValueChange={(next) => onChange(next === 'true')}
        disabled={disabled}
      >
        <SelectTrigger aria-label={`Modifica ${field.label}`}>
          <SelectValue placeholder="Seleziona sì o no" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="true">Sì</SelectItem>
          <SelectItem value="false">No</SelectItem>
        </SelectContent>
      </Select>
    );
  }

  if (kind === 'string_list') {
    const items = Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
    return (
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex flex-wrap gap-2">
            <Input
              value={item}
              onChange={(event) => onChange(items.map((entry, itemIndex) => itemIndex === index ? event.target.value : entry))}
              aria-label={`${field.label}, elemento ${index + 1}`}
              disabled={disabled}
            />
            {[[-1, ArrowUp, 'Sposta su'], [1, ArrowDown, 'Sposta giù']].map(([delta, Icon, text]) => {
              const offset = delta as number; const Arrow = Icon as typeof ArrowUp;
              return <Button key={offset} type="button" size="icon" variant="outline" aria-label={`${text} elemento ${index + 1}`} disabled={disabled || index + offset < 0 || index + offset >= items.length} onClick={() => { const next = [...items]; [next[index], next[index + offset]] = [next[index + offset], next[index]]; onChange(next); }}><Arrow className="h-4 w-4" /></Button>;
            })}
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
              aria-label={`Rimuovi elemento ${index + 1}`}
              disabled={disabled}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        ))}
        <Button type="button" size="sm" variant="outline" onClick={() => onChange([...items, ''])} disabled={disabled}>
          <Plus className="mr-1 h-3.5 w-3.5" aria-hidden="true" /> Aggiungi elemento
        </Button>
      </div>
    );
  }

  if (kind === 'month_multiselect') {
    const selected = Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string')
      : [];
    return (
      <div className="og-month-picker-container space-y-2">
        {typeof value === 'string' && value.trim() && (
          <p className="rounded-md bg-amber-50 p-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            Il valore precedente non era strutturato. Seleziona i mesi corretti per sostituirlo in sicurezza.
          </p>
        )}
        <div className="og-month-picker-grid grid min-w-0 items-stretch gap-2">
          {MONTHS.map((month) => (
            <label
              key={month}
              className={`flex min-h-12 min-w-0 cursor-pointer select-none items-center gap-2 rounded-lg border px-2.5 py-2 text-sm transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ${
                selected.includes(month)
                  ? 'border-primary/50 bg-primary/5'
                  : 'bg-background hover:bg-muted/50'
              }`}
            >
              <Checkbox
                className="shrink-0"
                checked={selected.includes(month)}
                onCheckedChange={checked => {
                  if (onMonthToggle) onMonthToggle(month, checked === true);
                  else onChange(toggleMonth(value, month, checked === true));
                }}
                disabled={disabled}
                aria-label={`${field.label}: ${month}`}
              />
              <span className="min-w-0 whitespace-normal break-words leading-tight">{month}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'select') {
    const options = Array.isArray(field.validationRules.enum)
      ? field.validationRules.enum.filter((item): item is string => typeof item === 'string')
      : [];
    if (options.length) {
      return (
        <Select value={typeof value === 'string' ? value : ''} onValueChange={onChange} disabled={disabled}>
          <SelectTrigger aria-label={`Modifica ${field.label}`}><SelectValue placeholder="Scegli un valore" /></SelectTrigger>
          <SelectContent>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
        </Select>
      );
    }
  }

  if (kind === 'unsupported_json') {
    return <p className="text-xs text-destructive">Campo in sola lettura: questo contenuto richiede assistenza per essere modificato.</p>;
  }

  if (kind === 'unsupported_select') {
    return <p className="text-xs text-destructive">Campo in sola lettura: le opzioni di dominio non sono ancora validate.</p>;
  }

  if (kind === 'textarea') {
    return (
      <Textarea
        value={typeof value === 'string' ? value : ''}
        onChange={(event) => onChange(event.target.value)}
        rows={5}
        aria-label={`Modifica ${field.label}`}
        disabled={disabled}
      />
    );
  }

  return (
    <Input
      value={typeof value === 'string' ? value : ''}
      onChange={(event) => onChange(event.target.value)}
      aria-label={`Modifica ${field.label}`}
      disabled={disabled}
    />
  );
}

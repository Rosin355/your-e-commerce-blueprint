import { Check } from 'lucide-react';
import { colors, palette, type PlantColor } from '../lib/plantColors';

type Props = {
  selected: PlantColor[];
  onChange: (selection: PlantColor[]) => void;
  counts?: Map<PlantColor, number>;
  layout?: 'sidebar' | 'row' | 'editor';
};

export function PlantColors({ selected, onChange, counts, layout='editor' }: Props) {
  const sidebar = layout==='sidebar';
  const options = colors.filter(name=>!counts || counts.has(name) || selected.includes(name));
  if (!options.length) return <p className="text-sm text-muted-foreground">Nessun colore disponibile</p>;
  return <div className={sidebar ? 'grid gap-0.5' :
    layout==='editor' ? 'grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6' : 'flex flex-wrap gap-2'}>
    {options.map(name=>{
      const checked=selected.includes(name);
      const dark=['Rosso','Viola','Blu','Verde','Bordeaux'].includes(name);
      return <label key={name}
        className={'flex min-h-10 min-w-0 cursor-pointer items-center gap-2 rounded-lg text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary '+
          (sidebar ? 'px-2 ' : 'border px-2.5 ')+(checked?'border-primary bg-secondary font-medium text-primary':'border-border')}>
        <input type="checkbox" className="sr-only scroll-mt-32" checked={checked}
          onChange={()=>onChange(checked ? selected.filter(value=>value!==name) : [...selected,name])}/>
        <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full border border-black/20"
          style={{backgroundColor:palette[name]}}>
          {checked && <Check size={15} strokeWidth={3} className={dark?'text-white':'text-black'}/>}
        </span>
        <span>{name}</span>
        {counts && <span className="ml-auto text-xs tabular-nums text-muted-foreground">{counts.get(name) ?? 0}</span>}
      </label>;
    })}
  </div>;
}

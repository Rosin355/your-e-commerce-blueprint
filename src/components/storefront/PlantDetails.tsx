import { useMemo, useState } from 'react';
import { Bug, Cherry, ChevronDown, Droplets, Fence, Flower2, Globe2, Info, Leaf, Minus, Network, Plus,
  Ruler, Scissors, ShieldCheck, Sprout, Tags, Thermometer, type LucideIcon } from 'lucide-react';
import { detailPhoto, type DetailSubject } from '../../lib/botanicalPhotos';
import { detailParts, fruitParts, fieldName, plantLayout, type Spec } from './plantLayout';
import type { BotanicalInfo } from './pdpMetafields';
import type { ShopifyProduct } from '@/lib/shopify';

const icons: Record<string,LucideIcon> = {
  utilizzo: Fence, 'difficoltà di coltivazione': Sprout, famiglia: Network,
  'misure massime': Ruler, temperature: Thermometer, 'colore foglia': Leaf, 'colore fiore': Flower2,
  irrigazione: Droplets, coltivazione: Sprout, 'cura e manutenzione': Leaf,
  'malattie e parassiti': ShieldCheck, 'periodo di potatura': Scissors, 'tossicità': Info,
  'origine e habitat': Globe2, 'origini e habitat': Globe2, 'attira insetti': Bug,
};
type Images = ShopifyProduct['node']['images']['edges'];
function DetailImage({images, subject}: {images: Images; subject: DetailSubject}) {
  const photo = detailPhoto(images, subject);
  const [failed, setFailed] = useState('');
  const Icon = subject === 'leaf' ? Leaf : Flower2;
  return photo && failed !== photo.url
    ? <img className="plant-photo" src={photo.url} alt={photo.altText ?? ''} loading="lazy"
        onError={() => setFailed(photo.url)} />
    : <span aria-hidden="true" className="plant-symbol"><Icon size={28} strokeWidth={1.5}/></span>;
}

function Care({rows}: {rows: Spec[]}) {
  const [closed, setClosed] = useState(() => new Set(rows.flatMap(({key},i) =>
    ['irrigazione','tossicità'].includes(fieldName(key)) ? [] : [i])));
  return <section className="plant-care" aria-labelledby="titolo-cura">
    <div className="plant-care-head">
      <h2 id="titolo-cura">Come prendersene cura</h2>
      <button type="button" className="plant-toggle" onClick={() =>
        setClosed(closed.size ? new Set() : new Set(rows.map((_,i) => i)))}>
        {closed.size ? 'Apri tutto' : 'Chiudi tutto'}
      </button>
    </div>
    {rows.map(({key,value},i) => {
      const Icon = icons[fieldName(key)] || Leaf;
      const open = !closed.has(i);
      const Toggle = open ? Minus : Plus;
      return <div key={i} className="plant-row">
        <h3><button type="button" aria-expanded={open} aria-controls={'plant-row-'+i} onClick={() => {
          const next = new Set(closed);
          if (open) next.add(i); else next.delete(i);
          setClosed(next);
        }}><Icon size={21} aria-hidden/>{key}<Toggle size={20} aria-hidden/></button></h3>
        <p id={'plant-row-'+i} hidden={!open}>{value}</p>
      </div>;
    })}
  </section>;
}

function Units({text}: {text: string}) {
  // Avoid a detached unit at the end of a line without changing the saved value.
  return <>{text.split(/([-−+]?\d+(?:[.,]\d+)?[ \u00a0]*(?:°[CF]|mm|cm|m)\b)/gu).map((part,i) =>
    i % 2 ? <span key={i} className="plant-unit">{part}</span> : part)}</>;
}

function FullText({value, label, split = detailParts}: {
  value: string; label: string; split?: (value: string) => readonly [string, string];
}) {
  const [lead, rest] = split(value);
  return <><Units text={lead}/>{rest && <details className="plant-expand">
    <summary className="plant-toggle"><span>{label}</span><span>Mostra meno</span><ChevronDown size={16} aria-hidden/></summary>
    <div><Units text={rest}/></div>
  </details>}</>;
}

type Props = {
  html: string; paragraphs: string[]; botanical: BotanicalInfo; attributes: Spec[]; images: Images;
};
export function PlantDetails({html, paragraphs, botanical, attributes, images}: Props) {
  const {intro,more,details,specs,care} = useMemo(() =>
    plantLayout(html, attributes, botanical.cultivationDifficulty),
    [html,attributes,botanical.cultivationDifficulty]);
  const hasPhoto = detailPhoto(images, "leaf") || detailPhoto(images, "flower");
  const hasText = !!(hasPhoto || intro || paragraphs.length || details.leaf.length || details.flower.length || details.bloom.length || details.fruit.length);
  const left = hasText || botanical.commonName || botanical.botanicalName;
  return <>
    {(left || specs.length > 0) && <div className={'plant-grid' + (left && specs.length ? ' plant-pair' : '')}>
      {left && <section>
        {hasText && <h2 id="titolo-descrizione">Descrizione estesa</h2>}
        {(botanical.commonName || botanical.botanicalName) && <p className="plant-name">
          <strong>{botanical.commonName}</strong>{botanical.commonName && botanical.botanicalName && ' · '}
          <i>{botanical.botanicalName}</i>
        </p>}
        {intro ? <div className="pdp-description" dangerouslySetInnerHTML={{__html:intro}}/>
          : paragraphs.map((s,i) => <p className="pdp-description" key={i}>{s}</p>)}
        {more && <details className="plant-expand">
          <summary className="plant-toggle"><span>Leggi tutto</span><span>Mostra meno</span><ChevronDown size={16} aria-hidden/></summary>
          <div className="pdp-description" dangerouslySetInnerHTML={{__html:more}}/>
        </details>}
        {(['leaf','flower'] as const).map(subject => {
          const bloom = subject === 'flower' && details.bloom.length > 0;
          const values = details[subject];
          const photo = detailPhoto(images,subject);
          if (!values.length && !bloom && !photo) return null;
          return <div key={subject} className="plant-detail" data-subject={subject}>
            <DetailImage images={images} subject={subject}/>
            <div>
              {(values.length > 0 || photo) && <h3>{subject === 'leaf' ? 'Tipologia foglia' : 'Dettagli del fiore'}</h3>}
              {values.map((s,i) => <div className="plant-copy" key={i}><FullText value={s} label="Altri dettagli"/></div>)}
              {bloom && <details open={!values.length}><summary className="plant-toggle">Fioritura<ChevronDown size={16} aria-hidden/></summary>
                {details.bloom.map((s,i) => <p key={i}>{s}</p>)}</details>}
            </div>
          </div>;
        })}
        {details.fruit.length > 0 && <div className="plant-detail" data-subject="fruit">
          <span aria-hidden="true" className="plant-symbol"><Cherry size={28} strokeWidth={1.5}/></span>
          <div>
            <h3>Dettagli del frutto</h3>
            <div className="plant-copy"><FullText value={details.fruit.join('\n\n')} label="Leggi tutto" split={fruitParts}/></div>
          </div>
        </div>}
      </section>}
      {specs.length > 0 && <section className="plant-spec" aria-labelledby="titolo-specifiche">
        <h2 id="titolo-specifiche">Specifiche tecniche</h2>
        <dl className="pdp-specs">
          {specs.map(({key,value,swatches},i) => {
            const Icon = Object.prototype.hasOwnProperty.call(icons,fieldName(key)) ? icons[fieldName(key)] : Tags;
            return <div key={i} className={value.length > 44 ? 'plant-wide' : undefined} data-color={swatches ? '' : undefined}>
              <dt><Icon aria-hidden size={20}/>{key}</dt>
              <dd>{!!swatches?.length && <span aria-hidden className="plant-colors">
                {swatches.map((color,j) => <span key={j} style={{backgroundColor:color}}/>)}
              </span>}{fieldName(key) === "temperature" ? <FullText value={value} label="Vedi dettagli"/> : <Units text={value}/>}</dd>
            </div>;
          })}
        </dl>
      </section>}
    </div>}
    {care.length > 0 && <Care rows={care}/>}
  </>;
}

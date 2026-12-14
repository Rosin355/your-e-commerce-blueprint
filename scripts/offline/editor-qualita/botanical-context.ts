import type { MarcoHeading } from '../../../supabase/functions/_shared/marco-sheet.ts';

// Offline only. A source reviewed by a person is not automatically licensed for reuse.
type Identity = { species: string; cultivar?: string; sku?: string };
type Source = { attribution: string; reference: string; origin: 'reference' | 'nursery'; use: 'review-only' };
export type BotanicalFact = {
  identity: Identity;
  heading: MarcoHeading | 'Formato';
  property: string;
  value: string;
  unit?: string;
  scope: 'species' | 'cultivar' | 'specimen';
  source: Source;
  checkedOn: string;
  reliability: 'verified' | 'nursery' | 'unverified' | 'restricted';
};

export function prepareForReview(target: Identity, facts: BotanicalFact[]) {
  const relevant = facts.filter(({identity,scope}) => identity.species === target.species &&
    (scope === 'species' || (!!target.cultivar && identity.cultivar === target.cultivar)) &&
    (scope !== 'specimen' || (!!target.sku && identity.sku === target.sku)));
  const usable = relevant.filter(f => f.reliability === 'verified' && f.scope !== 'specimen' &&
    f.heading !== 'Tossicità' && f.heading !== 'Formato' && f.source.reference && f.checkedOn);
  const conflict = (f: BotanicalFact) => usable.some(g => g.scope === f.scope && g.property === f.property &&
    (g.value !== f.value || g.unit !== f.unit));
  return {
    review: usable.filter(f => !conflict(f)),
    conflicts: usable.filter(conflict),
    withheld: relevant.filter(f => !usable.includes(f)),
  };
}

const species = 'Hibiscus syriacus L.';
const cultivar = 'Woodbridge';
export const target = { species, cultivar, sku: 'OG_124436-02' };
const reference = (attribution: string, url: string): Source =>
  ({attribution, reference:url, origin:'reference', use:'review-only'});
const kew = reference('POWO 2026, Royal Botanic Gardens, Kew', 'https://powo.science.kew.org/taxon/560890-1');
const rhs = reference('RHS Plant Profile · Woodbridge','https://www.rhs.org.uk/plants/91031/hibiscus-syriacus-woodbridge/details');
const group = reference('RHS · Potatura leggera, gruppo 1','https://www.rhs.org.uk/plants/types/trees/trees-shrubs-light-pruning');
const ncsu = reference('NC State Extension · Plant Toolbox','https://plants.ces.ncsu.edu/plants/hibiscus-syriacus/');
const aspca = reference('ASPCA · Elenco per cani','https://www.aspca.org/pet-care/animal-poison-control/dogs-plant-list');
const nursery: Source = {origin:'nursery', attribution:'Online Garden · appunti revisione 2',
  reference:'scripts/tests/fixtures/woodbridge-2026-12-14.json#notes', use:'review-only'};
function fact(scope: BotanicalFact['scope'], heading: BotanicalFact['heading'], property: string, value: string,
  source: Source, unit?: string, reliability: BotanicalFact['reliability'] = 'verified'): BotanicalFact {
  const identity = scope === 'species' ? {species} : scope === 'cultivar' ? {species,cultivar} : target;
  return {identity, heading, property, value, unit, scope, source, checkedOn:'2026-12-14', reliability};
}

export const woodbridge = [
  fact('species','Famiglia','family','Malvaceae',kew),
  fact('species','Origine e habitat','nativeRange','Cina meridionale e Taiwan',kew),
  fact('species','Origine e habitat','biome','Prevalentemente temperato',kew),
  fact('cultivar','Misure massime','matureHeight','1,5–2,5',rhs,'m'),
  fact('cultivar','Misure massime','matureWidth','1,5–2,5',rhs,'m'),
  fact('cultivar','Dettagli del fiore','flowerWidth','Fino a 10',rhs,'cm'),
  fact('cultivar','Malattie e parassiti','diseaseRisk','Possibile oidio, raramente armillaria',rhs),
  fact('cultivar','Malattie e parassiti','pestsUnderGlass','In serra possibili afidi, cocciniglie e mosche bianche',rhs),
  fact('cultivar','Periodo di potatura','pruningGroup','Gruppo RHS 1',rhs),
  fact('cultivar','Periodo di potatura','pruningGuidance','Indicazione generale gruppo 1, se necessaria potatura leggera fra fine inverno e inizio primavera',group),
  fact('species','Frutto (se presente)','fruit','Capsula deiscente a cinque valve, fruttificazione della cultivar da confermare',ncsu),
  fact('species','Attira insetti','pollinators','Visite di api e farfalle descritte per la specie',ncsu),
  fact('species','Tossicità','dogs','Presente nella lista ASPCA delle piante non tossiche per cani. Nessuna estensione ad altri soggetti.',aspca,undefined,'restricted'),
  fact('specimen','Formato','potDiameter','24',nursery,'cm','nursery'),
  fact('specimen','Formato','deliveryHeight','Circa 50',nursery,'cm','nursery'),
  fact('cultivar','Curiosità','commonName','Mughetto arboreo',nursery,undefined,'unverified'),
];

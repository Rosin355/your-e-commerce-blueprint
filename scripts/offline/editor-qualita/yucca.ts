// Appunti italiani redatti per il banco. URL e localizzatori sono metadati,
// non vengono inviati nel prompt né consultati a runtime.
export const sources = {
  ncsu: [
    'NC State Extension · Description, Quick ID Hints, Attributes, Design Tips',
    'https://plants.ces.ncsu.edu/plants/yucca-filamentosa/',
  ],
  rhs: [
    'RHS · Yucca filamentosa, Size, Botanical details, How to grow, Hardiness',
    'https://www.rhs.org.uk/plants/19164/yucca-filamentosa/details',
  ],
  pot: [
    'RHS · Yucca growing guide, Container cultivation (guida al genere)',
    'https://www.rhs.org.uk/plants/yucca/growing-guide/',
  ],
  usda: [
    'USDA NRCS · Plant Guide YUFI, Habitat, Establishment, Management',
    'https://plants.usda.gov/DocumentLibrary/plantguide/pdf/cs_yufi.pdf',
  ],
  unf: [
    'University of North Florida Botanical Garden · Description, Care instructions',
    'https://www.unf.edu/botanical-garden/plants/yucca-filamentosa.html',
  ],
} as const;

export interface Fact {
  id: string;
  text: string;
  source: keyof typeof sources;
  limited: boolean;
}
function fact(id: string, text: string, source: Fact['source'], limited = false): Fact {
  return { id, text, source, limited };
}
export const facts: Fact[] = [
  fact('identity', 'La specie Yucca filamentosa appartiene al genere Yucca.', 'ncsu', true),
  fact('evergreen', 'La chioma è sempreverde.', 'rhs', true),
  fact('range', 'La specie è originaria degli Stati Uniti sudorientali.', 'ncsu', true),
  fact('rosette', 'Le rosette basali formano un cespo.', 'unf', true),
  fact('blade', 'Le foglie rigide hanno forma di spada.', 'ncsu', true),
  fact('threads', 'Sul margine delle foglie si osservano filamenti arricciati.', 'rhs', true),
  fact('stem', 'Le infiorescenze si innalzano sopra le foglie.', 'unf', true),
  fact('bells', 'I fiori penduli hanno forma di campana e colore bianco crema.', 'ncsu', true),
  fact(
    'season',
    'Nel sudest degli Stati Uniti la fioritura è segnalata tra tarda primavera e inizio estate.',
    'ncsu',
    true,
  ),
  fact('drainage', 'Il terreno deve essere ben drenato.', 'rhs', true),
  fact('panicle', 'La RHS descrive pannocchie fiorali alte fino a 2 metri.', 'rhs', true),
  fact('family', 'La famiglia botanica è Asparagaceae.', 'rhs'),
  fact('habitat', 'Negli ambienti di origine si incontra anche su terreni sabbiosi costieri.', 'usda'),
  fact('sun', 'In piena terra è indicata una posizione in pieno sole.', 'rhs'),
  fact('water', 'Nel primo anno in piena terra si cura l’irrigazione durante l’attecchimento.', 'usda'),
  fact('drought', 'Una volta attecchita la pianta tollera bene la siccità.', 'unf'),
  fact(
    'feeding',
    'Per le yucche in contenitore la guida RHS indica un concime liquido bilanciato durante la crescita.',
    'pot',
  ),
  fact('prune', 'Dopo la caduta dei fiori si può rimuovere lo stelo sfiorito.', 'usda'),
  fact('aphids', 'Gli afidi possono interessare le infiorescenze.', 'rhs'),
  fact('spots', 'In siti poco drenati sono possibili macchie fogliari.', 'usda'),
  fact('hardiness', 'Nel sistema britannico RHS la classe di rusticità della specie è H5.', 'rhs'),
  fact('fruit', 'Il frutto è una capsula eretta.', 'ncsu'),
  fact('pets', 'Per cani e gatti la pianta è nociva se ingerita.', 'rhs'),
  fact('moth', 'L’impollinazione coinvolge falene specializzate delle yucche.', 'ncsu'),
  fact('accent', 'La pianta può essere utilizzata come esemplare focale.', 'unf'),
  fact('rock', 'Il fogliame può dare risalto al giardino roccioso.', 'usda'),
  fact('size', 'La RHS riporta una larghezza a maturità tra 1 e 1,5 metri.', 'rhs'),
  fact('offset', 'Attorno alla rosetta iniziale si sviluppano altre rosette.', 'unf'),
];
export const unverified = [
  {
    topic: 'Concimazione in piena terra',
    missing: 'Dose, formula e frequenza per la specie in Italia.',
  },
  { topic: 'Rusticità locale', missing: 'Temperatura garantita per un esemplare in vaso.' },
  { topic: 'Fioritura locale', missing: 'Mese garantito per un vivaio italiano.' },
];
// Rubrica per sezione, indipendente dalle scelte del provider simulato.
export const topics: Record<string, string[]> = {
  'Descrizione breve': ['identity', 'evergreen', 'rosette', 'threads', 'bells', 'accent'],
  'Descrizione lunga e dettagliata': [
    'identity',
    'evergreen',
    'range',
    'rosette',
    'blade',
    'threads',
    'stem',
    'bells',
    'season',
    'drainage',
    'panicle',
    'habitat',
    'sun',
    'water',
    'drought',
    'prune',
    'rock',
    'accent',
    'offset',
    'size',
  ],
  'Irrigazione': ['water', 'drought'],
  'Coltivazione': ['drainage', 'sun', 'feeding'],
  'Cura e manutenzione': ['prune', 'feeding'],
  'Malattie e parassiti': ['aphids', 'spots'],
  'Famiglia': ['family'],
  'Origine e habitat': ['range', 'habitat'],
  'Misure massime': ['panicle', 'size'],
  'Temperature': ['hardiness'],
  'Fioritura': ['stem', 'season'],
  'Dettagli del fiore': ['bells', 'panicle'],
  'Frutto (se presente)': ['fruit'],
  'Tipologia foglia': ['blade', 'threads', 'evergreen'],
  'Periodo di potatura': ['prune'],
  'Tossicità': ['pets'],
  'Curiosità': ['offset', 'moth', 'threads'],
  'Benefici': ['accent', 'rock'],
  'Attira insetti': ['moth'],
  'Domande frequenti (Q&A)': ['sun', 'drainage', 'water', 'drought', 'prune'],
};

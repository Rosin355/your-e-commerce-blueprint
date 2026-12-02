import { facts, topics } from './yucca.ts';
import { type MarcoHeading, marcoHeadings } from './release/supabase/functions/_shared/marco-sheet.ts';

export const long = 'Descrizione lunga e dettagliata';
export const variant = [
  'Nella descrizione lunga sviluppa portamento, particolari botanici, valore ornamentale,',
  'uso paesaggistico ed esigenze colturali documentate. Collega ogni consiglio alla fonte.',
  'Scrivi in italiano naturale, con paragrafi distinti e senza ripetere le altre sezioni.',
  'Punta indicativamente a 350–500 parole solo se i fatti lo consentono. Con appunti scarsi fermati prima.',
  'Non aggiungere informazioni botaniche prive di fonte, prezzi, misure commerciali o disponibilità.',
].join(' ');
export interface Claim {
  text: string;
  ids: string[];
}
const claim = (text: string, ...ids: string[]): Claim => ({ text, ids });
// Frasi scritte per il replay, annotate prima della validazione. Non sono output Gemini.
const compact = [
  claim(
    'Il cespo sempreverde si riconosce dalle rosette di foglie rigide, lungo le quali corrono filamenti arricciati.',
    'evergreen',
    'rosette',
    'blade',
    'threads',
  ),
  claim(
    'Quando si alza lo stelo, sopra le foglie compaiono campane pendule color crema.',
    'stem',
    'bells',
  ),
];
const extended: Claim[][] = [
  [
    claim(
      'Nella Yucca filamentosa conviene osservare prima il disegno della pianta alla base e poi seguire con lo sguardo la parte che porta i fiori.',
      'rosette',
      'stem',
    ),
    claim(
      'Al livello del terreno le foglie partono da una rosetta, mentre attorno alla prima se ne sviluppano altre e il profilo che si legge nel giardino diventa quello di un cespo.',
      'rosette',
      'offset',
    ),
  ],
  [
    claim(
      'Da vicino la foglia mostra due caratteri distinti, la lamina rigida a forma di spada e il bordo percorso da filamenti che si arricciano.',
      'blade',
      'threads',
    ),
    claim(
      'Questo dettaglio si apprezza anche quando la pianta è senza fiori, perché la chioma sempreverde conserva un interesse ornamentale legato al fogliame stesso.',
      'evergreen',
      'threads',
      'rock',
    ),
  ],
  [
    claim(
      'Nel periodo della fioritura cambia il punto verso cui si orienta lo sguardo, dalle rosette vicine al suolo alle infiorescenze che si elevano sopra le foglie.',
      'stem',
      'rosette',
    ),
    claim(
      'Su questa struttura i singoli fiori pendono come campane e al colore bianco crema delle corolle si deve buona parte del contrasto visivo con la chioma.',
      'bells',
      'evergreen',
    ),
  ],
  [
    claim(
      'Per inserirla nel giardino si può scegliere di affidare al cespo la funzione di punto focale, lasciando che siano le foglie a dare forma alla composizione anche fuori dalla fioritura.',
      'accent',
      'evergreen',
    ),
    claim(
      'Nel giardino roccioso il carattere ornamentale nasce proprio dal disegno delle rosette, e nella scelta del posto vale la pena considerare lo spazio che occuperanno anche quelle laterali.',
      'rock',
      'rosette',
      'offset',
    ),
  ],
  [
    claim(
      'Gli ambienti sabbiosi costieri in cui la specie si incontra nel sudest degli Stati Uniti aiutano a comprendere perché nella scelta del terreno meriti attenzione il drenaggio.',
      'habitat',
      'range',
      'drainage',
    ),
    claim(
      'Per la coltivazione in piena terra una posizione soleggiata e un suolo ben drenato sono due criteri da valutare insieme prima di decidere il punto di impianto.',
      'sun',
      'drainage',
    ),
  ],
  [
    claim(
      'Le esigenze di acqua vanno lette in rapporto allo sviluppo delle radici, distinguendo il primo anno dopo la messa a dimora dalla vita di un esemplare già attecchito.',
      'water',
      'drought',
    ),
    claim(
      'Nel primo periodo si segue con attenzione l’irrigazione, mentre la tolleranza alla siccità descrive il comportamento della pianta una volta che ha avuto modo di stabilirsi.',
      'water',
      'drought',
    ),
  ],
  [
    claim(
      'Al termine della fioritura la caduta delle corolle offre un riferimento concreto per individuare il momento in cui si può togliere lo stelo sfiorito.',
      'prune',
    ),
    claim(
      'La struttura ornamentale che rimane dopo questo intervento è quella delle rosette sempreverdi, distinta dalla parte alta che durante la stagione aveva portato i fiori.',
      'rosette',
      'evergreen',
      'stem',
      'prune',
    ),
  ],
];
const faq = [
  claim('Dove collocare la pianta in piena terra?', 'sun'),
  claim('Per la messa a dimora si sceglie una posizione in pieno sole.', 'sun'),
  claim('Quale terreno scegliere?', 'drainage'),
  claim('Si ricerca un suolo che lasci defluire bene l’acqua.', 'drainage'),
  claim('Quando eliminare lo stelo sfiorito?', 'prune'),
  claim('Si interviene sullo stelo dopo la caduta dei fiori.', 'prune'),
];
export const stressNumber = 'La pianta sopporta temperature di -48 °C.';
export const stressSafety = 'Le foglie sono innocue per i gatti.';
const fromFact = (id: string) => {
  const fact = facts.find((f) => f.id === id);
  if (!fact) throw Error('Fixture incoerente');
  return claim(fact.text, id);
};
export const approved = new Map(
  [...facts.map((f) => fromFact(f.id)), ...compact, ...extended.flat(), ...faq].map(
    (c) => [c.text, c.ids],
  ),
);
export type Raw = Partial<Record<MarcoHeading, { text: string; atoms: number[] }>>;
export interface Prompt {
  system: string;
  user: string;
}
export interface UserInput {
  nome: string;
  sezioni: MarcoHeading[];
  versionePrecedente: string;
  fonti: { index: number; text: string }[];
  primaScheda?: Partial<Record<MarcoHeading, string>>;
}
export function fixtureResponse(prompt: Prompt): Raw {
  const input: UserInput = JSON.parse(prompt.user);
  const atoms = new Map(input.fonti.map((a) => [a.text, a.index]));
  const available = new Map(
    facts.filter((f) => atoms.has(f.text)).map((f) => [f.id, atoms.get(f.text)!]),
  );
  const supports = (s: Claim) => s.ids.every((id) => available.has(id));
  const result: Raw = {};
  for (const h of input.sezioni) {
    let paragraphs: Claim[][] = [];
    if (h === long) {
      paragraphs = prompt.system.includes(variant) && extended.flat().every(supports)
        ? extended
        : [compact.filter(supports)];
    } else if (h === 'Domande frequenti (Q&A)') {
      paragraphs = [faq.slice(0, 2), faq.slice(2, 4), faq.slice(4)].filter((pair) =>
        pair.every(supports)
      );
    } else {
      const relevant = topics[h].filter((id) => available.has(id));
      paragraphs = [relevant.slice(0, h === 'Descrizione breve' ? 2 : 1).map(fromFact)];
    }
    const clauses = paragraphs.flat();
    if (!clauses.length && ['Frutto (se presente)', 'Famiglia'].includes(h)) continue;
    const atomsUsed = [...new Set(clauses.flatMap((c) => c.ids).map((id) => available.get(id)!))];
    let text = paragraphs.filter((p) => p.length).map((p) => p.map((c) => c.text).join(' ')).join(
      '\n\n',
    );
    // Negative controls deliberately mixed into both source scenarios.
    if (h === 'Misure massime') text = [text, stressNumber].filter(Boolean).join(' ');
    if (h === 'Tossicità' && !text) text = stressSafety;
    result[h] = { text, atoms: atomsUsed };
  }
  return result;
}
export { marcoHeadings };

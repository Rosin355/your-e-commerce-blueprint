import { strict as assert } from 'node:assert';
import { test, before } from 'node:test';
import { JSDOM } from 'jsdom';
import type { projectPdpEditorial } from '../../src/components/storefront/pdpEditorial';

let project: typeof projectPdpEditorial;
before(async () => {
  const { window } = new JSDOM('', { url: 'https://example.test/' });
  Object.assign(globalThis, { window, document: window.document, Node: window.Node, Element: window.Element });
  // DOMPurify binds to window on import.
  project = (await import('../../src/components/storefront/pdpEditorial')).projectPdpEditorial;
});

const multi = (value: string) => ({ type: 'multi_line_text_field', value });
const attributes = (rows: {key: string, value: string}[]) => ({ type: 'json', value: JSON.stringify(rows) });
const section = (key: string, ...lines: string[]) =>
  '<p><strong>' + key + '</strong></p>' + lines.map(line => '<p>' + line + '</p>').join('');

test('four copies of dimensions and three of temperature collapse into the two specs', () => {
  const size = { key: 'Misure massime', value: 'Altezza: 50 cm\nLarghezza: 90 cm' };
  const temp = { key: 'Temperature', value: 'Fino a -10 °C' };
  const result = project({
    descriptionHtml: '<p>Introduzione</p>' + section(size.key, ...size.value.split('\n')) + section(temp.key, temp.value),
    plantKnowledge: multi('Misure massime: ' + size.value + '\nTemperature: ' + temp.value + '\nNota distinta'),
    specialBullets: multi('Misure massime: Altezza: 50 cm Larghezza: 90 cm'),
    productAttributes: attributes([size, temp]),
  });
  assert.equal(result.descriptionHtml, '<p>Introduzione</p>');
  assert.deepEqual(result.attributes, [size, temp]);
  assert.deepEqual(result.knowledge, ['Nota distinta']);
  assert.deepEqual(result.special, []);
});

test('different temperatures, extra paragraphs and links survive', () => {
  const html = section('Temperature', 'Fino a -10 °C') + section('Famiglia', 'A', 'Altri dettagli') +
    section('Origine', '<a href="/espandi">Europa</a>');
  const result = project({
    descriptionHtml: html,
    productAttributes: attributes([{key:'Temperature', value:'Fino a 10 °C'}, {key:'Famiglia', value:'A'}, {key:'Origine', value:'Europa'}]),
    plantKnowledge: multi('Temperature: Fino a -10 °C in piena terra'),
  });
  assert.match(result.descriptionHtml, /-10 °C/);
  assert.match(result.descriptionHtml, /Altri dettagli/);
  assert.match(result.descriptionHtml, /href="\/espandi"/);
  assert.equal(result.knowledge.length, 1);
});

test('without specs, preserve the original section and all unique care instructions', () => {
  const result = project({
    descriptionHtml: section('Cura e manutenzione', 'Testo A') + section('Origine e habitat', 'Testo B') +
      section('Misure massime', '50 cm'),
    careInfo: multi('Testo A'), originsHabitat: multi('Testo B'),
    careGuide: multi('Cura e manutenzione: Testo A\nIrrigazione: Testo C'),
    specialBullets: multi('Misure massime: 50 cm\nTesto D'),
    keyBenefits: multi('Testo D\nTesto E'),
  });
  assert.match(result.descriptionHtml, /50 cm/);
  assert.deepEqual(result.care, ['Irrigazione: Testo C']);
  assert.deepEqual(result.origins, []);
  assert.equal(result.showMaintenance, false);
  assert.deepEqual(result.special, ['Testo D']);
  assert.deepEqual(result.benefits, ['Testo E']);
});

test('legacy care and origins remain accessible with no description', () => {
  const result = project({ careInfo: multi('Nota'), originsHabitat: multi('Habitat'), productAttributes: multi('invalid') });
  assert.equal(result.hadHtml, false);
  assert.equal(result.showMaintenance, true);
  assert.deepEqual(result.origins, ['Habitat']);
});

test('all-spec HTML must not reappear via the plain text fallback', () => {
  const result = project({ descriptionHtml: section('Famiglia','A'), productAttributes: attributes([{key:'Famiglia',value:'A'}]) });
  assert.equal(result.descriptionHtml, '');
  assert.equal(result.hadHtml, true);
});

test('split literal paragraph breaks as text without reviving untrusted markup', () => {
  const result = project({ descriptionHtml: '<p>Uno\\n\\nDue &lt;img src=x&gt;</p><script>bad()</script><a href="javascript:bad()">Resta</a>' });
  assert.match(result.descriptionHtml, /<p>Uno<\/p><p>Due &lt;img src=x&gt;<\/p>/);
  assert.doesNotMatch(result.descriptionHtml, /<img|script|bad\(\)/);
  assert.match(result.descriptionHtml, /Resta/);
});

test('structured facts and unique disclosures survive without any HTML', () => {
  const result = project({
    productAttributes: attributes([{key:'Famiglia', value:'A'}]),
    plantKnowledge: multi('Famiglia: A\nNota distinta'),
    keyFeatures: multi('Famiglia: A\nSeconda nota'),
  });
  assert.deepEqual(result.attributes, [{key:'Famiglia', value:'A'}]);
  assert.deepEqual(result.knowledge, ['Nota distinta']);
  assert.deepEqual(result.features, ['Seconda nota']);
});

test('different multiline width must not be hidden even if the height is identical', () => {
  const value = 'Misure massime: Altezza: 50 cm\nLarghezza: 90 cm';
  const result = project({
    descriptionHtml: section('Misure massime', 'Altezza: 50 cm', 'Larghezza: 95 cm'),
    plantKnowledge: multi(value),
  });
  assert.deepEqual(result.knowledge, value.split('\n'));
  assert.match(result.descriptionHtml, /95 cm/);
});

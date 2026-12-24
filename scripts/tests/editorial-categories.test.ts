import assert from 'node:assert/strict';
import test from 'node:test';
import { categoryChanges, matchCategories, toggleCategory } from '../../src/adminv2/lib/editorialCategories';

const list = [
  { id: 'c1', title: 'Alberi', handle: 'alberi' },
  { id: 'c2', title: 'Alberi da frutto', handle: 'alberi-da-frutto' },
  { id: 'c3', title: 'Piante da siepe', handle: 'piante-da-siepe' },
  { id: 'c4', title: 'Rosé e profumate', handle: 'rose-profumate' },
];

test('caricamento: caselle precompilate dalle sole categorie ammesse, altre associazioni contate e mai inviate', () => {
  const r = categoryChanges(list, ['c2', 'logistica-a', 'automatica'], ['c2', 'logistica-a', 'automatica']);
  assert.deepEqual(r.selected.map((c) => c.id), ['c2']);
  assert.deepEqual(r.ids, ['c2']);
  assert.equal(r.preserved, 2);
  assert.deepEqual([r.added, r.removed], [[], []]);
});

test('aggiunta e rimozione: riepilogo esatto e invio dei soli ID dell’elenco verificato', () => {
  let chosen = ['c2', 'logistica-a'];
  chosen = toggleCategory(chosen, 'c1', true);
  chosen = toggleCategory(chosen, 'c1', true);
  chosen = toggleCategory(chosen, 'c2', false);
  const r = categoryChanges(list, ['c2', 'logistica-a'], [...chosen, 'sconosciuta']);
  assert.deepEqual(r.added.map((c) => c.title), ['Alberi']);
  assert.deepEqual(r.removed.map((c) => c.title), ['Alberi da frutto']);
  assert.deepEqual(r.ids, ['c1']);
  assert.equal(r.preserved, 1);
});

test('annulla: tornare alla selezione letta non lascia differenze', () => {
  const r = categoryChanges(list, ['c1', 'c3'], toggleCategory(toggleCategory(['c1', 'c3'], 'c3', false), 'c3', true));
  assert.equal(r.added.length + r.removed.length, 0);
});

test('ricerca: titolo o handle, senza distinguere maiuscole e accenti; la ricerca non cambia la selezione', () => {
  assert.deepEqual(matchCategories(list, ' FRUTTO ').map((c) => c.id), ['c2']);
  assert.deepEqual(matchCategories(list, 'rose').map((c) => c.id), ['c4']);
  assert.deepEqual(matchCategories(list, 'siepe').map((c) => c.id), ['c3']);
  assert.equal(matchCategories(list, '').length, 4);
  assert.equal(matchCategories(list, 'zzz').length, 0);
});

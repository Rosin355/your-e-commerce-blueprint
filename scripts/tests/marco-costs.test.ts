import assert from 'node:assert/strict';
import test from 'node:test';
import { costCsv, costNotice } from '../../src/adminv2/lib/marcoCosts';
test('soglie inclusive sui soli euro documentati e segnalazione stima incompleta', () => {
  const msg = (n: number, u = 0) => costNotice({ calls: 10, known_eur: n, unknown: u });
  assert.equal(msg(39.99), '');
  assert.match(msg(40), /40 €/);
  assert.match(msg(50), /50 €/);
  assert.match(msg(80, 1), /Monitoraggio.*parziale/);
  assert.match(msg(0, 2), /sconosciuto/);
});
test('CSV distingue stima zero, token sconosciuti e costo effettivo indisponibile', () => {
  const csv = costCsv([{
    operator: 'Marco',
    reserved_at: '2026-12-04',
    model: '=x',
    operation: 'rewrite',
    botanical: true,
    sent: true,
    input_tokens: null,
    output_tokens: 0,
    estimate_eur: 0,
    request_id: 'fixture',
  }]);
  assert.match(csv, /"'=x"/);
  assert.match(csv, /"1";"";"0";"0";"";"fixture"/);
});

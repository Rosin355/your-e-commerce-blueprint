import { test } from "node:test";
import assert from "node:assert/strict";
import { parseArchiveCsv } from "../../src/adminv2/lib/wooArchiveCsv";

test("CSV minimizzato: aggregati corretti e solo 5 campi", () => {
  const b = parseArchiveCsv("\uFEFFwoo_id,first_name,last_name,email,purchases\n2,\"B, x\",C,b@x.it,0\n1,A,D,a@x.it,3\n");
  assert.deepEqual([b.customers, b.buyers, b.purchases], [2, 1, 3]);
  assert.equal(b.rows[0].woo_id, 1);
  assert.equal(b.rows[1].first_name, "B, x");
});
test("CSV originale: colonne extra scartate", () => {
  const b = parseArchiveCsv("ID;Email;First Name;Last Name;Orders;Phone\n5;e@x.it;E;F;2;333\n");
  assert.deepEqual(Object.keys(b.rows[0]).sort(), ["email", "first_name", "last_name", "purchases", "woo_id"]);
});
test("Duplicati e email non valide rifiutati", () => {
  assert.throws(() => parseArchiveCsv("woo_id,first_name,last_name,email,purchases\n1,A,B,a@x.it,0\n1,A,B,a@x.it,0\n"));
  assert.throws(() => parseArchiveCsv("woo_id,first_name,last_name,email,purchases\n1,A,B,nope,0\n"));
});

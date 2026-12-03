import assert from "node:assert/strict";
import {
  type Arm,
  facts,
  marcoHeadings,
  mockEnvelope,
  plan,
} from "./contract.ts";
import { attempt } from "./pair.ts";
import { fixtureResponse, long } from "./responses.ts";

// Select only a frozen request in this test module. The only transport is local.
async function preview(arm: Arm, extra?: Record<string, unknown>) {
  const { bodies } = await plan();
  let bytes = 0;
  const result = await attempt(bodies[arm], "fixture", async (body) => {
    const [system, user] = JSON.parse(body).messages;
    const sections = fixtureResponse({
      system: system.content,
      user: user.content,
    });
    const envelope = mockEnvelope({ ...sections, ...extra });
    const args = envelope.choices[0].message.tool_calls[0].function.arguments;
    bytes = new TextEncoder().encode(args).length;
    return Response.json(envelope);
  });
  return { result, bytes };
}

Deno.test("Fase 4: selezione B/C solo nel test, contratto congelato e costo strutturale della risposta", async () => {
  const { manifest } = await plan();
  assert.equal(
    manifest.C,
    "c6314b36572aeb3fedd029a5d0990980aa22dd791b1de884235d224034fa6457",
  );
  assert.equal(
    manifest.B,
    "2fd61826c7753e0e25180b4058b4ea584101012a89d019c84c64b6d1f34df62a",
  );
  for (const arm of ["B", "C"] as const) {
    const { result, bytes } = await preview(arm);
    assert.equal(result.status, "OK");
    assert.deepEqual(result.sections.map((s) => s.heading), marcoHeadings);
    for (const section of result.sections) {
      assert.ok(section.kept && section.citedFactIds.length > 0);
      assert.ok(
        section.citedFactIds.every((id) => facts.some((f) => f.id === id)),
      );
    }
    const description = result.sections.find((s) => s.heading === long)!;
    assert.equal(result.receipt.outputTokens, null);
    console.log(arm, {
      bytesJSON: bytes,
      paroleLunga: description.keptWords,
      paroleTotaliGrezze: result.totals?.rawWords,
    });
  }
});

Deno.test("Fase 4: ciascun campo protetto estraneo alle venti sezioni invalida tutta la proposta C", async () => {
  for (
    const field of [
      "sku",
      "price",
      "inventory_quantity",
      "variants",
      "seo",
      "seo_title",
      "seo_description",
      "product_id",
      "status",
    ]
  ) {
    const { result } = await preview("C", { [field]: "valore sintetico" });
    assert.equal(result.status, "INVALID_PROPOSAL", field);
    assert.equal(result.sections.length, 0);
  }
});

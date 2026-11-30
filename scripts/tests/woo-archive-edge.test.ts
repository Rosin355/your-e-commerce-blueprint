import { archiveHandler } from "../../supabase/functions/woo-customer-archive/handler.ts";
import { assertEquals } from "jsr:@std/assert";

const base = "https://iekwvvihjwghosqdxrdi.supabase.co";
const route = base + "/functions/v1/woo-customer-archive";
const actor = "00000000-0000-4000-8000-000000000001";
const environment: Record<string, string> = {
  SUPABASE_URL: base,
  SUPABASE_SERVICE_ROLE_KEY: "fixture-service",
  SUPABASE_ANON_KEY: "fixture-anon",
};
const claims = {
  sub: actor,
  role: "authenticated",
  exp: Math.floor(Date.now() / 1000) + 60,
  session_id: actor,
};
const user = {
  id: actor,
  role: "authenticated",
  email_confirmed_at: "2026-01-01",
  is_anonymous: false,
};
const bearer = (c: unknown) =>
  "Bearer header." + btoa(JSON.stringify(c)) + ".signed";
function req(
  url: string,
  auth: string,
  data: string,
  headers: Record<string, string> = {},
) {
  return new Request(url, {
    method: "POST",
    headers: {
      Authorization: auth,
      "Content-Type": "application/json",
      ...headers,
    },
    body: data,
  });
}
Deno.test("Archivio Edge: identità Auth corrente e attore server per l'RPC", async () => {
  for (
    const [authUser, token, authStatus, expected] of [
      [user, claims, 200, 200],
      [user, claims, 401, 401],
      [{ ...user, is_anonymous: true }, claims, 200, 403],
      [{ ...user, email_confirmed_at: null }, claims, 200, 403],
      [{ ...user, banned_until: "2099-01-01" }, claims, 200, 403],
      [user, { ...claims, exp: 1 }, 200, 403],
      [user, { ...claims, session_id: "" }, 200, 403],
      [user, { ...claims, sub: "other" }, 200, 403],
      [user, { ...claims, role: "service_role" }, 200, 403],
    ] as const
  ) {
    let reads = 0;
    const handler = archiveHandler((k) => environment[k], async (url, init) => {
      if (String(url).endsWith("/auth/v1/user")) {
        assertEquals(
          new Headers(init?.headers).get("Authorization"),
          bearer(token),
        );
        return Response.json(authUser, { status: authStatus });
      }
      if (String(url).endsWith("/woo_archive_audit_committed")) {
        assertEquals(JSON.parse(String(init?.body)), {
          p_actor: actor,
          p_id: "1",
        });
        return Response.json(true);
      }
      reads++;
      assertEquals(String(url), base + "/rest/v1/rpc/woo_archive_read");
      assertEquals(JSON.parse(String(init?.body)), {
        p_actor: actor,
        p_action: "list",
      });
      assertEquals(new Headers(init?.headers).get("Prefer"), "tx=commit");
      return Response.json({ audit_id: "1", data: { rows: [] } });
    });
    const res = await handler(req(route, bearer(token), '{"p_action":"list"}'));
    assertEquals(res.status, expected);
    assertEquals(res.headers.get("cache-control"), "private, no-store");
    assertEquals(reads, expected === 200 ? 1 : 0);
  }
});
Deno.test("Archivio Edge: parametri attore e operazioni tecniche esclusi dal portale", async () => {
  let rpc = 0;
  const handler = archiveHandler((k) => environment[k], async (url) => {
    if (!String(url).endsWith("/auth/v1/user")) rpc++;
    return Response.json(user);
  });
  for (
    const args of [
      { p_action: "list", p_actor: actor },
      { p_action: "import" },
      { p_action: "rollback" },
    ]
  ) {
    assertEquals(
      (await handler(req(route, bearer(claims), JSON.stringify(args)))).status,
      400,
    );
  }
  assertEquals(rpc, 0);
});
Deno.test("Archivio Edge: nessuna anagrafica se il journal non è committato", async () => {
  const handler = archiveHandler((k) => environment[k], async (url) => {
    if (String(url).endsWith("/auth/v1/user")) return Response.json(user);
    if (String(url).endsWith("/woo_archive_read")) {
      return Response.json({ audit_id: "2", data: "PRIVATE_FIXTURE" });
    }
    return Response.json(false);
  });
  const response = await handler(
    req(route, bearer(claims), '{"p_action":"list"}'),
  );
  assertEquals(response.status, 503);
  assertEquals(await response.json(), null);
});
async function hex(value: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(
    new Uint8Array(bytes),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
Deno.test("Archivio Edge: ticket, origine, scadenza, operazione e impronta autorizzano un solo lotto", async () => {
  const key = "a".repeat(64),
    payload = '[{"woo_id":1,"email":"fixture@example.invalid"}]';
  const config = {
    reference: "fixture",
    operation: "import",
    expires_at: new Date(Date.now() + 60000).toISOString(),
    token_sha256: await hex(key),
    payload_sha256: await hex(payload),
    payload_bytes: payload.length,
  };
  let writes = 0;
  const create = (cfg: unknown) =>
    archiveHandler(
      (k) =>
        k === "WOO_ARCHIVE_TRANSFER" ? JSON.stringify(cfg) : environment[k],
      async (url, init) => {
        if (String(url).endsWith("/woo_archive_transfer_status")) {
          return Response.json(true);
        }
        writes++;
        assertEquals(String(url), base + "/rest/v1/rpc/woo_archive_transfer");
        assertEquals(JSON.parse(String(init?.body)), {
          p_customers: 5450,
          p_buyers: 857,
          p_purchases: 952,
          p_reference: "fixture",
          p_operation: "import",
          p_payload: payload,
        });
        return Response.json({ outcome: "imported", customers: 5450 });
      },
    );
  const u = route + "/transfer/import";
  for (
    const [cfg, request] of [
      [null, req(u, "Bearer " + key, payload)],
      [{ ...config, operation: "probe" }, req(u, "Bearer " + key, payload)],
      [
        config,
        req(u, "Bearer " + key, payload, { Origin: "https://example.invalid" }),
      ],
      [config, req(u, bearer(claims), payload)],
      [config, req(u, "Bearer " + key, "[]")],
      [config, req(route + "/transfer/rollback", "Bearer " + key, payload)],
      [
        { ...config, expires_at: new Date(0).toISOString() },
        req(u, "Bearer " + key, payload),
      ],
    ] as const
  ) assertEquals((await create(cfg)(request)).status, 403);
  const probe = await create({ ...config, operation: "probe" })(
    req(
      route + "/transfer/probe",
      "Bearer " + key,
      '"woo-archive-probe-v1"'.padEnd(payload.length),
    ),
  );
  assertEquals(await probe.json(), { outcome: "reachable" });
  assertEquals(writes, 0);
  const receipt = await create(config)(req(u, "Bearer " + key, payload));
  assertEquals(receipt.status, 200);
  assertEquals(receipt.headers.get("access-control-allow-origin"), null);
  assertEquals(writes, 1);
});

Deno.test("Import titolare: diniego non titolare e lotto validato", async () => {
  const { parseOwnerBatch } = await import("../../supabase/functions/woo-customer-archive/handler.ts");
  const row = { woo_id: 1, first_name: "A", last_name: "B", email: "a@x.it", purchases: 2 };
  assertEquals(parseOwnerBatch(JSON.stringify({ customers: 1, buyers: 1, purchases: 2, rows: [row] }))?.customers, 1);
  assertEquals(parseOwnerBatch(JSON.stringify({ customers: 1, buyers: 0, purchases: 2, rows: [row] })), null);
  assertEquals(parseOwnerBatch(JSON.stringify({ customers: 1, buyers: 1, purchases: 2, rows: [{ ...row, phone: "1" }] })), null);
  assertEquals(parseOwnerBatch(JSON.stringify({ customers: 2, buyers: 2, purchases: 4, rows: [row, row] })), null);
  const calls: string[] = [];
  for (const owner of [false, true]) {
    const handler = archiveHandler((k) => environment[k], async (url) => {
      const u = String(url);
      calls.push(u.split("/").pop()!);
      if (u.endsWith("/auth/v1/user")) return Response.json(user);
      if (u.endsWith("woo_archive_owner_can_import")) return Response.json(owner);
      if (u.endsWith("woo_archive_owner_import")) return Response.json({ outcome: "imported", customers: 1 });
      if (u.endsWith("woo_archive_transfer_status")) return Response.json(true);
      return new Response(null, { status: 500 });
    });
    const res = await handler(req(route + "/owner-import", bearer(claims), JSON.stringify({ customers: 1, buyers: 1, purchases: 2, rows: [row] })));
    assertEquals(res.status, owner ? 200 : 403);
    await res.body?.cancel();
  }
  assertEquals(calls.filter((c) => c === "woo_archive_owner_import").length, 1);
  const anon = await archiveHandler((k) => environment[k], fetch)(req(route + "/owner-import", "", "{}"));
  assertEquals(anon.status, 401);
});

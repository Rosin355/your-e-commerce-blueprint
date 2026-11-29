import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

type Environment = (name: string) => string | undefined;
const PROJECT = "https://iekwvvihjwghosqdxrdi.supabase.co";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const cors = {
  ...corsHeaders,
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info, x-supabase-api-version, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function answer(data: unknown, status: number, browser: boolean) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store", ...(browser ? cors : {}) },
  });
}

async function limited(request: Request, maximum: number) {
  if (
    Number(request.headers.get("content-length")) > maximum || !request.body
  ) throw Error();
  const reader = request.body.getReader();
  const bytes = new Uint8Array(maximum);
  let used = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (used + value.length > maximum) {
        await reader.cancel();
        throw Error();
      }
      bytes.set(value, used);
      used += value.length;
    }
    return bytes.subarray(0, used);
  } finally {
    reader.releaseLock();
  }
}

async function sha(bytes: Uint8Array<ArrayBuffer>) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

export function archiveHandler(env: Environment, send: typeof fetch) {
  return async (request: Request) => {
    const path = new URL(request.url).pathname;
    const transfer =
      /\/woo-customer-archive\/transfer\/(import|rollback|probe)$/.exec(path);
    const browser = /\/woo-customer-archive\/?$/.test(path);
    if (!transfer && !browser) return answer(null, 404, false);
    if (browser && request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }
    if (request.method !== "POST") return answer(null, 405, browser);
    if (transfer && request.headers.has("origin")) {
      return answer(null, 403, false);
    }
    const auth = request.headers.get("authorization") ?? "";
    if (!auth.startsWith("Bearer ")) return answer(null, 401, browser);
    if (
      request.headers.get("content-type")?.split(";")[0] !== "application/json"
    ) return answer(null, 415, browser);
    const base = env("SUPABASE_URL")?.replace(/\/$/, "");
    const service = env("SUPABASE_SERVICE_ROLE_KEY");
    if (base !== PROJECT || !service) return answer(null, 503, browser);
    const rpc = async (name: string, body: unknown) => {
      const resp = await send(base + "/rest/v1/rpc/" + name, {
        method: "POST",
        redirect: "error",
        headers: {
          apikey: service,
          Authorization: "Bearer " + service,
          "Content-Type": "application/json",
          Prefer: "tx=commit",
        },
        body: JSON.stringify(body),
      });
      if (!resp.ok) throw Error("rpc");
      return resp.json();
    };
    try {
      if (transfer) {
        const config = JSON.parse(env("WOO_ARCHIVE_TRANSFER") || "null");
        const remaining = Date.parse(config?.expires_at) - Date.now();
        if (
          !config || !Number.isFinite(remaining) || remaining <= 0 ||
          remaining > 31 * 60_000 ||
          (!["probe", "import", "rollback"].includes(config.operation) ||
            (transfer[1] !== "probe" && config.operation !== transfer[1])) ||
          !/^[A-Za-z0-9_-]{1,64}$/.test(config.reference ?? "") ||
          !/^Bearer [a-f0-9]{64}$/.test(auth) ||
          await sha(new TextEncoder().encode(auth.slice(7))) !==
            config.token_sha256
        ) return answer(null, 403, false);
        const scope = config.scope === undefined
          ? { customers: 5450, buyers: 857, purchases: 952 }
          : config.scope;
        if (
          !scope ||
          ![scope.customers, scope.buyers, scope.purchases].every(
            Number.isInteger,
          ) ||
          scope.customers < 1 || scope.customers > 5450 || scope.buyers < 0 ||
          scope.buyers > 857 ||
          scope.buyers > scope.customers ||
          scope.customers - scope.buyers > 4593 ||
          scope.purchases < scope.buyers || scope.purchases > 952
        ) return answer(null, 403, false);
        const contract = {
          p_customers: scope.customers,
          p_buyers: scope.buyers,
          p_purchases: scope.purchases,
        };
        const bytes = await limited(request, 2097152);
        if (
          !Number.isInteger(config.payload_bytes) ||
          bytes.length !== config.payload_bytes
        ) return answer(null, 403, false);
        if (transfer[1] === "probe") {
          const marker = new TextDecoder().decode(bytes);
          if (marker.trimEnd() !== '"woo-archive-probe-v1"') {
            return answer(null, 400, false);
          }
          const reached = await rpc("woo_archive_transfer_status", {
            p_operation: "probe",
            p_value: marker,
            p_bytes: bytes.length,
          });
          return reached === true
            ? answer({ outcome: "reachable" }, 200, false)
            : answer(null, 503, false);
        }
        if (await sha(bytes) !== config.payload_sha256) {
          return answer(null, 403, false);
        }
        const receipt = await rpc("woo_archive_transfer", {
          p_operation: config.operation,
          ...contract,
          p_reference: config.reference,
          p_payload: new TextDecoder("utf-8", { fatal: true }).decode(bytes),
        });
        const withdrawn = config.operation === "rollback";
        if (
          !(withdrawn
            ? receipt?.outcome === "withdrawn"
            : ["imported", "reconciled"].includes(receipt?.outcome)) ||
          receipt.customers !== (withdrawn ? 0 : scope.customers)
        ) return answer(null, 503, false);
        if (
          await rpc("woo_archive_transfer_status", {
            p_operation: config.operation,
            ...contract,
            p_value: config.payload_sha256,
            p_bytes: bytes.length,
          }) !== true
        ) return answer(null, 503, false);
        return answer(
          { outcome: receipt.outcome, customers: receipt.customers },
          200,
          false,
        );
      }
      const anonKey = env("SUPABASE_ANON_KEY");
      if (!anonKey) return answer(null, 503, true);
      // Auth verifica firma e identità corrente. Richiediamo anche un JWT personale con session_id.
      const identity = await send(base + "/auth/v1/user", {
        headers: { apikey: anonKey, Authorization: auth },
        redirect: "error",
      });
      if (!identity.ok) {
        return answer(null, identity.status >= 500 ? 503 : 401, true);
      }
      const user = await identity.json();
      const parts = auth.slice(7).split(".");
      if (parts.length !== 3) return answer(null, 401, true);
      const claims = JSON.parse(
        atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")),
      );
      if (
        !uuid.test(user.id) || user.id !== claims.sub ||
        !uuid.test(claims.session_id) ||
        claims.session_id === "00000000-0000-0000-0000-000000000000" ||
        claims.role !== "authenticated" ||
        !Number.isFinite(claims.exp) || claims.exp <= Date.now() / 1000 ||
        claims.is_anonymous === true ||
        user.role !== "authenticated" || user.is_anonymous ||
        !user.email_confirmed_at || user.deleted_at ||
        (user.banned_until && Date.parse(user.banned_until) > Date.now())
      ) return answer(null, 403, true);
      const args = JSON.parse(
        new TextDecoder().decode(await limited(request, 4096)),
      );
      const fields = [
        "p_action",
        "p_query",
        "p_filter",
        "p_marketing",
        "p_page",
        "p_id",
        "p_purpose",
      ];
      if (
        !args || typeof args !== "object" ||
        Object.keys(args).some((k) => !fields.includes(k))
      ) return answer(null, 400, true);
      if (args.p_action === "access") {
        return answer(
          (await rpc("woo_archive_access", { p_actor: user.id })) === true,
          200,
          true,
        );
      }
      if (!["list", "detail", "export"].includes(args.p_action)) {
        return answer(null, 400, true);
      }
      const receipt = await rpc("woo_archive_read", {
        ...args,
        p_actor: user.id,
      });
      if (
        typeof receipt?.audit_id !== "string" ||
        !/^[1-9][0-9]*$/.test(receipt.audit_id) ||
        await rpc("woo_archive_audit_committed", {
            p_actor: user.id,
            p_id: receipt.audit_id,
          }) !== true
      ) return answer(null, 503, true);
      return answer(receipt.data, 200, true);
    } catch (error) {
      return answer(
        null,
        error instanceof Error && error.message === "rpc" ? 403 : 400,
        browser,
      );
    }
  };
}

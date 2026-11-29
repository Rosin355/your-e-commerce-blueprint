// Bridge offline: esegue il vero handler, sostituisce solo PostgREST con il cluster effimero del test.
import { archiveHandler } from "../../supabase/functions/woo-customer-archive/handler.ts";
const url = "https://iekwvvihjwghosqdxrdi.supabase.co";
const configFile = Deno.args[0];
const fixtureEnv = (key: string) =>
  ({
    SUPABASE_URL: url,
    SUPABASE_SERVICE_ROLE_KEY: "fixture-only",
    WOO_ARCHIVE_TRANSFER: Deno.readTextFileSync(configFile),
  })[key];
const handler = archiveHandler(fixtureEnv, async (target, options) => {
  const body = JSON.parse(String(options?.body));
  const literal = (s: string) => "'" + s.replaceAll("'", "''") + "'";
  const scope = body.p_customers === undefined
    ? []
    : [body.p_customers, body.p_buyers, body.p_purchases].map(String);
  let sql: string;
  if (String(target) === url + "/rest/v1/rpc/woo_archive_transfer_status") {
    sql = "select to_json(public.woo_archive_transfer_status(" +
      [body.p_operation, body.p_value, String(body.p_bytes), ...scope].map(
        literal,
      ).join(
        ",",
      ) + "))";
  } else if (String(target) === url + "/rest/v1/rpc/woo_archive_transfer") {
    sql = "select public.woo_archive_transfer(" +
      [body.p_operation, body.p_payload, body.p_reference, ...scope].map(
        literal,
      ).join(
        ",",
      ) + ")";
  } else {
    throw Error("Provider estraneo alla fixture");
  }
  const child = new Deno.Command("psql", {
    args: ["-XAtq", "-v", "ON_ERROR_STOP=1"],
    stdin: "piped",
    stdout: "piped",
    stderr: "null",
  }).spawn();
  const writer = child.stdin.getWriter();
  await writer.write(
    new TextEncoder().encode("set role service_role;\n" + sql + ";"),
  );
  await writer.close();
  const result = await child.output();
  return result.success
    ? Response.json(JSON.parse(new TextDecoder().decode(result.stdout)))
    : Response.json(null, { status: 400 });
});
Deno.serve({
  hostname: "127.0.0.1",
  port: 0,
  onListen: ({ port }) => console.log(port),
}, handler);

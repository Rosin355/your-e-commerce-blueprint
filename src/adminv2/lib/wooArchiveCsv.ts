// Parser CSV WooCommerce eseguito solo in memoria nel browser: conserva esclusivamente i 5 campi minimizzati.
export type ArchiveRow = { woo_id: number; first_name: string; last_name: string; email: string; purchases: number };
export type ArchiveBatch = { customers: number; buyers: number; purchases: number; rows: ArchiveRow[] };

const aliases: Record<keyof ArchiveRow, string[]> = {
  woo_id: ["woo_id", "id", "customer_id", "user_id"],
  first_name: ["first_name", "billing_first_name", "nome"],
  last_name: ["last_name", "billing_last_name", "cognome"],
  email: ["email", "user_email", "billing_email", "e_mail"],
  purchases: ["purchases", "orders_count", "order_count", "orders", "ordini"],
};

function records(text: string, delimiter: string) {
  const out: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && field === "") quoted = true;
    else if (c === delimiter) { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((v) => v !== "")) out.push(row);
      row = [];
    } else field += c;
  }
  if (quoted) throw new Error("Virgolette non chiuse nel CSV.");
  row.push(field);
  if (row.some((v) => v !== "")) out.push(row);
  return out;
}

export function parseArchiveCsv(raw: string): ArchiveBatch {
  const text = raw.replace(/^\uFEFF/, "");
  const first = text.slice(0, text.search(/\r?\n|$/));
  const delimiter = (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ";" : ",";
  const [header, ...body] = records(text, delimiter);
  if (!header) throw new Error("File vuoto.");
  const norm = header.map((h) => h.trim().toLowerCase().replace(/[\s-]+/g, "_"));
  const index = {} as Record<keyof ArchiveRow, number>;
  for (const key of Object.keys(aliases) as (keyof ArchiveRow)[]) {
    const at = aliases[key].map((a) => norm.indexOf(a)).find((i) => i >= 0);
    if (at === undefined) throw new Error(`Colonna mancante: ${key}.`);
    index[key] = at;
  }
  const rows: ArchiveRow[] = [];
  const seen = new Set<number>();
  let invalid = 0;
  for (const r of body) {
    const id = Number((r[index.woo_id] ?? "").trim());
    const purchases = Number((r[index.purchases] ?? "0").trim() || "0");
    const email = (r[index.email] ?? "").trim();
    if (!Number.isSafeInteger(id) || id < 1 || seen.has(id) || !Number.isInteger(purchases) || purchases < 0 || !/^[^\s@]+@[^\s@]+$/.test(email) || email.length > 320) { invalid++; continue; }
    seen.add(id);
    rows.push({ woo_id: id, first_name: (r[index.first_name] ?? "").trim().slice(0, 200), last_name: (r[index.last_name] ?? "").trim().slice(0, 200), email, purchases });
  }
  if (invalid) throw new Error(`${invalid} righe non valide o duplicate: correggere il file prima dell'import.`);
  if (!rows.length) throw new Error("Nessuna riga cliente.");
  rows.sort((a, b) => a.woo_id - b.woo_id);
  return { customers: rows.length, buyers: rows.filter((r) => r.purchases > 0).length, purchases: rows.reduce((s, r) => s + r.purchases, 0), rows };
}

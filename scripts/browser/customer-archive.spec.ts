import { expect, test } from "@playwright/test";

import { readFile } from "node:fs/promises";

for (const role of ["admin", "editor"]) {
  test(`Archivio nominativo: ricerca, filtro consenso e CSV per ${role}`, async ({ page }) => {
    await page.addInitScript((staffRole) =>
      localStorage.setItem(
        "sb-127-auth-token",
        JSON.stringify({
          access_token: "synthetic-token",
          refresh_token: "synthetic-refresh",
          token_type: "bearer",
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          user: { id: "test-" + staffRole, aud: "authenticated" },
        }),
      ), role);
    let exported = false;
    let eligible = false;
    const leaks: string[] = [];
    page.on("console", msg => { if (/demo@example.invalid|fixture-consent-8|=Demo Otto/.test(msg.text())) leaks.push("console"); });
    await page.route("**/*", (route) => {
      const u = new URL(route.request().url());
      if (/demo@example.invalid|fixture-consent-8|=Demo Otto/.test(decodeURI(u.href) + (route.request().postData() ?? ""))) leaks.push("rete");
      if (u.hostname !== "127.0.0.1") return route.abort();
      if (u.pathname.endsWith("/product-admin-api")) {
        return route.fulfill({ json: { ok: true, roles: [role] } });
      }
      if (u.pathname.endsWith("/woo_archive_access")) {
        return route.fulfill({ json: true });
      }
      if (u.pathname.endsWith("/woo_archive_read")) {
        const args = route.request().postDataJSON();
        expect(u.search).toBe("");
        if (args.p_action === "detail") {
          return route.fulfill({
            json: {
              id: "8",
              first_name: "Demo",
              last_name: "Otto",
              email: "demo@example.invalid",
              purchases: 2,
              marketing_status: "consented", evidence_source: "consent_record", evidence_ref: "fixture-consent-8", evidence_at: "2025-01-01T00:00:00Z",
            },
          });
        }
        eligible = args.p_marketing === "eligible";
        if (eligible) expect(args.p_query).toBe("Demo");
        if (args.p_action === "export") {
          expect(args.p_purpose).toBe("verifica_newsletter");
          expect(eligible).toBe(true);
          expect(args.p_filter).toBe("with");
          exported = true;
        }
        return route.fulfill({
          json: {
            accounts: 1,
            buyers: 1,
            purchases: 2,
            total: 1,
            rows: [{ id: "8", name: "=Demo Otto", email: "demo@example.invalid", marketing_status: eligible ? "consented" : "unknown", purchases: 2 }],
          },
        });
      }
      if (u.pathname.startsWith("/rest/v1/")) return route.fulfill({ json: [] });
      return route.continue();
    });
    await page.goto("/admin/clienti-storici");
    await expect(page.getByRole("columnheader", {name:"Email storica"})).toBeVisible();
    await expect(page.getByText("Clienti senza acquisti")).toBeVisible();
    await expect(page.getByRole("cell", {name:"Non verificato"})).toBeVisible();
    await page.getByLabel("Nome, cognome, email o ID Woo").fill("Demo");
    await page.getByLabel("Marketing newsletter").selectOption("eligible");
    await page.getByLabel("Acquisti storici").selectOption("with");
    await page.getByRole("button", { name: "Cerca" }).click();
    await expect(page.getByRole("cell",{name:"Consenso verificato"})).toBeVisible();
    await page.getByRole("button", { name: "Apri scheda Woo 8" }).click();
    await expect(page.getByText("Email storica · demo@example.invalid"))
      .toBeVisible();
    await expect(page.getByText(/fixture-consent-8/)).toBeVisible();
    const button = page.getByRole("button", { name: "Esporta 1 risultati" });
    await expect(button).toBeDisabled();
    await page.getByLabel("Motivo dell’esportazione").selectOption(
      "verifica_newsletter",
    );
    const download = page.waitForEvent("download");
    await button.click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("archivio-woocommerce.csv");
    const csv = await readFile((await file.path())!, "utf8");
    expect(csv).toContain("\"'=Demo Otto\"");
    expect(csv).toContain("Consenso verificato");
    expect(exported).toBe(true);
    expect(leaks).toEqual([]);
  });
}

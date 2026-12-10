import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import categories from "../../src/config/navigationCategories.json" with { type: "json" };

const evidence = process.env.NAV_EVIDENCE;
if (evidence) mkdirSync(evidence, { recursive: true });

for (const width of [390, 768, 1280, 1440]) {
  test(`Menu, catalogo, ricerca, carrello e footer a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route("**/*", route => new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort());
    await page.addInitScript(() => {
      const metrics = { lcpMs: 0, cls: 0 };
      Object.assign(window, { navMetrics: metrics });
      new PerformanceObserver(list => { for (const e of list.getEntries()) metrics.lcpMs = Math.round(e.startTime); })
        .observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver(list => { for (const e of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) if (!e.hadRecentInput) metrics.cls += e.value; })
        .observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/contatti");
    const mobile = width < 1280;
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByAltText("Visa")).toHaveCount(1);
    await expect(footer.getByRole("region", { name: "Pagamenti sicuri" }).getByRole("img")).toHaveCount(6);
    await expect(footer.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", /checkout.shopify.com/);
    await expect(footer.getByRole("link", { name: /Termini e condizioni/ })).toHaveCount(0);
    console.log("Laboratorio", width, await page.evaluate(() => Reflect.get(window, "navMetrics")));
    if (evidence) await footer.screenshot({path: evidence + "/footer-" + width + ".png"});
    await page.evaluate(() => window.scrollTo(0, 0));
    if (mobile) await page.getByRole("button", { name: "Apri menu", exact: true }).click();
    for (const group of categories) {
      const trigger = page.getByRole("button", { name: group.label, exact: true });
      await trigger.focus();
      await trigger.press("Enter");
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      const panel = page.locator(mobile ? "#mobile-category-links" : "#storefront-category-panel");
      for (const item of [group, ...group.children]) {
        const isCard = mobile || group.children.length < 4 || item !== group;
        const link = isCard ? panel.getByRole("link").filter({ hasText: item.caption })
          : panel.getByRole("link", { name: group.label, exact: true });
        const target = "fallbackCollectionHandle" in item ? item.fallbackCollectionHandle ?? item.handle : item.handle;
        await expect(link).toHaveAttribute("href", "/collections/" + target);
        await expect(link).toBeVisible();
        if (isCard) {
          await expect(link).toContainText(item.caption);
          await link.scrollIntoViewIfNeeded();
          await expect.poll(() => link.locator("img").evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(416);
        }
      }
      if (group === categories[0] && evidence) {
        await trigger.scrollIntoViewIfNeeded();
        await page.screenshot({path: evidence + "/menu-" + width + ".png"});
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (!mobile) {
      await page.getByRole("button", {name: "Piante da esterno", exact:true}).hover();
      const card = page.locator('#storefront-category-panel a[href="/collections/alberi"]');
      await card.hover();
      await card.focus();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("button", {name:"Piante da esterno", exact:true})).toBeFocused();
    } else {
      await page.locator("#mobile-category-links a").first().click();
      await expect(page).toHaveURL(/collections\/piante-da-interno-piante-grasse-e-succulente/);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await page.goto("/contatti");
    }
    await page.getByRole("button", {name:/^Carrello,/}).click();
    await expect(page.getByRole("dialog", {name:"Carrello"})).toBeVisible();
    await page.getByRole("dialog", { name: "Carrello" }).getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const account = page.getByRole("link", { name: mobile ? "Area account" : "Il mio account" });
    await expect(account).toHaveAttribute("href", "/account");
    await account.click();
    await expect(page).toHaveURL(/\/account$/);
    await page.goto("/contatti");
    await page.getByRole("button",{name: mobile ? "Apri ricerca prodotti" : "Cerca piante",exact:true}).click();
    await page.getByRole("textbox",{name:"Cerca nel catalogo"}).fill("yucca");
    await page.getByRole("textbox",{name:"Cerca nel catalogo"}).press("Enter");
    await expect(page).toHaveURL(/collections\/all\?q=yucca/);
  });
}

test("Le quattro card Rose conservano identità e foto e aprono ciascuna la propria collezione", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route("**/*", route => new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort());
  const children = categories.find(group => group.handle === "rose")!.children;
  expect(children.map(child => child.handle).sort()).toEqual(
    ["rose-cespuglio", "rose-fiore-grande", "rose-paesaggistiche", "rose-rampicanti"]);
  for (const child of children) {
    await page.goto("/contatti");
    await page.getByRole("button", { name: "Rose", exact: true }).click();
    const card = page.locator("#storefront-category-panel").getByRole("link").filter({ hasText: child.caption });
    await expect(card).toContainText(child.label);
    await expect(card.locator("img")).toHaveAttribute("src", "/images/navigation/" + child.handle + ".jpg");
    await card.focus();
    await card.press("Enter");
    await expect(page).toHaveURL(url => url.pathname === "/collections/" + child.handle);
  }
});

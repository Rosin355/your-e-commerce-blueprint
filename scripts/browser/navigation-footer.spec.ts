import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import categories from "../../src/config/navigationCategories.json" with { type: "json" };

const evidence = process.env.NAV_EVIDENCE;
if (evidence) mkdirSync(evidence, { recursive: true });

const expectedCards: Record<string, string[]> = {
  "piante-da-esterno": ["alberi", "arbusti", "conifere", "piante-da-siepe", "erbacee-perenni-graminacee", "aromatiche"],
  rampicanti: ["rampicanti"],
  rose: ["rose-paesaggistiche", "rose-fiore-grande", "rose-rampicanti", "rose-cespuglio"],
  bulbi: ["bulbi"],
  "piante-da-frutto": ["alberi-da-frutto", "piccoli-frutti"],
  "piante-da-interno-piante-grasse-e-succulente": ["piante-da-interno-piante-grasse-e-succulente"],
};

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

    await page.evaluate(() => window.scrollTo(0, 0));
    if (mobile) await page.getByRole("button", { name: "Apri menu", exact: true }).click();
    expect(categories.map(group => group.handle)).toEqual(Object.keys(expectedCards));
    for (const group of categories) {
      const trigger = page.getByRole("button", { name: group.label, exact: true });
      await trigger.focus();
      await trigger.press("Enter");
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      const panel = page.locator(mobile ? "#mobile-category-links" : "#storefront-category-panel");
      const cards = panel.getByRole("link").filter({ has: page.locator("picture") });
      const destinations = expectedCards[group.handle].map(handle => "/collections/" + handle);
      await expect(cards).toHaveCount(destinations.length);
      expect(await cards.evaluateAll(links => links.map(link => link.getAttribute("href")))).toEqual(destinations);
      if (!mobile || group.children.length) {
        await expect(panel.getByRole("link", { name: group.label, exact: true })).toHaveAttribute("href", "/collections/" + group.handle);
      }
      await expect(panel.locator("p")).toHaveCount(0);
      for (const [index, item] of (group.children.length ? group.children : [group]).entries()) {
        const card = cards.nth(index);
        await expect(card).toContainText(item.label);
        await expect(card).toContainText(item.caption);
        await card.scrollIntoViewIfNeeded();
        await expect.poll(() => card.locator("img").evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight])).toEqual([416, 260]);
      }
      if (!mobile && destinations.length <= 2) {
        const grid = panel.locator(".grid");
        const bounds = (await grid.boundingBox())!;
        const card = (await cards.first().boundingBox())!;
        expect(Math.abs(card.x - bounds.x)).toBeLessThan(2);
        expect(card.width).toBeLessThanOrEqual(bounds.width / 6);
      }
      if (evidence && width !== 768) {
        await trigger.scrollIntoViewIfNeeded();
        await page.screenshot({path: evidence + "/" + width + "-" + group.handle + ".jpg", quality: 78});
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
  for (const [index, child] of children.entries()) {
    await page.goto("/contatti");
    const trigger = page.getByRole("button", { name: "Rose", exact: true });
    await trigger.press("ArrowDown");
    await expect(page.locator("#storefront-category-panel").getByRole("link", { name: "Rose", exact: true })).toBeFocused();
    for (let step = 0; step <= index; step++) await page.keyboard.press("Tab");
    const card = page.locator("#storefront-category-panel").getByRole("link").filter({ hasText: child.caption });
    await expect(card).toContainText(child.label);
    await expect(card.locator("img")).toHaveAttribute("src", "/images/navigation/" + child.handle + ".jpg");
    await expect(card).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(url => url.pathname === "/collections/" + child.handle);
  }
});

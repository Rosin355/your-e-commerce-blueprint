import { expect, test } from '@playwright/test';

for (const width of [390, 1280]) {
  test('Testo Shopify precompilato, revisione e salvataggio separato a ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/scripts/browser/editor.html?missing&simple');
    const card = page.locator('article').first();
    await card.getByRole('button',{name:/Modifica Descrizione estesa/}).click();
    await expect(card.locator('[contenteditable=true]').first()).toContainText('Descrizione verificata');
    await card.getByRole('button',{name:'Annulla',exact:true}).click();
    await card.getByRole('button', { name: 'Migliora con AI' }).click();
    const facts = card.getByRole('textbox', { name: 'Informazioni fattuali Descrizione' });
    await expect(facts).toHaveValue(/Descrizione verificata\.\s+Informazione fornita/);
    await card.getByRole('checkbox').check();
    const generate = card.getByRole('button', { name: 'Organizza le informazioni con AI' });
    await generate.click();
    await card.getByRole('button', { name: 'Rifiuta proposta' }).click();
    await expect(page.getByLabel('Salvataggi', { exact: true })).toHaveText('0');
    await generate.click();
    await card.getByRole('button', { name: 'Rigenera' }).click();
    await expect(page.getByLabel('Generazioni confermate')).toHaveText('3');
    page.once('dialog', (d) => d.accept());
    await card.getByRole('button', { name: 'Accetta proposta' }).click();
    await expect(page.getByLabel('Salvataggi', { exact: true })).toHaveText('0');
    await card.getByRole('button', { name: 'Salva modifiche' }).click();
    await expect(page.getByLabel('Salvataggi', { exact: true })).toHaveText('1');
    await expect(page.getByLabel('Sincronizzazioni', { exact: true })).toHaveText('0');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

import { expect,test } from '@playwright/test';

for (const width of [390,1280]) {
  test('Island aggregata, ricevute, errori persistenti e tastiera a '+width, async ({page})=>{
    await page.setViewportSize({width,height:840});
    await page.goto('/scripts/browser/editor.html');
    await page.getByText('Simula concorrenza').click();
    const focused = page.getByRole('checkbox',{name:'Simula concorrenza'});
    await focused.focus();
    await page.evaluate(async () => {
      // Only local deferred operations. No provider, network or product write.
      const { notifyOperation } = await import('/src/adminv2/lib/operationFeedback.tsx');
      const pending: Record<string,(value?:unknown)=>void> = {};
      Object.assign(window,{ finish:pending, start:(action:string, fail=false)=>{
        void notifyOperation({action,productId:'fixture'},()=>new Promise((resolve,reject)=>{
          pending[action] = value => fail ? reject(value) : resolve(value);
        })).catch(()=>{});
      }});
    });
    const start = (action:string,fail=false)=>page.evaluate(([a,f])=>(window as any).start(a,f),[action,fail]);
    const end = (action:string,value:unknown)=>page.evaluate(([a,v])=>(window as any).finish[a as string](v),[action,value]);
    await start('upload_catalog_image');
    const island=page.getByRole('region',{name:'Operazioni in corso'});
    await expect(island).toContainText('Caricamento immagine');
    await expect(focused).toBeFocused();
    await start('marco_generate');
    await expect(island).toContainText('2 operazioni');
    await end('upload_catalog_image',{url:'fixture'});
    await expect(island).toContainText('proposta botanica');
    await end('marco_generate',{ok:true});
    await expect(island).toHaveCount(0);
    for(let i=0;i<2;i++) {await start('update_field'); await end('update_field',{ok:true});}
    await expect(page.getByText('Modifiche salvate',{exact:true})).toHaveCount(1);
    await expect(page.getByText('Operazioni confermate: 2')).toBeAttached();
    await start('sync_field');
    await expect(island).toContainText('Verifica Shopify');
    await end('sync_field',{ok:true,result:{state:'UNKNOWN'}});
    await expect(page.getByText('Verifica necessaria',{exact:true})).toBeVisible();
    await start('upload_catalog_image',true);
    await end('upload_catalog_image',{code:'INTERNAL_ERROR'});
    await expect(page.getByText(/Controlla la connessione/)).toBeAttached();
    await start('update_field',true);
    await end('update_field',{code:'FORBIDDEN'});
    await expect(page.getByText(/permessi del tuo account/)).toBeAttached();
    await start('update_field',true);
    await end('update_field',{code:'VERSION_CONFLICT'});
    const error=page.locator('[data-sonner-toast]').filter({hasText:'Il valore è cambiato'});
    await expect(error).toBeVisible();
    await page.keyboard.press('Alt+t');
    await expect.poll(()=>page.evaluate(()=>!!document.activeElement?.closest('[data-sonner-toaster]'))).toBe(true);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(6200);
    await expect(error).toBeVisible();
    const close=error.getByRole('button',{name:'Chiudi notifica'});
    await page.locator('[data-sonner-toast][data-front=true]').hover();
    await expect(error).toHaveAttribute('data-expanded','true');
    await expect.poll(async()=>{ const rect=await close.boundingBox(); return rect ? Math.min(rect.height,rect.width) : 0; }).toBeGreaterThanOrEqual(48);
    const box=await close.boundingBox();
    if (!box) throw new Error('Close button has no visible bounds');
    expect(box.height).toBeGreaterThanOrEqual(48);
    expect(box.width).toBeGreaterThanOrEqual(48);
    const toastBox=await error.boundingBox();
    if (!toastBox) throw new Error('Error toast has no visible bounds');
    expect(toastBox.x).toBeGreaterThanOrEqual(0);
    expect(toastBox.x+toastBox.width).toBeLessThanOrEqual(width);
    await close.click();
    await expect(error).toHaveCount(0);
  });
}

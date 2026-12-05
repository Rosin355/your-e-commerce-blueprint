import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright,expect
import os
BASE=os.environ.get('ADMIN_TEST_BASE_URL','http://localhost:8080')
ROOT=BASE+'/scripts/browser/admin-read-feedback.html'
Path('/tmp/browser/admin-fix').mkdir(parents=True,exist_ok=True)
async def run(p,width):
 browser=await p.chromium.launch(headless=True)
 context=await browser.new_context(viewport={'width':width,'height':900})
 page=await context.new_page()
 calls=[]; pending={};mode={'fail':False}
 page.on('pageerror',lambda e: print('ERROR',str(e)))

 async def route(r):
  url=r.request.url
  if '/auth/v1/' in url:
   await r.fulfill(json={'id':'11111111-1111-4111-8111-111111111111','aud':'authenticated','role':'authenticated','email':'fixture@example.invalid'})
  elif '/rest/v1/' in url: await r.fulfill(json=[{'role':'admin'}])
  elif '/functions/v1/' in url:
   b=r.request.post_data_json;a=b.get('action');calls.append(b)
   if a=='marco_costs':
    if mode['fail']: await r.fulfill(status=500,json={'ok':False,'error':{'code':'INTERNAL_ERROR'}});return
    totals={'calls':0,'unknown':0,'known_eur':0,'reservations':0}
    await r.fulfill(json={'ok':True,'cutoff':'2026-12-05','report':{'day':totals,'month':totals,'rows':[],'version':1,'suspended':False}})
   elif a=='get_admin_context': await r.fulfill(json={'ok':True,'roles':['admin','editor'],'canWrite':True,'writesEnabled':True,'operationalCapabilities':{'drafts':False}})
   elif a=='list_products':
    search=b.get('search','')
    if search in ['old','new','empty','error']:
     event=asyncio.Event();pending[search]=event;await event.wait()
    if search=='error':await r.fulfill(status=500,json={'ok':False,'error':{'code':'INTERNAL_ERROR'}});return
    items=[] if search=='empty' else [{'productId':'22222222-2222-4222-8222-222222222222','sku':'FIXTURE','title':search or 'Prodotto fixture','entityType':'simple','mainImage':None,'reviewPendingCount':0,'blockedCount':0,'updatedAt':'2026-12-05'}]
    try: await r.fulfill(json={'ok':True,'items':items,'nextCursor':None})
    except Exception: pass
   else:raise AssertionError('Unexpected action '+str(a))
  elif url.startswith(BASE+'/'):await r.continue_()
  else:await r.abort()
 await context.route('**/*',route)
 await page.goto(ROOT+'?costs',wait_until='domcontentloaded')
 await expect(page.get_by_text('Policy ordinaria attiva',exact=True)).to_be_visible();await expect(page.get_by_role('button',name='Aggiorna',exact=True)).to_be_enabled()
 assert len([c for c in calls if c['action']=='marco_costs'])==1,calls
 assert await page.get_by_text('Consumi aggiornati',exact=True).count()==0
 await page.reload(wait_until='domcontentloaded');await expect(page.get_by_text('Policy ordinaria attiva',exact=True)).to_be_visible();await expect(page.get_by_role('button',name='Aggiorna',exact=True)).to_be_enabled()
 assert await page.get_by_text('Consumi aggiornati',exact=True).count()==0
 await page.get_by_role('button',name='Aggiorna',exact=True).click()
 await expect(page.get_by_text('Consumi aggiornati',exact=True)).to_have_count(1)
 await page.wait_for_timeout(400)
 await page.screenshot(path=f'/tmp/browser/admin-fix/costs-{width}.png')
 toast=page.locator('[data-sonner-toast]').filter(has_text='Consumi aggiornati')
 await toast.get_by_role('button',name='Chiudi notifica').click()
 await page.reload(wait_until='domcontentloaded');await expect(page.get_by_text('Policy ordinaria attiva',exact=True)).to_be_visible();await expect(page.get_by_role('button',name='Aggiorna',exact=True)).to_be_enabled()
 assert await page.get_by_text('Consumi aggiornati',exact=True).count()==0
 mode['fail']=True
 await page.get_by_role('button',name='Aggiorna',exact=True).click()
 await expect(page.get_by_text('Lettura consumi non riuscita',exact=True)).to_have_count(1)
 mode['fail']=False
 await page.goto(ROOT,wait_until='domcontentloaded')
 await expect(page.get_by_text('Prodotto fixture',exact=True)).to_be_visible()
 search=page.get_by_label('Cerca per nome o SKU variante')
 await search.press_sequentially('old',delay=30)
 await expect(page.get_by_role('region',name='Operazioni in corso')).to_contain_text('Ricerca prodotti in corso…')
 assert len([c for c in calls if c.get('search')=='old'])==1
 await search.fill('new')
 for i in range(100):
  if 'new' in pending:break
  await asyncio.sleep(.05)
 pending['new'].set()
 await expect(page.get_by_text('new',exact=True)).to_be_visible()
 pending['old'].set()
 await expect(page.get_by_role('region',name='Operazioni in corso')).to_have_count(0)
 assert await page.get_by_text('old',exact=True).count()==0
 await search.fill('empty')
 await expect(page.get_by_role('region',name='Operazioni in corso')).to_be_visible()
 await page.wait_for_timeout(400)
 await page.screenshot(path=f'/tmp/browser/admin-fix/search-{width}.png')
 pending['empty'].set()
 await expect(page.get_by_text('Nessun prodotto trovato',exact=True)).to_be_visible()
 await expect(page.get_by_role('region',name='Operazioni in corso')).to_have_count(0)
 await search.fill('error')
 await expect(page.get_by_role('region',name='Operazioni in corso')).to_be_visible()
 pending['error'].set()
 await expect(page.get_by_text('Operazione non riuscita',exact=True)).to_be_visible()
 await expect(page.get_by_role('region',name='Operazioni in corso')).to_have_count(0)
 assert len([c for c in calls if c.get('search')=='error'])==1
 assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert all(c['action'] in ['marco_costs','get_admin_context','list_products'] for c in calls)
 print('PASS',width,'automatic costs silent/dedup, explicit receipt/dismiss, errors, debounce, abort/race, Island, empty, no AI/mutations')
 await browser.close()
async def main():
 async with async_playwright() as p:
  for w in [1280,390]:await run(p,w)
asyncio.run(main())

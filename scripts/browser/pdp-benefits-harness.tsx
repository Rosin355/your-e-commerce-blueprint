import {emptyMarcoDocument, isMarcoHeading} from '../../supabase/functions/_shared/marco-sheet';
import {marcoCatalogFields} from '../../src/adminv2/lib/marcoCatalog';
import catalogSamples from '../tests/fixtures/pdp-parita-shopify.json';
import detailSource from '../../src/hooks/useProduct.ts?raw';
// Isolated browser fixture, no route in the application build.
import React from 'react';
import yucca from '../tests/fixtures/pdp-yucca-gloriosa.json';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {Pdp} from '../../src/components/storefront/Pdp';
import type {ShopifyProduct} from '../../src/lib/shopify';
import '../../src/index.css';
const mode=new URLSearchParams(location.search).get('mode');
const product:ShopifyProduct={node:{id:'gid://shopify/Product/123',title:'Prodotto sintetico',handle:'synthetic-only',description:'Descrizione tecnica sintetica.',shortIntro:{type:'multi_line_text_field',value:'Sintesi distinta.'},priceRange:{minVariantPrice:{amount:'12.50',currencyCode:'EUR'}},images:{edges:[]},variants:{edges:[]},options:[],keyFeatures:{type:'multi_line_text_field',value:'Caratteristica esistente\nVoce comune'},specialBullets:{type:'multi_line_text_field',value:'Punto speciale'},keyBenefits:mode==='absent'?null:{type:'multi_line_text_field',value:mode==='empty'?'':mode==='duplicate'?'Voce comune\nPunto speciale':'Voce comune\nBeneficio & à 🌱\nSecondo beneficio'}}};
if (mode === 'json' || mode === 'list.single_line_text_field') {
  product.node.keyFeatures = {type:mode, value:JSON.stringify(['Caratteristica esistente','Voce comune'])};
  product.node.keyBenefits = {type:mode, value:JSON.stringify(['Voce comune','Beneficio distinto','Secondo beneficio'])};
}
if (mode === 'yucca') {
  Object.assign(product.node, yucca, {
    faqItems:{type:'json',value:JSON.stringify([{question:'Domanda di verifica?',answer:'Risposta di verifica.'}])},
    floweringPeriod:{type:'single_line_text_field',value:'Giugno'},
  });
}
if(mode==='dalia-live-fixture' || mode==='yucca-live-fixture' || mode==='yucca-component-fixture'){
  const sample=catalogSamples[mode==='dalia-live-fixture'?0:1];
  Object.assign(product.node,{id:sample.id,title:sample.title,descriptionHtml:sample.descriptionHtml});
  for(const [,alias,key] of detailSource.matchAll(/(\w+): metafield\(namespace: "custom", key: "(\w+)"\)/g)){
    Object.assign(product.node,{[alias]:sample.metafields.find(m=>m.namespace==='custom' && m.key===key)??null});
  }
}
// Component-only fixture. Populate optional PDP inputs from this Yucca's own published sections.
if(mode==='yucca-component-fixture'){
  const doc=emptyMarcoDocument(product.node.title);
  const blocks=new DOMParser().parseFromString(product.node.descriptionHtml!,'text/html');
  for(const heading of blocks.querySelectorAll('p > strong:only-child')){
    const name=heading.textContent?.trim();
    if(isMarcoHeading(name)) doc.texts[name]=heading.parentElement?.nextElementSibling?.textContent?.trim() ?? '';
  }
  const texts=doc.texts;
  const mf=(value:string)=>({type:'multi_line_text_field',value});
  Object.assign(product.node,{
    productAttributes:{type:'json',value:JSON.stringify([{key:'Famiglia',value:texts.Famiglia}])},
    plantKnowledge:mf(texts['Tipologia foglia']!), originsHabitat:mf(texts['Origine e habitat']!),
    careGuide:mf(texts.Irrigazione!),specialBullets:mf((Object.fromEntries(marcoCatalogFields(doc)).special_bullets as string[]).join('\n')),
  });
}
if (mode === 'markup') {
  product.node.descriptionHtml = '<p>Prima <strong>parola</strong> in linea.</p><ol start="2"><li><a href="/collections" onclick="invalid">Catalogo</a></li></ol><ul><li>Seconda voce</li></ul><p><a href="javascript:void(0)">Etichetta</a></p><script>scartato</script><iframe></iframe>';
}
if (mode === 'legacy' || mode === 'empty-html') {
  product.node.description = 'Prima riga.\nSeconda riga.';
  if (mode === 'empty-html') product.node.descriptionHtml = '<p> </p>';
}
// ProductPayments needs the query context. Keep the fixture on the bundled payment data.
const client = new QueryClient({defaultOptions:{queries:{enabled:false}}});
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <BrowserRouter>
      <Pdp product={product} selectedVariant={null} setSelectedVariant={()=>{}} careInfoContent="Cura sintetica"/>
    </BrowserRouter>
  </QueryClientProvider>
);

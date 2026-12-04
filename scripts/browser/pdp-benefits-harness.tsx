// Isolated browser fixture, no route in the application build.
import React from 'react';
import yucca from '../tests/fixtures/pdp-yucca-gloriosa.json';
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
if (mode === 'markup') {
  product.node.descriptionHtml = '<p>Prima <strong>parola</strong> in linea.</p><ol start="2"><li><a href="/collections" onclick="invalid">Catalogo</a></li></ol><ul><li>Seconda voce</li></ul><p><a href="javascript:void(0)">Etichetta</a></p><script>scartato</script><iframe></iframe>';
}
if (mode === 'legacy' || mode === 'empty-html') {
  product.node.description = 'Prima riga.\nSeconda riga.';
  if (mode === 'empty-html') product.node.descriptionHtml = '<p> </p>';
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><Pdp product={product} selectedVariant={null} setSelectedVariant={()=>{}} careInfoContent="Cura sintetica"/></BrowserRouter>);

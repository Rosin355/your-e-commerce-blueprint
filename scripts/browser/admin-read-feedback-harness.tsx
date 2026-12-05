// Development-only synthetic harness, never imported by the application.
import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter, Link} from 'react-router-dom';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {AuthProvider} from '../../src/hooks/useAuth';
import {supabase} from '../../src/integrations/supabase/client';
import {Toaster} from '../../src/components/ssntl/toast';
import {TooltipProvider} from '../../src/components/ui/tooltip';
import ProductsPage from '../../src/adminv2/pages/ProductsPage';
import MarcoCosts, {OwnerCostNotice} from '../../src/adminv2/components/MarcoCosts';
import '../../src/index.css';
import '../../src/components/ssntl/feedback.css';
const encode = (value: unknown) => btoa(JSON.stringify(value));
const syntheticToken = encode({alg:'HS256',typ:'JWT'})+'.'+encode({sub:'11111111-1111-4111-8111-111111111111',exp:4102444800})+'.synthetic';
async function start() {
  // Synthetic identity only: no session storage, sign-in or real account access.
  Object.assign(supabase.auth, {
    getSession: async () => ({data:{session:{access_token:syntheticToken,user:{id:'11111111-1111-4111-8111-111111111111'}}},error:null}),
    onAuthStateChange: () => ({data:{subscription:{unsubscribe:()=>{}}}}),
  });
  const root=document.getElementById('root');
  if (!root) return;
  createRoot(root).render(<QueryClientProvider client={new QueryClient()}><BrowserRouter><AuthProvider><TooltipProvider>
    <main className="mx-auto max-w-5xl p-4"><Link to="?costs">Consumi</Link>
    {location.search.includes('costs') ? <><OwnerCostNotice/><MarcoCosts pilot={null}/></> : <ProductsPage/>}</main><Toaster/>
  </TooltipProvider></AuthProvider></BrowserRouter></QueryClientProvider>);
}
void start();

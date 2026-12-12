import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { Footer } from "@/components/Footer";
import { candidatePolicies, CONTACT_PATH, PRIVACY_POLICY } from "@/config/legal";
import { useStorefrontSeo } from "@/hooks/useStorefrontSeo";
import terms from "../../docs/legal/termini-candidato.md?raw";
import returns from "../../docs/legal/resi-candidato.md?raw";
import shipping from "../../docs/legal/spedizioni-candidato.md?raw";

const bodies = { "/termini-e-condizioni": terms, "/reso-e-rimborsi": returns, "/spedizioni": shipping };
type Policy = (typeof candidatePolicies)[number];

export default function SalesPolicy({ policy }: { policy: Policy }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { titleRef.current?.focus({ preventScroll: true }); }, [policy.path]);
  useStorefrontSeo({ title: policy.label + " | Online Garden", path: policy.path, description: policy.label, noindex: true });
  const sections = bodies[policy.path].trim().split(/^## /m).slice(1);
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader variant="page" />
      <main id="main-content" className="container mx-auto max-w-3xl px-4 py-10 md:py-14">
        <p className="text-sm text-muted-foreground">Versione candidata in revisione</p>
        <h1 ref={titleRef} tabIndex={-1} className="mt-2 font-heading text-4xl font-semibold">{policy.label}</h1>
        {sections.map(section => {
          const [heading, ...paragraphs] = section.trim().split(/\n\s*\n/);
          return <section key={heading} className="mt-8">
            <h2 className="font-heading text-2xl font-medium">{heading}</h2>
            {paragraphs.map(text => <p key={text} className="mt-3 text-base leading-7">{text}</p>)}
          </section>;
        })}
        <nav aria-label="Informazioni sull’acquisto" className="mt-8 flex flex-wrap gap-4 border-t pt-4 text-sm underline">
          {candidatePolicies.filter(item => item.path !== policy.path).map(item => <Link key={item.path} to={item.path}>{item.label}</Link>)}
          <Link to={PRIVACY_POLICY.path}>Privacy Policy</Link><Link to={CONTACT_PATH}>Contatti e assistenza</Link>
        </nav>
      </main>
      <Footer />
    </div>
  );
}

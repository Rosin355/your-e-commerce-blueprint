import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { Footer } from "@/components/Footer";
import { storefrontApiRequest } from "@/lib/shopify";
import { sanitizeProductDescription } from "@/components/storefront/productDescription";
import "@/components/storefront/productDescription.css";
import verifiedPrivacy from "@/content/shopify-privacy.html?raw";

import { useEffect } from "react";
import { legalPreviewEnabled, PRIVACY_POLICY } from "@/config/legal";
import { useStorefrontSeo } from "@/hooks/useStorefrontSeo";


const PrivacyPolicy = () => {
  useStorefrontSeo({
    title: "Privacy Policy | Online Garden",
    description: "Consulta la Privacy Policy di Online Garden su Shopify.",
    path: PRIVACY_POLICY.path,
    noindex: true,
  });

  useEffect(() => {
    if (!legalPreviewEnabled) window.location.replace(PRIVACY_POLICY.href);
  }, []);

  const { data } = useQuery({
    queryKey: ["shop-privacy-policy"],
    enabled: legalPreviewEnabled,
    staleTime: 3600000,
    retry: false,
    queryFn: async () => {
      const result = await storefrontApiRequest("query ShopPrivacy { shop { privacyPolicy { body } } }");
      return result?.data?.shop?.privacyPolicy?.body || verifiedPrivacy;
    },
  });
  const body = useMemo(() => legalPreviewEnabled ? sanitizeProductDescription(data || verifiedPrivacy) : "", [data]);
  if (legalPreviewEnabled) return (
    <div className="bg-background">
      <SiteHeader variant="page" />
      <main id="main-content" className="container mx-auto max-w-3xl px-4 py-10 md:py-14">
        <h1 className="mb-6 font-heading text-4xl font-semibold">Privacy Policy</h1>
        <div className="pdp-description" dangerouslySetInnerHTML={{ __html: body }} />
      </main>
      <Footer />
    </div>
  );
  return (
    <main id="main-content" className="container mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold">Privacy Policy</h1>
      <p className="mt-4 text-muted-foreground">Consulta l’informativa sul sito ufficiale di Shopify.</p>
      <a href={PRIVACY_POLICY.href} className="mt-4 inline-flex min-h-11 items-center text-primary underline underline-offset-4">
        Leggi la Privacy Policy
      </a>
    </main>
  );
};

export default PrivacyPolicy;

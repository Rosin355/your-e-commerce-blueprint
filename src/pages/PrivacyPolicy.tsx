import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { Footer } from "@/components/Footer";
import { storefrontApiRequest } from "@/lib/shopify";
import { sanitizeProductDescription } from "@/components/storefront/productDescription";
import "@/components/storefront/productDescription.css";
import verifiedPrivacy from "@/content/shopify-privacy.html?raw";

import { PRIVACY_POLICY } from "@/config/legal";
import { useStorefrontSeo } from "@/hooks/useStorefrontSeo";


const PrivacyPolicy = () => {
  useStorefrontSeo({
    title: "Privacy Policy | Online Garden",
    description: "Consulta la Privacy Policy di Online Garden su Shopify.",
    path: PRIVACY_POLICY.path,
    noindex: true,
  });

  const { data } = useQuery({
    queryKey: ["shop-privacy-policy"],
    staleTime: 3600000,
    retry: false,
    queryFn: async () => {
      const result = await storefrontApiRequest("query ShopPrivacy { shop { privacyPolicy { body } } }");
      return result?.data?.shop?.privacyPolicy?.body || verifiedPrivacy;
    },
  });
  const body = useMemo(() => sanitizeProductDescription(data || verifiedPrivacy), [data]);
  return (
    <div className="bg-background">
      <SiteHeader variant="page" />
      <main id="main-content" className="container mx-auto max-w-3xl px-4 py-10 md:py-14">
        <h1 className="mb-6 font-heading text-4xl font-semibold">Privacy Policy</h1>
        <div className="pdp-description" dangerouslySetInnerHTML={{ __html: body }} />
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;

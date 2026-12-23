import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { FaqItem } from './pdpMetafields';

export function ProductFaq({
  items: faqItems,
  title,
  expandAll = false,
}: {
  items: FaqItem[];
  title?: string | null;
  expandAll?: boolean;
}) {
  if (!faqItems.length) return null;
  // Some legacy titles contain the entire Q&A. Preserve Shopify data and use a short heading.
  const faqTitle =
    title && !(title.length > 160 && /[?].+[?]/s.test(title))
      ? title
      : 'Domande frequenti';
  return (
    <section className="container mx-auto max-w-[1200px] px-4 pb-10">
      <div className="mb-4">
        <h2 className="text-2xl font-heading font-semibold text-foreground md:text-[1.75rem]">
          {faqTitle}
        </h2>
      </div>
      <Accordion
        type="multiple"
        defaultValue={expandAll ? faqItems.map((_, i) => `faq-${i}`) : []}
        className="w-full"
      >
        {faqItems.map((item, idx) => (
          <AccordionItem key={`faq-${idx}`} value={`faq-${idx}`}>
            <AccordionTrigger className="py-5 text-left text-[15px] font-semibold text-foreground hover:no-underline md:text-base">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="pb-6 text-[15px] leading-7 text-muted-foreground">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

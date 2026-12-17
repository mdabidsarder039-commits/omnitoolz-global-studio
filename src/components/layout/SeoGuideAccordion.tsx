import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ListChecks } from 'lucide-react';
import { ToolMeta } from '../../types/studio';

interface SeoGuideAccordionProps {
  tool: ToolMeta;
  howToTitle: string;
  faqTitle: string;
}

export const SeoGuideAccordion: React.FC<SeoGuideAccordionProps> = ({
  tool,
  howToTitle,
  faqTitle,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section
      aria-label={`${tool.name} Guide and FAQ`}
      className="no-print grid grid-cols-1 gap-6 border-t border-slate-200 dark:border-slate-800 pt-8 lg:grid-cols-12"
    >
      {/* How to Use Steps */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 lg:col-span-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <ListChecks className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h2 className="text-base font-bold">{howToTitle}</h2>
        </div>
        <ol className="mt-4 space-y-3 text-base text-slate-600 dark:text-slate-300">
          {tool.howToSteps.map((step, i) => (
            <li key={i} className="flex gap-3 leading-relaxed">
              <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 pt-1 tabular-nums">
                {String(i + 1).padStart(2, '0')}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* FAQ Accordion */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 lg:col-span-7">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <HelpCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <h2 className="text-base font-bold">{faqTitle}</h2>
        </div>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {tool.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-2 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[48px] w-full items-center justify-between gap-4 py-2 text-left text-base font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180 text-indigo-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

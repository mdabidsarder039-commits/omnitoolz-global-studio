import React, { useState } from 'react';
import { ChevronDown, Cpu, FileCheck2, Lock, ShieldCheck } from 'lucide-react';

const STUDIO_FAQS = [
  {
    q: 'How does browser-based privacy protect my PDFs, invoices, and photos?',
    a: 'Traditional online converters upload your confidential PDFs, passports, contracts, and receipts to remote cloud servers where files can be logged or retained. OmniToolz Global Studio executes every transformation locally inside your browser sandbox using HTML5 Canvas, WebAssembly workers, and native TypeScript PDF binary builders—meaning zero bytes are ever transmitted to external servers.',
  },
  {
    q: 'How do browser image compression and color palette extraction work without a server?',
    a: 'Our Image Studio decodes pixels directly into an offscreen HTML5 Canvas buffer in device memory. Compression controls JPEG/WebP encoder quality curves in real time with instant Before vs. After byte readouts, while our Color Palette Extractor applies perceptual K-Means clustering across pixel samples to identify your top six dominant HEX and RGB brand codes offline.',
  },
  {
    q: 'Is the Image to Text OCR Scanner safe for receipts, books, and sensitive screenshots?',
    a: 'Yes. Optical Character Recognition runs inside an isolated client-side WebAssembly worker right inside your tab. High-contrast grayscale pre-processing and dark-screenshot color inversion run on local HTML5 Canvas memory before text recognition begins, keeping receipts, academic notes, and business documents strictly under your control.',
  },
  {
    q: 'Are Transparent PNG e-signatures and multi-page PDFs compatible with official forms?',
    a: 'Yes. The Digital E-Signature Maker captures smooth pointer strokes and exports auto-cropped PNG files with genuine alpha transparency so signatures layer cleanly onto contracts, PDF agreements, and Word documents. Likewise, the Images to PDF Creator compiles standard PDF 1.4 documents ready for desktop viewers and print.',
  },
  {
    q: 'Can I use OmniToolz Global Studio offline on mobile or desktop?',
    a: 'Yes. OmniToolz is engineered as an installable Progressive Web App (PWA) with zero account requirements. Once cached on your device, image tools, PDF builders, e-signatures, QR generators, text utilities, and smart calculators remain fast and accessible anywhere.',
  },
];

export const WhyOmniToolzSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="why-omnitoolz"
      aria-labelledby="why-omnitoolz-heading"
      className="no-print mt-12 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0F172A]/70 p-6 sm:p-8"
    >
      <div className="max-w-3xl space-y-3">
        <h2
          id="why-omnitoolz-heading"
          className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
        >
          Why Choose OmniToolz &amp; Frequently Asked Questions
        </h2>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          OmniToolz Global Studio was architected to eliminate the privacy trade-offs of traditional
          online utilities. Instead of uploading sensitive financial invoices, passport photos,
          signed contracts, or personal notes to third-party servers, our workspace turns your web
          browser into a self-contained production studio powered by native Web APIs.
        </p>
      </div>

      {/* Editorial Privacy & Engineering Pillars (Rich Keyword Context) */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <article className="space-y-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#090D16] p-5">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Zero-Upload Image &amp; Color Processing
            </h3>
          </div>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Every photo compressor, format converter, pixel resizer, watermark stamp, and HEX color
            palette extractor processes pixel arrays exclusively inside HTML5 Canvas memory. Because
            nothing travels over the network during editing, large camera photographs compress in
            milliseconds while maintaining crisp detail for websites, e-commerce listings, and
            social feeds.
          </p>
        </article>

        <article className="space-y-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#090D16] p-5">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <FileCheck2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Private PDF Merging &amp; E-Signatures
            </h3>
          </div>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Our PDF and Business Document Studio combines a deterministic TypeScript PDF binary
            packager with clean print-to-PDF stylesheets. Merge multiple scanned pages into a
            single A4 or Letter PDF, draft ATS-friendly resumes, issue multi-currency client
            invoices, and draw transparent PNG digital e-signatures ready for official contracts.
          </p>
        </article>

        <article className="space-y-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#090D16] p-5">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Cpu className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Browser AI OCR, Voice &amp; Security
            </h3>
          </div>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Extract copyable text from book pages and screenshots using local WebAssembly OCR,
            dictate multilingual notes hands-free with the native Web Speech API, generate static
            Wi-Fi or WhatsApp QR codes offline, and create cryptographic passwords using hardware
            entropy—all free, ad-light, and accessible without registration.
          </p>
        </article>
      </div>

      {/* Collapsible Frequently Asked Questions */}
      <div className="mt-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#090D16] p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Lock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Privacy, PDF &amp; OCR Frequently Asked Questions
          </h3>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
          {STUDIO_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-2">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[48px] w-full items-center justify-between gap-4 py-2 text-left text-base font-semibold text-slate-900 dark:text-slate-100 transition hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-3 pt-1 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.a}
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

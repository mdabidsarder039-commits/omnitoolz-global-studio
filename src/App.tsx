/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Calculator,
  Calendar,
  Check,
  FileImage,
  FileText,
  HeartPulse,
  Image as ImageIcon,
  ImageDown,
  KeyRound,
  LayoutGrid,
  Maximize2,
  Mic,
  Palette,
  PenTool,
  Percent,
  QrCode,
  Receipt,
  ScanText,
  Search,
  ShieldCheck,
  Sliders,
  Type,
  WifiOff,
  X,
  Youtube,
} from 'lucide-react';
import { DICTIONARIES, LANGUAGES } from './data/i18n';
import { TOOLS_CATALOG } from './data/toolsCatalog';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useTheme } from './hooks/useTheme';
import { LanguageCode, ModalType, ToolCategory, ToolId } from './types/studio';

import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { WhyOmniToolzSection } from './components/layout/WhyOmniToolzSection';

const SeoGuideAccordion = React.lazy(() =>
  import('./components/layout/SeoGuideAccordion').then((m) => ({ default: m.SeoGuideAccordion }))
);
const StudioModals = React.lazy(() =>
  import('./components/modals/StudioModals').then((m) => ({ default: m.StudioModals }))
);

const ImageCompressor = React.lazy(() =>
  import('./components/tools/ImageCompressor').then((m) => ({ default: m.ImageCompressor }))
);
const ImageConverter = React.lazy(() =>
  import('./components/tools/ImageConverter').then((m) => ({ default: m.ImageConverter }))
);
const ImageResizer = React.lazy(() =>
  import('./components/tools/ImageResizer').then((m) => ({ default: m.ImageResizer }))
);
const PhotoWatermarkStudio = React.lazy(() =>
  import('./components/tools/PhotoWatermarkStudio').then((m) => ({ default: m.PhotoWatermarkStudio }))
);
const OcrScanner = React.lazy(() =>
  import('./components/tools/OcrScanner').then((m) => ({ default: m.OcrScanner }))
);
const ColorPaletteExtractor = React.lazy(() =>
  import('./components/tools/ColorPaletteExtractor').then((m) => ({
    default: m.ColorPaletteExtractor,
  }))
);
const ImagesToPdf = React.lazy(() =>
  import('./components/tools/ImagesToPdf').then((m) => ({ default: m.ImagesToPdf }))
);
const SignatureMaker = React.lazy(() =>
  import('./components/tools/SignatureMaker').then((m) => ({ default: m.SignatureMaker }))
);
const InvoiceGenerator = React.lazy(() =>
  import('./components/tools/InvoiceGenerator').then((m) => ({ default: m.InvoiceGenerator }))
);
const ResumeBuilder = React.lazy(() =>
  import('./components/tools/ResumeBuilder').then((m) => ({ default: m.ResumeBuilder }))
);
const QrCodeStudio = React.lazy(() =>
  import('./components/tools/QrCodeStudio').then((m) => ({ default: m.QrCodeStudio }))
);
const VoiceNotepad = React.lazy(() =>
  import('./components/tools/VoiceNotepad').then((m) => ({ default: m.VoiceNotepad }))
);
const SocialSeoKit = React.lazy(() =>
  import('./components/tools/SocialSeoKit').then((m) => ({ default: m.SocialSeoKit }))
);
const PasswordGenerator = React.lazy(() =>
  import('./components/tools/PasswordGenerator').then((m) => ({ default: m.PasswordGenerator }))
);
const TextCaseConverter = React.lazy(() =>
  import('./components/tools/TextCaseConverter').then((m) => ({ default: m.TextCaseConverter }))
);
const AgeDateCalculator = React.lazy(() =>
  import('./components/tools/AgeDateCalculator').then((m) => ({ default: m.AgeDateCalculator }))
);
const BmiHealthCalculator = React.lazy(() =>
  import('./components/tools/BmiHealthCalculator').then((m) => ({ default: m.BmiHealthCalculator }))
);
const FinanceDiscountCalculator = React.lazy(() =>
  import('./components/tools/FinanceDiscountCalculator').then((m) => ({
    default: m.FinanceDiscountCalculator,
  }))
);

const CARD_ICONS: Record<ToolId, React.ComponentType<{ className?: string }>> = {
  'image-compressor': ImageDown,
  'image-converter': ArrowRightLeft,
  'image-resizer': Maximize2,
  'photo-watermark': Sliders,
  'ocr-scanner': ScanText,
  'color-palette': Palette,
  'images-to-pdf': FileImage,
  'signature-maker': PenTool,
  'invoice-generator': Receipt,
  'resume-builder': FileText,
  'qr-studio': QrCode,
  'voice-notepad': Mic,
  'social-seo-kit': Youtube,
  'password-generator': KeyRound,
  'text-converter': Type,
  'age-calculator': Calendar,
  'bmi-calculator': HeartPulse,
  'finance-calculator': Percent,
};

const CATEGORY_ICON_STYLE: Record<ToolCategory, string> = {
  image:
    'bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25 ring-1 ring-indigo-400/30',
  pdf:
    'bg-gradient-to-br from-rose-500 via-pink-600 to-orange-500 text-white shadow-md shadow-rose-500/25 ring-1 ring-rose-400/30',
  creator:
    'bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-md shadow-emerald-500/25 ring-1 ring-emerald-400/30',
  calculator:
    'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-md shadow-amber-500/25 ring-1 ring-amber-400/30',
};

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const isOnline = useOnlineStatus();
  const { canNativePrompt, isInstalled, install } = usePWAInstall();

  const [lang, setLang] = useState<LanguageCode>('en');
  const [activeTool, setActiveTool] = useState<ToolId | null>(() => {
    if (typeof window === 'undefined') return null;
    const param = new URLSearchParams(window.location.search).get('tool') as ToolId | null;
    return param && TOOLS_CATALOG.some((t) => t.id === param) ? param : null;
  });
  const [categoryFilter, setCategoryFilter] = useState<ToolCategory | 'all' | 'ai-new'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const savedScrollYRef = useRef<number>(0);
  const shouldRestoreScrollRef = useRef<boolean>(false);
  const hasPushedToolEntryRef = useRef<boolean>(false);

  const dict = DICTIONARIES[lang];
  const langInfo = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = langInfo.dir;
  }, [lang, langInfo.dir]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const handlePopState = () => {
      const param = new URLSearchParams(window.location.search).get('tool') as ToolId | null;
      const validTool = param && TOOLS_CATALOG.some((t) => t.id === param) ? param : null;
      if (validTool === null) {
        shouldRestoreScrollRef.current = true;
        hasPushedToolEntryRef.current = false;
      }
      setActiveTool(validTool);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';

    if (activeTool !== null) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } else if (shouldRestoreScrollRef.current) {
      const targetY = savedScrollYRef.current;
      shouldRestoreScrollRef.current = false;
      window.scrollTo({ top: targetY, left: 0, behavior: 'instant' as ScrollBehavior });
    }

    html.style.scrollBehavior = prevScrollBehavior;
  }, [activeTool]);

  const handleInstallClick = async () => {
    if (canNativePrompt) {
      await install();
    } else {
      setActiveModal('install-guide');
    }
  };

  const selectTool = (id: ToolId | null) => {
    if (id !== null) {
      if (activeTool === null && typeof window !== 'undefined') {
        savedScrollYRef.current = window.scrollY;
      }
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('tool', id);
        if (activeTool === null) {
          window.history.pushState({ tool: id }, '', url.toString());
          hasPushedToolEntryRef.current = true;
        } else {
          window.history.replaceState({ tool: id }, '', url.toString());
        }
      }
      shouldRestoreScrollRef.current = false;
      setActiveTool(id);
    } else {
      shouldRestoreScrollRef.current = true;
      if (typeof window !== 'undefined' && hasPushedToolEntryRef.current) {
        hasPushedToolEntryRef.current = false;
        window.history.back();
        return;
      }
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('tool');
        window.history.replaceState({}, '', url.toString());
      }
      setActiveTool(null);
    }
  };

  const currentMeta = activeTool ? TOOLS_CATALOG.find((t) => t.id === activeTool) : null;

  const filteredTools = TOOLS_CATALOG.filter((tool) => {
    if (categoryFilter === 'ai-new') {
      if (!tool.badgeText) return false;
    } else if (categoryFilter !== 'all' && tool.category !== categoryFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const localName = dict.tools[tool.id].name.toLowerCase();
      const localDesc = dict.tools[tool.id].desc.toLowerCase();
      return (
        localName.includes(q) ||
        localDesc.includes(q) ||
        tool.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const renderActiveTool = (id: ToolId) => {
    switch (id) {
      case 'image-compressor':
        return <ImageCompressor />;
      case 'image-converter':
        return <ImageConverter />;
      case 'image-resizer':
        return <ImageResizer />;
      case 'photo-watermark':
        return <PhotoWatermarkStudio />;
      case 'ocr-scanner':
        return <OcrScanner />;
      case 'color-palette':
        return <ColorPaletteExtractor />;
      case 'images-to-pdf':
        return <ImagesToPdf />;
      case 'signature-maker':
        return <SignatureMaker />;
      case 'invoice-generator':
        return <InvoiceGenerator />;
      case 'resume-builder':
        return <ResumeBuilder />;
      case 'qr-studio':
        return <QrCodeStudio />;
      case 'voice-notepad':
        return <VoiceNotepad />;
      case 'social-seo-kit':
        return <SocialSeoKit />;
      case 'password-generator':
        return <PasswordGenerator />;
      case 'text-converter':
        return <TextCaseConverter />;
      case 'age-calculator':
        return <AgeDateCalculator />;
      case 'bmi-calculator':
        return <BmiHealthCalculator />;
      case 'finance-calculator':
        return <FinanceDiscountCalculator />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#090D16] text-slate-900 dark:text-slate-100">
      <Header
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenModal={setActiveModal}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onResetHome={() => {
          setCategoryFilter('all');
          selectTool(null);
        }}
      />

      <div className="flex flex-1">
        <Sidebar
          activeTool={activeTool}
          onSelectTool={selectTool}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          dict={dict}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenModal={setActiveModal}
        />

        <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl space-y-6">
            {activeTool === null ? (
              <div className="space-y-8">
                {/* Executive Royal-Indigo & Dark-Slate Gradient Hero Banner */}
                <section className="relative overflow-hidden rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-[#0B1120] via-[#172042] to-[#312E81] p-6 text-white shadow-2xl shadow-indigo-950/20 ring-1 ring-inset ring-white/10 sm:p-10">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.42),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.22),transparent_50%)]"
                  />

                  <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
                    <div className="max-w-2xl space-y-4">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-semibold text-slate-200">
                        <span className="inline-flex items-center gap-1.5">
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          100% Free
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Zero Server Uploads
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Instant Results
                        </span>
                      </div>

                      <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12] text-balance">
                        {dict.brandName}
                      </h1>
                      <p className="text-sm leading-relaxed text-slate-200/90 sm:text-base">
                        {dict.tagline}. Compress images, create multi-page PDFs, issue invoices,
                        design QR codes, and run instant calculations right inside your browser.
                      </p>

                      {/* Clean Compact Search Bar with Inline Action Button */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          document
                            .getElementById('tools-grid')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="flex items-center max-w-lg rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-md shadow-inner transition focus-within:border-emerald-400/70 focus-within:bg-white/15 focus-within:ring-2 focus-within:ring-emerald-400/20"
                      >
                        <Search className="ml-3 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                        <input
                          type="search"
                          aria-label="Search all 18 OmniToolz utilities"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search 18+ tools..."
                          className="min-h-[48px] min-w-0 flex-1 bg-transparent px-3 text-base text-white placeholder:text-slate-300/85 focus:outline-none"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Clear search query"
                            className="mr-1 inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white shrink-0"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="submit"
                          aria-label="Search tools"
                          className="inline-flex min-h-[48px] min-w-[68px] shrink-0 items-center justify-center rounded-lg bg-white px-4 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-indigo-50 whitespace-nowrap"
                        >
                          Search
                        </button>
                      </form>
                    </div>

                    {/* Symmetrical 2-Column Quick-Action Grid */}
                    <div className="grid w-full grid-cols-2 gap-2.5 lg:w-auto lg:min-w-[300px] shrink-0">
                      <button
                        type="button"
                        onClick={() => selectTool('image-compressor')}
                        className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-xs font-semibold text-slate-950 shadow-lg shadow-black/20 transition hover:bg-indigo-50 whitespace-nowrap sm:text-sm"
                      >
                        <span>Image Studio</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => selectTool('images-to-pdf')}
                        className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 whitespace-nowrap sm:text-sm"
                      >
                        <span>PDF Studio</span>
                      </button>
                    </div>
                  </div>

                  {/* Uniform 3-Column Category Filter Grid */}
                  <nav
                    aria-label="Tool category filter"
                    className="relative z-10 mt-7 grid grid-cols-3 gap-2 border-t border-white/15 pt-5 sm:grid-cols-6"
                  >
                    {(
                      [
                        { id: 'all', label: 'All (18)' },
                        { id: 'image', label: 'Image' },
                        { id: 'pdf', label: 'PDF & Docs' },
                        { id: 'creator', label: 'QR & Text' },
                        { id: 'calculator', label: 'Calculators' },
                        { id: 'ai-new', label: 'AI & New' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCategoryFilter(tab.id)}
                        aria-pressed={categoryFilter === tab.id}
                        className={`min-h-[48px] rounded-xl py-2 px-2 text-center text-xs font-medium truncate transition ${
                          categoryFilter === tab.id
                            ? 'bg-white text-slate-950 font-semibold shadow-sm'
                            : 'border border-white/15 bg-white/10 text-slate-200 hover:bg-white/20'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </nav>
                </section>

                {/* 18 Tools Directory Grouped by Category (Semantic h2 -> h3 Hierarchy) */}
                {filteredTools.length === 0 ? (
                  <section
                    id="tools-grid"
                    aria-label="Tool search results"
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center"
                  >
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      No matching tools found
                    </h2>
                    <p className="mt-1 text-base text-slate-500">
                      No tools matched &ldquo;{searchQuery}&rdquo;.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setCategoryFilter('all');
                      }}
                      className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-indigo-600 px-5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Clear Search Filter
                    </button>
                  </section>
                ) : (
                  <div id="tools-grid" className="space-y-8">
                    {(
                      categoryFilter === 'ai-new'
                        ? [{ key: 'ai-new', heading: 'AI & New Tools', items: filteredTools }]
                        : (['image', 'pdf', 'creator', 'calculator'] as ToolCategory[])
                            .map((cat) => ({
                              key: cat,
                              heading: dict.categories[cat],
                              items: filteredTools.filter((t) => t.category === cat),
                            }))
                            .filter((group) => group.items.length > 0)
                    ).map((group) => (
                      <section key={group.key} aria-labelledby={`cat-heading-${group.key}`}>
                        <div className="mb-4 flex items-center justify-between gap-2">
                          <h2
                            id={`cat-heading-${group.key}`}
                            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl"
                          >
                            {group.heading}
                          </h2>
                          <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                            {group.items.length} {group.items.length === 1 ? 'tool' : 'tools'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                          {group.items.map((tool) => {
                            const Icon = CARD_ICONS[tool.id];
                            const localized = dict.tools[tool.id];
                            return (
                              <button
                                key={tool.id}
                                type="button"
                                onClick={() => selectTool(tool.id)}
                                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/85 dark:border-slate-800/90 bg-white dark:bg-[#0F172A] p-6 text-left shadow-[0_2px_12px_-2px_rgba(15,23,42,0.05),0_1px_3px_0_rgba(15,23,42,0.04)] dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.45)] transition-all duration-200 hover:-translate-y-1 hover:border-indigo-500/60 hover:shadow-[0_18px_35px_-12px_rgba(79,70,229,0.18)] dark:hover:border-indigo-400/60 dark:hover:shadow-[0_18px_35px_-12px_rgba(79,70,229,0.28)]"
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-3">
                                    <div
                                      className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${CATEGORY_ICON_STYLE[tool.category]}`}
                                    >
                                      <Icon className="h-5 w-5" aria-hidden="true" />
                                    </div>
                                    {tool.badgeText ? (
                                      <span className="inline-flex items-center rounded-md bg-gradient-to-r from-indigo-600 to-emerald-500 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-xs whitespace-nowrap">
                                        {tool.badgeText}
                                      </span>
                                    ) : (
                                      <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                                        {dict.categories[tool.category]}
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="mt-5 font-display text-base font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                    {localized.name}
                                  </h3>
                                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                    {localized.desc}
                                  </p>
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-3.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                  <span>Launch Tool</span>
                                  <ArrowRight
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                                  />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </div>
                )}

                {/* Rich 450+ Word SEO & FAQ Section */}
                <WhyOmniToolzSection />
              </div>
            ) : (
              /* Active Tool Workspace */
              <div className="space-y-6">
                {/* Quick In-Category Tool Switcher Strip */}
                {currentMeta && (
                  <nav
                    aria-label="Related category tools"
                    className="no-print flex items-center gap-2 overflow-x-auto pb-1"
                  >
                    {TOOLS_CATALOG.filter((t) => t.category === currentMeta.category).map((sibling) => {
                      const isCurr = sibling.id === activeTool;
                      return (
                        <button
                          key={sibling.id}
                          type="button"
                          onClick={() => selectTool(sibling.id)}
                          className={`min-h-[48px] rounded-xl px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                            isCurr
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                          }`}
                        >
                          {dict.tools[sibling.id].name}
                        </button>
                      );
                    })}
                  </nav>
                )}

                {/* Breadcrumb & Tool Title */}
                <section
                  aria-label="Active tool header"
                  className="no-print flex flex-col justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <button
                        type="button"
                        onClick={() => selectTool(null)}
                        className="inline-flex min-h-[48px] items-center gap-1.5 rounded-lg pr-2 font-medium hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        {dict.allTools}
                      </button>
                      <span aria-hidden="true">/</span>
                      <span>{currentMeta ? dict.categories[currentMeta.category] : ''}</span>
                    </div>
                    <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {dict.tools[activeTool].name}
                    </h1>
                    <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                      {dict.tools[activeTool].desc}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Local Browser Processing</span>
                  </div>
                </section>

                {/* Tool Interactive Viewport (Lazy Loaded) */}
                <Suspense
                  fallback={
                    <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-8 text-sm font-medium text-slate-500">
                      Loading workspace...
                    </div>
                  }
                >
                  <div>{renderActiveTool(activeTool)}</div>
                </Suspense>

                {/* SEO How-To & FAQ Accordion */}
                {currentMeta && (
                  <Suspense fallback={null}>
                    <SeoGuideAccordion
                      tool={currentMeta}
                      howToTitle={dict.howToUse}
                      faqTitle={dict.faqTitle}
                    />
                  </Suspense>
                )}
              </div>
            )}

          </div>
        </main>
      </div>

      <Footer
        dict={dict}
        isInstalled={isInstalled}
        onInstallClick={handleInstallClick}
        onOpenModal={setActiveModal}
      />

      {/* Fixed Bottom Shortcut Bar */}
      <nav
        aria-label="Quick Studio Shortcuts"
        className="no-print fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around gap-2 backdrop-blur-xl"
      >
        {[
          {
            id: 'all',
            label: 'All',
            ariaLabel: 'Show all 18 OmniToolz utilities',
            Icon: LayoutGrid,
            active: activeTool === null && categoryFilter === 'all',
            onClick: () => {
              setCategoryFilter('all');
              selectTool(null);
            },
          },
          {
            id: 'image',
            label: 'Image',
            ariaLabel: 'Open Image Studio',
            Icon: ImageIcon,
            active: (activeTool ? currentMeta?.category : categoryFilter) === 'image',
            onClick: () => selectTool('image-compressor'),
          },
          {
            id: 'pdf',
            label: 'PDF',
            ariaLabel: 'Open PDF Studio',
            Icon: FileText,
            active: (activeTool ? currentMeta?.category : categoryFilter) === 'pdf',
            onClick: () => selectTool('images-to-pdf'),
          },
          {
            id: 'creator',
            label: 'QR',
            ariaLabel: 'Open QR Code Studio',
            Icon: QrCode,
            active: (activeTool ? currentMeta?.category : categoryFilter) === 'creator',
            onClick: () => selectTool('qr-studio'),
          },
          {
            id: 'calculator',
            label: 'Calc',
            ariaLabel: 'Open Smart Calculators',
            Icon: Calculator,
            active: (activeTool ? currentMeta?.category : categoryFilter) === 'calculator',
            onClick: () => selectTool('age-calculator'),
          },
        ].map(({ id, label, ariaLabel, Icon, active, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            aria-label={ariaLabel}
            className={`flex min-h-[48px] min-w-[48px] flex-1 max-w-[88px] flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl transition ${
              active
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-semibold whitespace-nowrap">{label}</span>
          </button>
        ))}
      </nav>

      {activeModal && (
        <Suspense fallback={null}>
          <StudioModals activeModal={activeModal} onClose={() => setActiveModal(null)} />
        </Suspense>
      )}

      {/* Offline PWA Notification Toast */}
      {!isOnline && (
        <div className="no-print fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          <WifiOff className="h-4 w-4" aria-hidden="true" />
          <span>Offline Mode — Local Studio Tools Remain Ready</span>
        </div>
      )}
    </div>
  );
}

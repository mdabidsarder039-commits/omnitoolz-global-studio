import React from 'react';
import {
  ArrowRightLeft,
  Calculator,
  Calendar,
  FileImage,
  FileText,
  HeartPulse,
  ImageDown,
  KeyRound,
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
  X,
  Youtube,
} from 'lucide-react';
import { UiDictionary } from '../../data/i18n';
import { TOOLS_CATALOG } from '../../data/toolsCatalog';
import { ModalType, ToolCategory, ToolId } from '../../types/studio';

interface SidebarProps {
  activeTool: ToolId | null;
  onSelectTool: (id: ToolId | null) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  dict: UiDictionary;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenModal: (m: ModalType) => void;
}

const TOOL_ICONS: Record<ToolId, React.ComponentType<{ className?: string }>> = {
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

const CATEGORIES: ToolCategory[] = ['image', 'pdf', 'creator', 'calculator'];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTool,
  onSelectTool,
  searchQuery,
  onSearchChange,
  dict,
  mobileOpen,
  onCloseMobile,
  onOpenModal,
}) => {
  const q = searchQuery.trim().toLowerCase();

  const content = (
    <nav aria-label="Studio tools navigation" className="flex h-full flex-col justify-between bg-slate-50/80 dark:bg-[#090D16] p-4">
      <div className="space-y-4 overflow-y-auto pr-1">
        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search sidebar tools"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={dict.searchPlaceholder}
            className="min-h-[48px] w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 pl-10 pr-3 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* All Tools Overview Button */}
        <button
          type="button"
          onClick={() => {
            onSelectTool(null);
            onCloseMobile();
          }}
          className={`flex min-h-[48px] w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
            activeTool === null
              ? 'bg-indigo-600 text-white'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70'
          }`}
        >
          <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{dict.allTools}</span>
        </button>

        {/* Categorized Tool Links */}
        {CATEGORIES.map((cat) => {
          const items = TOOLS_CATALOG.filter((t) => {
            if (t.category !== cat) return false;
            if (!q) return true;
            const localName = dict.tools[t.id].name.toLowerCase();
            return localName.includes(q) || t.name.toLowerCase().includes(q);
          });
          if (items.length === 0) return null;

          return (
            <div key={cat} className="space-y-2">
              <div className="px-3 pt-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {dict.categories[cat]}
              </div>
              {items.map((tool) => {
                const Icon = TOOL_ICONS[tool.id];
                const isActive = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      onSelectTool(tool.id);
                      onCloseMobile();
                    }}
                    className={`flex min-h-[48px] w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{dict.tools[tool.id].name}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Sidebar Bottom Studio Info */}
      <div className="mt-4 border-t border-slate-200 dark:border-slate-800 pt-3">
        <button
          type="button"
          onClick={() => {
            onOpenModal('about');
            onCloseMobile();
          }}
          className="flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 text-left transition hover:border-indigo-500"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
              {dict.aboutFounder}
            </div>
            <div className="truncate text-[11px] text-slate-500">
              Zero-Upload Studio
            </div>
          </div>
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-[264px] shrink-0 border-r border-slate-200 dark:border-slate-800 lg:block">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{content}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden"
          onClick={onCloseMobile}
        >
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Tools menu"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090D16]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4">
              <span className="font-display text-sm font-bold text-slate-900 dark:text-white whitespace-nowrap">
                OmniToolz
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{content}</div>
          </div>
        </div>
      )}
    </>
  );
};

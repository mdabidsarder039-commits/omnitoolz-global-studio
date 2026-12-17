import React from 'react';
import { ChevronDown, Crown, Menu, Moon, Sun } from 'lucide-react';
import { LANGUAGES } from '../../data/i18n';
import { LanguageCode, ModalType } from '../../types/studio';
import { ThemeMode } from '../../hooks/useTheme';

interface HeaderProps {
  lang: LanguageCode;
  onChangeLang: (l: LanguageCode) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenModal: (m: ModalType) => void;
  onOpenMobileMenu: () => void;
  onResetHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  onOpenModal,
  onOpenMobileMenu,
  onResetHome,
}) => {
  return (
    <header className="no-print sticky top-0 z-40 flex h-16 w-full items-center justify-between gap-1.5 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#090D16]/90 px-2 backdrop-blur-xl sm:gap-2 sm:px-6">
      {/* Left: Menu Icon + Logo Icon + Short "OmniToolz" */}
      <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open tools navigation menu"
          className="inline-flex min-h-[48px] w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800 sm:min-w-[48px] lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onResetHome}
          aria-label="OmniToolz Global Studio Home"
          className="flex min-h-[48px] items-center gap-1.5 rounded-xl pr-0.5 text-left whitespace-nowrap shrink-0 sm:gap-2 sm:pr-1"
        >
          <svg
            width="24"
            height="24"
            className="h-6 w-6 shrink-0 sm:h-8 sm:w-8"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <rect width="64" height="64" rx="16" fill="#4F46E5" />
            <circle cx="32" cy="32" r="15" stroke="#FFFFFF" strokeWidth="4.5" />
            <path d="M32 22V42M22 32H42" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
            <circle cx="32" cy="32" r="4" fill="#FFFFFF" />
          </svg>
          <span className="font-display text-[13px] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 sm:text-base">
            OmniToolz
          </span>
        </button>
      </div>

      {/* Right: Compact Language Dropdown (EN), Theme Toggle, Pro Button */}
      <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
        <div className="relative inline-flex min-h-[48px] min-w-[44px] items-center justify-center gap-0.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:border-slate-300 dark:hover:border-slate-700 sm:min-w-[52px] sm:gap-1 sm:px-2.5">
          <span className="uppercase">{lang}</span>
          <ChevronDown className="h-3 w-3 text-slate-400 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          <select
            aria-label="Select display language"
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.code.toUpperCase()} — {l.nativeName}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex min-h-[48px] w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800 sm:min-w-[48px]"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onOpenModal('pro')}
          aria-label="Open OmniToolz Pro membership details"
          className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-1 rounded-full bg-indigo-600 px-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 whitespace-nowrap shrink-0 sm:gap-1.5 sm:px-3.5"
        >
          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Pro</span>
        </button>
      </div>
    </header>
  );
};

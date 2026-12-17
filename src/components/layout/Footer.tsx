import React from 'react';
import { UiDictionary } from '../../data/i18n';
import { ModalType } from '../../types/studio';

interface FooterProps {
  dict: UiDictionary;
  isInstalled: boolean;
  onInstallClick: () => void;
  onOpenModal: (m: ModalType) => void;
}

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/share/1DqF4SsgCh/',
    label: 'Md Abid Sarder on Facebook',
    svgPath:
      'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/md-abid-sarder-abb505456',
    label: 'Md Abid Sarder on LinkedIn',
    svgPath:
      'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@mdabidsardar880',
    label: 'Md Abid Sarder on YouTube',
    svgPath:
      'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
];

export const Footer: React.FC<FooterProps> = ({
  dict,
  isInstalled,
  onInstallClick,
  onOpenModal,
}) => {
  return (
    <footer className="no-print mt-12 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#090D16] px-4 pt-8 pb-24 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="font-display text-base font-bold text-slate-900 dark:text-white">
            {dict.brandName}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Founded, Owned &amp; Created by <strong>Md Abid Sarder</strong> | Contact:{' '}
            <a
              href="mailto:mdabidsarder039@gmail.com"
              className="inline-flex min-h-[48px] items-center font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              mdabidsarder039@gmail.com
            </a>
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:justify-end">
          <nav
            aria-label="Footer legal and studio links"
            className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            {!isInstalled && (
              <button
                type="button"
                onClick={onInstallClick}
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg px-3 font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:underline whitespace-nowrap"
              >
                {dict.installApp}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenModal('about')}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg px-3 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white hover:underline whitespace-nowrap"
            >
              {dict.aboutFounder}
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('privacy')}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg px-3 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white hover:underline whitespace-nowrap"
            >
              {dict.privacyPolicy}
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('terms')}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg px-3 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white hover:underline whitespace-nowrap"
            >
              {dict.termsOfService}
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('contact')}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg px-3 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white hover:underline whitespace-nowrap"
            >
              {dict.contactUs}
            </button>
          </nav>

          {/* Authority Social Links */}
          <nav aria-label="Official social profiles" className="flex items-center gap-2">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.name}
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 transition hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={social.svgPath} />
                </svg>
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto mt-6 flex max-w-6xl items-center justify-end border-t border-slate-200/70 dark:border-slate-800/70 pt-3">
        <span className="inline-block rounded bg-slate-200/70 dark:bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
          v2.1-DirectSave
        </span>
      </div>
    </footer>
  );
};

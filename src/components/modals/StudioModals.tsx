import React, { useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
  UserCheck,
  X,
} from 'lucide-react';
import { ModalType } from '../../types/studio';

interface StudioModalsProps {
  activeModal: ModalType;
  onClose: () => void;
}

export const StudioModals: React.FC<StudioModalsProps> = ({ activeModal, onClose }) => {
  const [proCurrency, setProCurrency] = useState<'USD' | 'BDT'>('USD');
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (!activeModal) return null;

  const copyFounderEmail = async () => {
    await navigator.clipboard.writeText('mdabidsarder039@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 text-slate-900 dark:text-slate-100 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
        >
          <X className="h-5 w-5" />
        </button>

        {activeModal === 'pro' && (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Crown className="h-4 w-4" />
                OmniToolz Global Studio Pro
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">
                Upgrade to OmniToolz Pro
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Ad-free studio workspace, priority commercial support, and unlimited batch exports.
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4">
              <div>
                <div className="text-xs font-medium text-slate-500">Monthly Pro Membership</div>
                <div className="mt-1 font-mono text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {proCurrency === 'USD' ? '$4.99' : '৳299'}
                  <span className="text-sm font-normal text-slate-500"> / month</span>
                </div>
              </div>

              <div className="flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => setProCurrency('USD')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    proCurrency === 'USD'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  USD ($)
                </button>
                <button
                  type="button"
                  onClick={() => setProCurrency('BDT')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    proCurrency === 'BDT'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  BDT (৳)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-sm font-bold">Free Studio</div>
                <div className="text-xs text-slate-500">All 18 tools · Browser-local</div>
                <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-500" /> Full access to 18 native tools</li>
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-500" /> 100% zero server uploads</li>
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-500" /> Ad-supported workspace</li>
                </ul>
              </div>
              <div className="rounded-xl border border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 p-4">
                <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  OmniToolz Pro
                </div>
                <div className="text-xs text-slate-500">For freelancers, agencies & creators</div>
                <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-200">
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-500" /> Zero advertisements across all tools</li>
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-500" /> Commercial white-label Invoice & CV PDFs</li>
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-500" /> Direct founder priority support</li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              <a
                href="mailto:mdabidsarder039@gmail.com?subject=OmniToolz%20Pro%20Membership%20Inquiry"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Mail className="h-4 w-4" />
                Contact Founder Md Abid Sarder
              </a>
              <button
                type="button"
                onClick={copyFounderEmail}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {copiedEmail ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                {copiedEmail ? 'Copied Email' : 'mdabidsarder039@gmail.com'}
              </button>
            </div>
          </div>
        )}

        {activeModal === 'about' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white font-display text-lg font-extrabold">
                MA
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">About the Founder & Vision</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Md Abid Sarder — Sole Founder, Owner & Creator of OmniToolz Global Studio
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <p>
                <strong>OmniToolz Global Studio</strong> was founded, built, and solely owned by{' '}
                <strong>Md Abid Sarder</strong> with a clear engineering vision: everyday file,
                image, PDF, creator, and business productivity tools should be instantaneous,
                commercial-grade, and 100% private by architecture.
              </p>
              <p>
                Most online utility websites upload your confidential invoices, passports, resumes,
                and photos to remote servers. OmniToolz flips that model completely—every tool
                runs locally inside your browser using native HTML5 Canvas, Web Crypto APIs, and
                deterministic TypeScript engines.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <UserCheck className="h-4 w-4" />
                  Ownership & Leadership
                </div>
                <p className="mt-1 text-sm font-bold">Md Abid Sarder</p>
                <p className="text-xs text-slate-500">Sole Founder, Owner & Lead Architect</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <Mail className="h-4 w-4" />
                  Official Business & Support
                </div>
                <p className="mt-1 font-mono text-xs font-semibold">mdabidsarder039@gmail.com</p>
                <button
                  type="button"
                  onClick={copyFounderEmail}
                  className="mt-2 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {copiedEmail ? 'Email Copied!' : 'Copy Official Email'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeModal === 'privacy' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Privacy Policy</h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <p>
                <strong>Zero-Upload Guarantee:</strong> OmniToolz Global Studio processes all
                images, PDFs, invoices, resumes, QR codes, passwords, and text strictly inside your
                local browser memory. No files or documents are transmitted to our servers.
              </p>
              <p>
                <strong>Local Storage Preferences:</strong> Theme mode, selected language, and
                optional Invoice/Resume drafts are stored locally in your browser&apos;s{' '}
                <code className="font-mono text-xs">localStorage</code> for convenience and can be
                cleared at any time.
              </p>
              <p>
                <strong>Advertising & Analytics:</strong> If Google AdSense is enabled on public
                placements, standard third-party ad cookies may apply in accordance with Google&apos;s
                privacy terms. For privacy questions, contact founder{' '}
                <strong>Md Abid Sarder</strong> at{' '}
                <a href="mailto:mdabidsarder039@gmail.com" className="text-indigo-600 underline">
                  mdabidsarder039@gmail.com
                </a>
                .
              </p>
            </div>
          </div>
        )}

        {activeModal === 'terms' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Lock className="h-5 w-5" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Terms of Service</h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <p>
                OmniToolz Global Studio is owned and operated solely by{' '}
                <strong>Md Abid Sarder</strong>. All 18 browser-based utilities are provided free
                for personal and commercial productivity workflows.
              </p>
              <p>
                Because processing occurs client-side on your own hardware, you retain 100%
                ownership and responsibility for all images, invoices, resumes, QR codes, and
                documents generated using the studio.
              </p>
              <p>
                Health (BMI/TDEE) and financial (margin/tax) calculators provide informational
                estimates and do not substitute certified medical or accounting advice.
              </p>
            </div>
          </div>
        )}

        {activeModal === 'contact' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Contact Us</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Reach out directly to Sole Founder & Owner <strong>Md Abid Sarder</strong> for Pro
              licensing, custom enterprise utilities, partnership inquiries, or technical support.
            </p>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 space-y-3">
              <div className="text-xs text-slate-500">Official Founder Email</div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">
                  mdabidsarder039@gmail.com
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={copyFounderEmail}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium"
                  >
                    {copiedEmail ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedEmail ? 'Copied' : 'Copy'}
                  </button>
                  <a
                    href="mailto:mdabidsarder039@gmail.com?subject=OmniToolz%20Global%20Studio%20Support"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Send Email
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeModal === 'install-guide' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Smartphone className="h-5 w-5" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Install OmniToolz Studio App
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Install OmniToolz Global Studio on your device for instant offline access and a
              distraction-free standalone workspace:
            </p>
            <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 text-sm text-slate-700 dark:text-slate-200">
              <div>
                <strong>iPhone / iPad (Safari):</strong> Tap the <strong>Share</strong> icon in
                the Safari toolbar, then scroll down and select{' '}
                <strong>Add to Home Screen</strong>.
              </div>
              <div>
                <strong>Chrome / Edge (Desktop & Android):</strong> Open the browser menu (⋮) and
                click <strong>Install OmniToolz Global Studio</strong> or the install icon in the
                address bar.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

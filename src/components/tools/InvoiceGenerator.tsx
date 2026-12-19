import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';

interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

type CurrencyCode = 'USD' | 'BDT' | 'EUR' | 'GBP';

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  BDT: '৳',
  EUR: '€',
  GBP: '£',
};

interface InvoiceData {
  companyName: string;
  companyEmail: string;
  companyAddress: string;
  companyLogo: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientAddress: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: 'Unpaid' | 'Paid' | 'Draft';
  currency: CurrencyCode;
  taxRate: number;
  discountRate: number;
  notes: string;
  items: InvoiceItem[];
}

const DEFAULT_INVOICE: InvoiceData = {
  companyName: 'OmniToolz Digital Solutions',
  companyEmail: 'mdabidsarder039@gmail.com',
  companyAddress: 'Dhaka, Bangladesh · Global Remote Studio',
  companyLogo: '',
  clientName: 'Alex Morgan',
  clientCompany: 'Northstar Commerce Ltd.',
  clientEmail: 'mdabidsarder039@gmail.com',
  clientAddress: '240 Market Street, Suite 400, San Francisco, CA',
  invoiceNumber: 'INV-2026-0142',
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  status: 'Unpaid',
  currency: 'USD',
  taxRate: 5,
  discountRate: 0,
  notes: 'Thank you for your business. Please remit payment within 14 days via bank transfer or card.',
  items: [
    { id: '1', description: 'UI/UX Product Architecture & Design System', qty: 1, rate: 1200 },
    { id: '2', description: 'Responsive Frontend Engineering (React + TS)', qty: 18, rate: 65 },
  ],
};

export const InvoiceGenerator: React.FC = () => {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [data, setData] = useState<InvoiceData>(() => {
    try {
      const saved = localStorage.getItem('omnitoolz-invoice-draft');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return DEFAULT_INVOICE;
  });

  useEffect(() => {
    try {
      localStorage.setItem('omnitoolz-invoice-draft', JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  const sym = CURRENCY_SYMBOLS[data.currency];
  const subtotal = data.items.reduce((sum, item) => sum + item.qty * item.rate, 0);
  const discountAmount = subtotal * (data.discountRate / 100);
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxableAmount * (data.taxRate / 100);
  const grandTotal = taxableAmount + taxAmount;

  const formatMoney = (n: number) =>
    `${sym}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  };

  const addItem = () => {
    setData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: String(Date.now()), description: 'Consulting / Service Item', qty: 1, rate: 100 },
      ],
    }));
  };

  const removeItem = (id: string) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((i) => i.id !== id) : prev.items,
    }));
  };

  const handleLogoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setData((prev) => ({ ...prev, companyLogo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left Editor Panel (Hidden in Print) */}
      <div className="no-print space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 xl:col-span-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Invoice Details
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setData(DEFAULT_INVOICE)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Printer className="h-3.5 w-3.5" />
              Save PDF / Print
            </button>
          </div>
        </div>

        {/* Meta Row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Invoice #
            </label>
            <input
              type="text"
              value={data.invoiceNumber}
              onChange={(e) => setData({ ...data, invoiceNumber: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Currency
            </label>
            <select
              value={data.currency}
              onChange={(e) => setData({ ...data, currency: e.target.value as CurrencyCode })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="USD">USD ($)</option>
              <option value="BDT">BDT (৳)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Status
            </label>
            <select
              value={data.status}
              onChange={(e) =>
                setData({ ...data, status: e.target.value as 'Unpaid' | 'Paid' | 'Draft' })
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="Unpaid">Unpaid</option>
              <option value="Paid">Paid</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Issue Date
            </label>
            <input
              type="date"
              value={data.issueDate}
              onChange={(e) => setData({ ...data, issueDate: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Due Date
            </label>
            <input
              type="date"
              value={data.dueDate}
              onChange={(e) => setData({ ...data, dueDate: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Sender / Company Info */}
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              From (Your Business)
            </span>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleLogoUpload(f);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {data.companyLogo ? 'Change Logo' : 'Add Logo'}
            </button>
          </div>
          <input
            type="text"
            value={data.companyName}
            onChange={(e) => setData({ ...data, companyName: e.target.value })}
            placeholder="Business / Freelancer Name"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={data.companyEmail}
              onChange={(e) => setData({ ...data, companyEmail: e.target.value })}
              placeholder="Email"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={data.companyAddress}
              onChange={(e) => setData({ ...data, companyAddress: e.target.value })}
              placeholder="Address"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Client Info */}
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
            Bill To (Client)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={data.clientName}
              onChange={(e) => setData({ ...data, clientName: e.target.value })}
              placeholder="Client Contact Name"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={data.clientCompany}
              onChange={(e) => setData({ ...data, clientCompany: e.target.value })}
              placeholder="Client Company"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={data.clientEmail}
              onChange={(e) => setData({ ...data, clientEmail: e.target.value })}
              placeholder="Client Email"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={data.clientAddress}
              onChange={(e) => setData({ ...data, clientAddress: e.target.value })}
              placeholder="Client Address"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Line Items
            </span>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Row
            </button>
          </div>
          <div className="space-y-2">
            {data.items.map((item) => (
              <div key={item.id} className="grid grid-cols-12 items-center gap-1.5">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                  placeholder="Description"
                  className="col-span-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="number"
                  min={0}
                  value={item.qty}
                  onChange={(e) => updateItem(item.id, 'qty', Number(e.target.value))}
                  className="col-span-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.rate}
                  onChange={(e) => updateItem(item.id, 'rate', Number(e.target.value))}
                  className="col-span-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove line item"
                  className="col-span-1 flex justify-center text-rose-500 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tax, Discount, Notes */}
        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Discount (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={data.discountRate}
              onChange={(e) => setData({ ...data, discountRate: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Tax / VAT (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={data.taxRate}
              onChange={(e) => setData({ ...data, taxRate: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Payment Terms / Notes
          </label>
          <textarea
            rows={2}
            value={data.notes}
            onChange={(e) => setData({ ...data, notes: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Right Live Paper Preview (Also Print Target) */}
      <div className="xl:col-span-7">
        <div className="print-only-container rounded-xl border border-slate-200 dark:border-slate-800 bg-white p-8 text-slate-900 shadow-sm sm:p-10">
          {/* Paper Header */}
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-6">
            <div className="flex items-start gap-4">
              {data.companyLogo && (
                <img
                  src={data.companyLogo}
                  alt="Company Logo"
                  className="h-14 w-14 rounded-lg object-contain border border-slate-100"
                />
              )}
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  {data.companyName || 'Your Business Name'}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{data.companyEmail}</p>
                <p className="text-xs text-slate-500">{data.companyAddress}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold tracking-tight text-indigo-600">INVOICE</div>
              <div className="mt-1 font-mono text-xs font-medium text-slate-600">
                #{data.invoiceNumber}
              </div>
              <div className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-700">
                Status: {data.status}
              </div>
            </div>
          </div>

          {/* Client & Dates */}
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Bill To
              </div>
              <div className="mt-1.5 text-sm font-bold text-slate-900">{data.clientName}</div>
              <div className="text-xs font-medium text-slate-700">{data.clientCompany}</div>
              <div className="mt-0.5 text-xs text-slate-500">{data.clientEmail}</div>
              <div className="text-xs text-slate-500">{data.clientAddress}</div>
            </div>
            <div className="space-y-1.5 text-xs sm:text-right">
              <div className="flex justify-between sm:justify-end sm:gap-6">
                <span className="text-slate-400">Issue Date:</span>
                <span className="font-mono font-medium text-slate-800 tabular-nums">
                  {data.issueDate}
                </span>
              </div>
              <div className="flex justify-between sm:justify-end sm:gap-6">
                <span className="text-slate-400">Due Date:</span>
                <span className="font-mono font-medium text-slate-800 tabular-nums">
                  {data.dueDate}
                </span>
              </div>
              <div className="flex justify-between sm:justify-end sm:gap-6">
                <span className="text-slate-400">Currency:</span>
                <span className="font-mono font-medium text-slate-800">{data.currency}</span>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mt-8 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 font-semibold">Item Description</th>
                  <th className="py-2.5 text-right font-semibold">Qty</th>
                  <th className="py-2.5 text-right font-semibold">Rate</th>
                  <th className="py-2.5 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4 font-medium text-slate-800">{item.description}</td>
                    <td className="py-3 text-right font-mono text-slate-600 tabular-nums">
                      {item.qty}
                    </td>
                    <td className="py-3 text-right font-mono text-slate-600 tabular-nums">
                      {formatMoney(item.rate)}
                    </td>
                    <td className="py-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {formatMoney(item.qty * item.rate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary Math */}
          <div className="mt-6 flex justify-end border-t border-slate-200 pt-5">
            <div className="w-full max-w-xs space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatMoney(subtotal)}</span>
              </div>
              {data.discountRate > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount ({data.discountRate}%)</span>
                  <span className="font-mono tabular-nums">-{formatMoney(discountAmount)}</span>
                </div>
              )}
              {data.taxRate > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Tax / VAT ({data.taxRate}%)</span>
                  <span className="font-mono tabular-nums">{formatMoney(taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
                <span>Total Due</span>
                <span className="font-mono text-indigo-600 tabular-nums">
                  {formatMoney(grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {data.notes && (
            <div className="mt-8 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <div className="font-semibold text-slate-700">Notes & Terms</div>
              <p className="mt-1 leading-relaxed">{data.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

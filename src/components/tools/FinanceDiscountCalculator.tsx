import React, { useState } from 'react';
import { Percent, RotateCcw, Tag, TrendingUp } from 'lucide-react';

type CalcTab = 'discount' | 'margin' | 'percent';

export const FinanceDiscountCalculator: React.FC = () => {
  const [tab, setTab] = useState<CalcTab>('discount');

  // Discount state
  const [origPrice, setOrigPrice] = useState<number>(120);
  const [discPct, setDiscPct] = useState<number>(25);
  const [taxPct, setTaxPct] = useState<number>(5);

  // Margin state
  const [cost, setCost] = useState<number>(45);
  const [revenue, setRevenue] = useState<number>(90);

  // Percentage state
  const [pctX, setPctX] = useState<number>(15);
  const [pctY, setPctY] = useState<number>(400);
  const [changeFrom, setChangeFrom] = useState<number>(200);
  const [changeTo, setChangeTo] = useState<number>(260);

  // Discount Math
  const savings = origPrice * (discPct / 100);
  const afterDisc = Math.max(0, origPrice - savings);
  const taxAmt = afterDisc * (taxPct / 100);
  const finalPrice = afterDisc + taxAmt;

  // Margin Math
  const profit = revenue - cost;
  const marginPct = revenue > 0 ? (profit / revenue) * 100 : 0;
  const markupPct = cost > 0 ? (profit / cost) * 100 : 0;

  // Percentage Math
  const xPercentOfY = (pctX / 100) * pctY;
  const xIsWhatPctOfY = pctY > 0 ? (pctX / pctY) * 100 : 0;
  const pctChange = changeFrom !== 0 ? ((changeTo - changeFrom) / Math.abs(changeFrom)) * 100 : 0;

  const handleReset = () => {
    setOrigPrice(120);
    setDiscPct(25);
    setTaxPct(5);
    setCost(45);
    setRevenue(90);
    setPctX(15);
    setPctY(400);
    setChangeFrom(200);
    setChangeTo(260);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
          {[
            { id: 'discount', label: 'Discount & Tax', Icon: Tag },
            { id: 'margin', label: 'Profit Margin & Markup', Icon: TrendingUp },
            { id: 'percent', label: 'Percentage Explorer', Icon: Percent },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as CalcTab)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All Inputs
        </button>
      </div>

      {tab === 'discount' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Original Price
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={origPrice}
                onChange={(e) => setOrigPrice(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Discount (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={discPct}
                onChange={(e) => setDiscPct(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Sales Tax / VAT (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={taxPct}
                onChange={(e) => setTaxPct(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 sm:grid-cols-3 lg:col-span-7">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Final Payable Price</div>
              <div className="mt-1.5 font-mono text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {finalPrice.toFixed(2)}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Includes {taxAmt.toFixed(2)} tax</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">You Save</div>
              <div className="mt-1.5 font-mono text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {savings.toFixed(2)}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">{discPct}% off original</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Pre-Tax Subtotal</div>
              <div className="mt-1.5 font-mono text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {afterDisc.toFixed(2)}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Before VAT/Tax</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'margin' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Unit Cost (COGS)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={cost}
                onChange={(e) => setCost(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Selling Price (Revenue)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={revenue}
                onChange={(e) => setRevenue(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 sm:grid-cols-3 lg:col-span-7">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Net Gross Profit</div>
              <div
                className={`mt-1.5 font-mono text-3xl font-extrabold tabular-nums ${
                  profit >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {profit.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Profit Margin</div>
              <div className="mt-1.5 font-mono text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {marginPct.toFixed(1)}%
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Profit / Revenue</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Cost Markup</div>
              <div className="mt-1.5 font-mono text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {markupPct.toFixed(1)}%
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Profit / Cost</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'percent' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Basic Percentage & Ratio
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-500">Value X</label>
                <input
                  type="number"
                  value={pctX}
                  onChange={(e) => setPctX(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-500">Value Y</label>
                <input
                  type="number"
                  value={pctY}
                  onChange={(e) => setPctY(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
            </div>
            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{pctX}% of {pctY}</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {xPercentOfY.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{pctX} is what % of {pctY}</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {xIsWhatPctOfY.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Percentage Increase / Decrease
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-500">From Initial</label>
                <input
                  type="number"
                  value={changeFrom}
                  onChange={(e) => setChangeFrom(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-500">To New Value</label>
                <input
                  type="number"
                  value={changeTo}
                  onChange={(e) => setChangeTo(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
              <div className="text-xs text-slate-500">Net Percentage Change</div>
              <div
                className={`mt-1 font-mono text-2xl font-extrabold tabular-nums ${
                  pctChange >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {pctChange >= 0 ? `+${pctChange.toFixed(2)}%` : `${pctChange.toFixed(2)}%`}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

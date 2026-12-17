import React, { useMemo, useState } from 'react';
import { Calendar, Clock, RotateCcw } from 'lucide-react';

function diffCalendar(startStr: string, endStr: string) {
  const start = new Date(`${startStr}T00:00:00`);
  const end = new Date(`${endStr}T00:00:00`);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;

  const swapped = start > end;
  const from = swapped ? end : start;
  const to = swapped ? start : end;

  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();

  if (days < 0) {
    months--;
    const prevMonthLastDay = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const totalDays = Math.round((to.getTime() - from.getTime()) / 86400000);
  const totalWeeks = Math.floor(totalDays / 7);
  const remDays = totalDays % 7;
  const totalHours = totalDays * 24;
  const totalMinutes = totalHours * 60;

  // Next birthday from `to`
  let nextBday = new Date(to.getFullYear(), from.getMonth(), from.getDate());
  if (nextBday <= to) {
    nextBday = new Date(to.getFullYear() + 1, from.getMonth(), from.getDate());
  }
  const daysToBirthday = Math.round((nextBday.getTime() - to.getTime()) / 86400000);
  const bornWeekday = from.toLocaleDateString('en-US', { weekday: 'long' });

  // Business days count (Mon-Fri)
  let weekdays = 0;
  const cursor = new Date(from);
  while (cursor < to) {
    const d = cursor.getDay();
    if (d !== 0 && d !== 6) weekdays++;
    cursor.setDate(cursor.getDate() + 1);
    if (weekdays > 100000) break; // guard huge spans
  }

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    remDays,
    totalHours,
    totalMinutes,
    daysToBirthday,
    bornWeekday,
    weekdays,
    swapped,
  };
}

export const AgeDateCalculator: React.FC = () => {
  const today = new Date().toISOString().slice(0, 10);
  const [mode, setMode] = useState<'age' | 'diff'>('age');
  const [birthDate, setBirthDate] = useState<string>('1998-06-15');
  const [targetDate, setTargetDate] = useState<string>(today);
  const [endDate, setEndDate] = useState<string>(
    new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
  );

  const result = useMemo(
    () => diffCalendar(birthDate, mode === 'age' ? targetDate : endDate),
    [birthDate, targetDate, endDate, mode]
  );

  const handleReset = () => {
    setMode('age');
    setBirthDate('1998-06-15');
    setTargetDate(today);
    setEndDate(new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-5">
        <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setMode('age')}
            className={`rounded-md px-3 py-2 text-xs font-semibold transition ${
              mode === 'age'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Exact Age
          </button>
          <button
            type="button"
            onClick={() => setMode('diff')}
            className={`rounded-md px-3 py-2 text-xs font-semibold transition ${
              mode === 'diff'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Date Difference
          </button>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            {mode === 'age' ? 'Date of Birth' : 'Start Date'}
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            {mode === 'age' ? 'Age at Date (Default: Today)' : 'End Date'}
          </label>
          <div className="relative">
            <Clock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={mode === 'age' ? targetDate : endDate}
              onChange={(e) =>
                mode === 'age' ? setTargetDate(e.target.value) : setEndDate(e.target.value)
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {result?.swapped && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            Note: Start date is after target date; showing absolute span.
          </p>
        )}

        <button
          type="button"
          onClick={handleReset}
          className="flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Dates
        </button>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 lg:col-span-7">
        {result ? (
          <>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {mode === 'age' ? 'Exact Chronological Age' : 'Exact Calendar Difference'}
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums sm:text-4xl">
                  {result.years} <span className="text-base font-semibold text-slate-500">Years</span>
                </span>
                <span className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {result.months} <span className="text-sm font-medium text-slate-500">Months</span>
                </span>
                <span className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {result.days} <span className="text-sm font-medium text-slate-500">Days</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: 'Total Days', value: result.totalDays.toLocaleString() },
                {
                  label: 'Weeks + Days',
                  value: `${result.totalWeeks.toLocaleString()}w ${result.remDays}d`,
                },
                { label: 'Business Days (Mon–Fri)', value: result.weekdays.toLocaleString() },
                { label: 'Total Hours', value: result.totalHours.toLocaleString() },
                { label: 'Total Minutes', value: result.totalMinutes.toLocaleString() },
                mode === 'age'
                  ? { label: 'Next Birthday In', value: `${result.daysToBirthday} days` }
                  : { label: 'Start Weekday', value: result.bornWeekday },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3.5"
                >
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </div>
                  <div className="mt-1 font-mono text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex h-48 items-center justify-center text-sm text-slate-400">
            Select valid dates to calculate
          </div>
        )}
      </div>
    </div>
  );
};

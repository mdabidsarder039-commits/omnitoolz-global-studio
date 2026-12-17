import React, { useMemo, useState } from 'react';
import { Activity, HeartPulse, RotateCcw } from 'lucide-react';

type UnitSystem = 'metric' | 'imperial';

export const BmiHealthCalculator: React.FC = () => {
  const [units, setUnits] = useState<UnitSystem>('metric');
  const [heightCm, setHeightCm] = useState<number>(175);
  const [weightKg, setWeightKg] = useState<number>(70);
  const [heightFt, setHeightFt] = useState<number>(5);
  const [heightIn, setHeightIn] = useState<number>(9);
  const [weightLbs, setWeightLbs] = useState<number>(154);

  const [age, setAge] = useState<number>(27);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [activity, setActivity] = useState<number>(1.55);

  const handleReset = () => {
    setUnits('metric');
    setHeightCm(175);
    setWeightKg(70);
    setHeightFt(5);
    setHeightIn(9);
    setWeightLbs(154);
    setAge(27);
    setGender('male');
    setActivity(1.55);
  };

  const metrics = useMemo(() => {
    const cm = units === 'metric' ? heightCm : (heightFt * 12 + heightIn) * 2.54;
    const kg = units === 'metric' ? weightKg : weightLbs * 0.45359237;
    const m = cm / 100;
    if (m <= 0 || kg <= 0) return null;

    const bmi = kg / (m * m);
    const minHealthyKg = 18.5 * m * m;
    const maxHealthyKg = 24.9 * m * m;

    // Mifflin-St Jeor BMR
    const bmr =
      gender === 'male'
        ? 10 * kg + 6.25 * cm - 5 * age + 5
        : 10 * kg + 6.25 * cm - 5 * age - 161;
    const tdee = bmr * activity;

    let category = 'Normal Weight';
    let colorClass = 'text-emerald-600 dark:text-emerald-400';
    if (bmi < 18.5) {
      category = 'Underweight';
      colorClass = 'text-amber-600 dark:text-amber-400';
    } else if (bmi >= 25 && bmi < 30) {
      category = 'Overweight';
      colorClass = 'text-amber-600 dark:text-amber-400';
    } else if (bmi >= 30) {
      category = 'Obese';
      colorClass = 'text-rose-600 dark:text-rose-400';
    }

    const markerPct = Math.min(100, Math.max(0, ((bmi - 14) / (40 - 14)) * 100));

    return {
      bmi,
      category,
      colorClass,
      markerPct,
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      minHealthy:
        units === 'metric'
          ? `${minHealthyKg.toFixed(1)} kg`
          : `${(minHealthyKg / 0.45359237).toFixed(0)} lbs`,
      maxHealthy:
        units === 'metric'
          ? `${maxHealthyKg.toFixed(1)} kg`
          : `${(maxHealthyKg / 0.45359237).toFixed(0)} lbs`,
    };
  }, [units, heightCm, weightKg, heightFt, heightIn, weightLbs, age, gender, activity]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-5">
        <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setUnits('metric')}
            className={`rounded-md px-3 py-2 text-xs font-semibold transition ${
              units === 'metric'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Metric (cm / kg)
          </button>
          <button
            type="button"
            onClick={() => setUnits('imperial')}
            className={`rounded-md px-3 py-2 text-xs font-semibold transition ${
              units === 'imperial'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Imperial (ft-in / lbs)
          </button>
        </div>

        {units === 'metric' ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Height (cm)
              </label>
              <input
                type="number"
                min={50}
                max={260}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Weight (kg)
              </label>
              <input
                type="number"
                min={20}
                max={300}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Feet
              </label>
              <input
                type="number"
                min={2}
                max={8}
                value={heightFt}
                onChange={(e) => setHeightFt(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Inches
              </label>
              <input
                type="number"
                min={0}
                max={11}
                value={heightIn}
                onChange={(e) => setHeightIn(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Weight (lbs)
              </label>
              <input
                type="number"
                min={45}
                max={660}
                value={weightLbs}
                onChange={(e) => setWeightLbs(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Age (years)
            </label>
            <input
              type="number"
              min={10}
              max={110}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Biological Sex (BMR)
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as 'male' | 'female')}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Weekly Activity Level
          </label>
          <select
            value={activity}
            onChange={(e) => setActivity(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value={1.2}>Sedentary (Desk work, little exercise)</option>
            <option value={1.375}>Lightly Active (1–3 days/week)</option>
            <option value={1.55}>Moderately Active (3–5 days/week)</option>
            <option value={1.725}>Very Active (6–7 days/week)</option>
            <option value={1.9}>Athlete (Twice daily training)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Metrics
        </button>
      </div>

      <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 lg:col-span-7">
        {metrics && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Your Body Mass Index (BMI)
                </div>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-mono text-4xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {metrics.bmi.toFixed(1)}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${metrics.colorClass}`}>
                    <HeartPulse className="h-4 w-4" />
                    {metrics.category}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-500 dark:text-slate-400">Healthy Weight Range</div>
                <div className="mt-1 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {metrics.minHealthy} – {metrics.maxHealthy}
                </div>
              </div>
            </div>

            {/* BMI Spectrum Bar */}
            <div>
              <div className="relative h-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-amber-400 via-emerald-500 to-rose-500">
                <div
                  className="absolute top-0 h-full w-1 bg-slate-950 ring-2 ring-white"
                  style={{ left: `${metrics.markerPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-500">
                <span>Under (&lt;18.5)</span>
                <span>Normal (18.5–24.9)</span>
                <span>Over (25–29.9)</span>
                <span>Obese (30+)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Activity className="h-3.5 w-3.5 text-indigo-500" />
                  Basal Metabolic Rate
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {metrics.bmr.toLocaleString()} <span className="text-xs font-normal text-slate-500">kcal/day</span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">Maintenance Calories</div>
                <div className="mt-1 font-mono text-xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {metrics.tdee.toLocaleString()} <span className="text-xs font-normal text-slate-500">kcal/day</span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">Mild Fat Loss Target</div>
                <div className="mt-1 font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {Math.max(1200, metrics.tdee - 450).toLocaleString()}{' '}
                  <span className="text-xs font-normal text-slate-500">kcal/day</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, RefreshCw, RotateCcw, ShieldAlert, ShieldCheck, Shield } from 'lucide-react';

type GenMode = 'password' | 'passphrase' | 'pin';

const WORD_LIST = [
  'amber', 'anchor', 'atlas', 'beacon', 'breeze', 'canyon', 'cedar', 'cipher',
  'cobalt', 'compass', 'coral', 'cosmos', 'crisp', 'delta', 'ember', 'emerald',
  'falcon', 'fjord', 'flint', 'forest', 'galaxy', 'glacier', 'granite', 'harbor',
  'horizon', 'indigo', 'island', 'jasper', 'kinetic', 'lantern', 'lumen', 'meadow',
  'mercury', 'monarch', 'nebula', 'nordic', 'oasis', 'obsidian', 'omega', 'opal',
  'orbit', 'origin', 'osprey', 'pacific', 'pebble', 'phoenix', 'pioneer', 'prism',
  'quantum', 'quartz', 'raven', 'redwood', 'ridge', 'ripple', 'saffron', 'sapphire',
  'sequoia', 'signal', 'silver', 'solstice', 'sonic', 'spruce', 'summit', 'timber',
  'topaz', 'trident', 'tundra', 'vector', 'velvet', 'verge', 'vertex', 'voyager',
  'walnut', 'whisper', 'willow', 'zenith', 'zephyr',
];

function secureRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(arr);
    val = arr[0];
  } while (val >= limit);
  return val % max;
}

export const PasswordGenerator: React.FC = () => {
  const [mode, setMode] = useState<GenMode>('password');
  const [length, setLength] = useState<number>(18);
  const [wordCount, setWordCount] = useState<number>(4);
  const [pinLen, setPinLen] = useState<number>(6);
  const [upper, setUpper] = useState<boolean>(true);
  const [lower, setLower] = useState<boolean>(true);
  const [numbers, setNumbers] = useState<boolean>(true);
  const [symbols, setSymbols] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(true);

  const [primary, setPrimary] = useState<string>('');
  const [batch, setBatch] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const buildOne = useCallback((): string => {
    if (mode === 'pin') {
      let pin = '';
      for (let i = 0; i < pinLen; i++) pin += String(secureRandomInt(10));
      return pin;
    }

    if (mode === 'passphrase') {
      const words: string[] = [];
      for (let i = 0; i < wordCount; i++) {
        const w = WORD_LIST[secureRandomInt(WORD_LIST.length)];
        words.push(w[0].toUpperCase() + w.slice(1));
      }
      return `${words.join('-')}-${secureRandomInt(90) + 10}`;
    }

    let charset = '';
    let u = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let l = 'abcdefghijklmnopqrstuvwxyz';
    let n = '0123456789';
    const s = '!@#$%^&*()-_=+[]{}|;:,.<>?';

    if (excludeAmbiguous) {
      u = u.replace(/[IO]/g, '');
      l = l.replace(/[lo]/g, '');
      n = n.replace(/[01]/g, '');
    }

    if (upper) charset += u;
    if (lower) charset += l;
    if (numbers) charset += n;
    if (symbols) charset += s;
    if (!charset) charset = l + n;

    let out = '';
    for (let i = 0; i < length; i++) {
      out += charset[secureRandomInt(charset.length)];
    }
    return out;
  }, [mode, length, wordCount, pinLen, upper, lower, numbers, symbols, excludeAmbiguous]);

  const regenerate = useCallback(() => {
    setPrimary(buildOne());
    setBatch([buildOne(), buildOne(), buildOne(), buildOne()]);
  }, [buildOne]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const entropyBits = (() => {
    if (mode === 'pin') return Math.round(pinLen * Math.log2(10));
    if (mode === 'passphrase') return Math.round(wordCount * Math.log2(WORD_LIST.length) + 6);
    let pool = 0;
    if (upper) pool += excludeAmbiguous ? 24 : 26;
    if (lower) pool += excludeAmbiguous ? 24 : 26;
    if (numbers) pool += excludeAmbiguous ? 8 : 10;
    if (symbols) pool += 26;
    if (!pool) pool = 36;
    return Math.round(length * Math.log2(pool));
  })();

  const strength =
    entropyBits >= 85
      ? { label: 'Very Strong', color: 'text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500', pct: 100, Icon: ShieldCheck }
      : entropyBits >= 60
      ? { label: 'Strong', color: 'text-indigo-600 dark:text-indigo-400', bar: 'bg-indigo-600', pct: 75, Icon: ShieldCheck }
      : entropyBits >= 38
      ? { label: 'Moderate', color: 'text-amber-600 dark:text-amber-400', bar: 'bg-amber-500', pct: 50, Icon: Shield }
      : { label: 'Basic (Short PIN/Pass)', color: 'text-rose-600 dark:text-rose-400', bar: 'bg-rose-500', pct: 25, Icon: ShieldAlert };

  const copyText = async (txt: string, id: string) => {
    await navigator.clipboard.writeText(txt);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleReset = () => {
    setMode('password');
    setLength(18);
    setWordCount(4);
    setPinLen(6);
    setUpper(true);
    setLower(true);
    setNumbers(true);
    setSymbols(true);
    setExcludeAmbiguous(true);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-7">
        {/* Primary Generated Display */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <div className="flex items-center justify-between gap-3">
            <code className="break-all font-mono text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
              {primary}
            </code>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={regenerate}
                aria-label="Regenerate"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => copyText(primary, 'primary')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {copiedId === 'primary' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedId === 'primary' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className={`inline-flex items-center gap-1.5 font-semibold ${strength.color}`}>
                <strength.Icon className="h-4 w-4" />
                {strength.label}
              </span>
              <span className="font-mono text-slate-500 tabular-nums">{entropyBits} bits entropy</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full transition-all ${strength.bar}`}
                style={{ width: `${strength.pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
          {[
            { id: 'password', label: 'Random Password' },
            { id: 'passphrase', label: 'Passphrase' },
            { id: 'pin', label: 'Numeric PIN' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id as GenMode)}
              className={`rounded-md px-3 py-2 text-xs font-semibold transition ${
                mode === m.id
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {mode === 'password' && (
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">Password Length</span>
                <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {length} characters
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={64}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {[
                { label: 'Uppercase (A-Z)', checked: upper, toggle: () => setUpper(!upper) },
                { label: 'Lowercase (a-z)', checked: lower, toggle: () => setLower(!lower) },
                { label: 'Numbers (0-9)', checked: numbers, toggle: () => setNumbers(!numbers) },
                { label: 'Symbols (!@#$)', checked: symbols, toggle: () => setSymbols(!symbols) },
                {
                  label: 'No Ambiguous (0O1lI)',
                  checked: excludeAmbiguous,
                  toggle: () => setExcludeAmbiguous(!excludeAmbiguous),
                },
              ].map((opt) => (
                <label
                  key={opt.label}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-300"
                >
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={opt.toggle}
                    className="h-4 w-4 rounded accent-indigo-600"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {mode === 'passphrase' && (
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Number of Words</span>
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {wordCount} words
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={8}
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
        )}

        {mode === 'pin' && (
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">PIN Digits</span>
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {pinLen} digits
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={12}
              value={pinLen}
              onChange={(e) => setPinLen(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
        )}

        <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
        </div>
      </div>

      {/* Right Quick Batch List */}
      <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Alternative Options
          </h3>
          <span className="text-xs text-slate-500">Web Crypto CSPRNG</span>
        </div>
        <div className="space-y-2.5">
          {batch.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-3 py-2.5"
            >
              <code className="truncate font-mono text-xs text-slate-800 dark:text-slate-200">
                {item}
              </code>
              <button
                type="button"
                onClick={() => copyText(item, `b-${idx}`)}
                className="shrink-0 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {copiedId === `b-${idx}` ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

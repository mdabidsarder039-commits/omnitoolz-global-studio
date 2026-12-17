import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadBlobUnlimited } from '../../utils/canvasHelpers';

export const TextCaseConverter: React.FC = () => {
  const [text, setText] = useState<string>(
    'OmniToolz Global Studio empowers creators, freelancers, and teams.\nAll processing happens 100% locally in your browser.\nAll processing happens 100% locally in your browser.'
  );
  const [copied, setCopied] = useState<boolean>(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const lines = text === '' ? 0 : text.split(/\r?\n/).length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    const readSec = Math.ceil((words / 225) * 60);
    const speakSec = Math.ceil((words / 135) * 60);
    return { words, chars, charsNoSpaces, lines, sentences, readSec, speakSec };
  }, [text]);

  const toTitleCase = (s: string) =>
    s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

  const toSentenceCase = (s: string) =>
    s
      .toLowerCase()
      .replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());

  const toCamelCase = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr: string) => chr.toUpperCase());

  const toSnakeCase = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

  const toKebabCase = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const removeDuplicateLines = () => {
    const seen = new Set<string>();
    const unique = text.split(/\r?\n/).filter((line) => {
      if (seen.has(line)) return false;
      seen.add(line);
      return true;
    });
    setText(unique.join('\n'));
  };

  const removeExtraSpaces = () => {
    setText(
      text
        .split(/\r?\n/)
        .map((line) => line.replace(/\s+/g, ' ').trim())
        .join('\n')
    );
  };

  const sortLines = () => {
    setText(
      text
        .split(/\r?\n/)
        .sort((a, b) => a.localeCompare(b))
        .join('\n')
    );
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const formatTime = (sec: number) =>
    sec < 60 ? `${sec}s` : `${Math.floor(sec / 60)}m ${sec % 60}s`;

  return (
    <div className="space-y-5">
      {/* Live Stats Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Words', value: stats.words },
          { label: 'Characters', value: stats.chars },
          { label: 'No Spaces', value: stats.charsNoSpaces },
          { label: 'Lines', value: stats.lines },
          { label: 'Sentences', value: stats.sentences },
          { label: 'Read / Speak', value: `${formatTime(stats.readSec)} / ${formatTime(stats.speakSec)}` },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-3"
          >
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {metric.label}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      {/* Editor + Actions */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'UPPERCASE', fn: () => setText(text.toUpperCase()) },
              { label: 'lowercase', fn: () => setText(text.toLowerCase()) },
              { label: 'Title Case', fn: () => setText(toTitleCase(text)) },
              { label: 'Sentence case', fn: () => setText(toSentenceCase(text)) },
              { label: 'camelCase', fn: () => setText(toCamelCase(text)) },
              { label: 'snake_case', fn: () => setText(toSnakeCase(text)) },
              { label: 'kebab-case', fn: () => setText(toKebabCase(text)) },
              { label: 'Remove Duplicate Lines', fn: removeDuplicateLines },
              { label: 'Trim Extra Spaces', fn: removeExtraSpaces },
              { label: 'Sort Lines A–Z', fn: sortLines },
            ].map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={action.fn}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste or type your text here..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setText('')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Text
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadBlobUnlimited(
                  new Blob([text], { type: 'text/plain;charset=utf-8' }),
                  'omnitoolz-text.txt'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export .txt
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

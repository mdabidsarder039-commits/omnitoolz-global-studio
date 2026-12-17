import React, { useRef, useState } from 'react';
import { Check, Copy, ImagePlus, Moon, Sparkles, Sun, Youtube } from 'lucide-react';
import { createSampleStudioFile } from '../../utils/canvasHelpers';

export const SocialSeoKit: React.FC = () => {
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState<string>(
    'How I Built a 100% Private Browser Tool Suite With Zero Backend'
  );
  const [channelName, setChannelName] = useState<string>('Md Abid Sarder Studio');
  const [duration, setDuration] = useState<string>('12:48');
  const [rawTags, setRawTags] = useState<string>(
    'web development, privacy tools, react typescript, pdf maker, productivity workflow'
  );
  const [thumbUrl, setThumbUrl] = useState<string>('');
  const [previewDark, setPreviewDark] = useState<boolean>(true);
  const [copiedType, setCopiedType] = useState<'hashtags' | 'tags' | null>(null);

  const titleLen = title.length;
  const titleStatus =
    titleLen === 0
      ? 'Empty'
      : titleLen <= 60
      ? 'Optimal CTR Length (No Truncation)'
      : titleLen <= 70
      ? 'Good (Near Mobile Cutoff)'
      : 'Long (May Truncate on Search & Mobile)';

  const parsedKeywords = rawTags
    .split(/[\n,]+/)
    .map((k) => k.trim())
    .filter(Boolean);

  const formattedHashtags = parsedKeywords
    .map((k) => '#' + k.replace(/[^a-zA-Z0-9\u0980-\u09FF\s]/g, '').replace(/\s+/g, ''))
    .filter((h) => h.length > 1)
    .join(' ');

  const formattedCsvTags = parsedKeywords.join(', ');

  const copyValue = async (val: string, kind: 'hashtags' | 'tags') => {
    await navigator.clipboard.writeText(val);
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 1500);
  };

  const handleThumbUpload = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    if (thumbUrl) URL.revokeObjectURL(thumbUrl);
    setThumbUrl(URL.createObjectURL(file));
  };

  const handleSampleThumb = async () => {
    const f = await createSampleStudioFile(1280, 720);
    handleThumbUpload(f);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left SEO Inputs */}
      <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-6">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label className="font-semibold text-slate-800 dark:text-slate-200">
              Video / Post Title (Target: 50–60 chars)
            </label>
            <span
              className={`font-mono font-semibold tabular-nums ${
                titleLen > 70
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {titleLen} / 100 chars
            </span>
          </div>
          <input
            type="text"
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
          />
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full transition-all ${
                titleLen > 70 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, titleLen)}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{titleStatus}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Channel / Creator Name
            </label>
            <input
              type="text"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Timestamp Badge
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Hashtag & Tag Formatter */}
        <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4">
          <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
            Keywords (comma or new-line separated)
          </label>
          <textarea
            rows={2}
            value={rawTags}
            onChange={(e) => setRawTags(e.target.value)}
            placeholder="youtube seo, video editing, thumbnail design..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
          />

          <div className="space-y-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Formatted Hashtags ({parsedKeywords.length})
              </span>
              <button
                type="button"
                onClick={() => copyValue(formattedHashtags, 'hashtags')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
              >
                {copiedType === 'hashtags' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedType === 'hashtags' ? 'Copied' : 'Copy Hashtags'}
              </button>
            </div>
            <p className="font-mono text-xs text-slate-800 dark:text-slate-200 break-words">
              {formattedHashtags || 'Enter keywords above...'}
            </p>
          </div>

          <div className="space-y-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                YouTube Tags ({formattedCsvTags.length} / 500 chars)
              </span>
              <button
                type="button"
                onClick={() => copyValue(formattedCsvTags, 'tags')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
              >
                {copiedType === 'tags' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedType === 'tags' ? 'Copied' : 'Copy CSV Tags'}
              </button>
            </div>
            <p className="font-mono text-xs text-slate-700 dark:text-slate-300 break-words">
              {formattedCsvTags || 'Enter keywords above...'}
            </p>
          </div>
        </div>
      </div>

      {/* Right Live Thumbnail Feed Previewer */}
      <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-6">
        <input
          ref={thumbInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleThumbUpload(f);
            e.target.value = '';
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <Youtube className="h-4 w-4 text-rose-500" />
            Live Feed & Search Preview
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewDark((d) => !d)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {previewDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {previewDark ? 'Light Feed' : 'Dark Feed'}
            </button>
            <button
              type="button"
              onClick={handleSampleThumb}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              Sample
            </button>
            <button
              type="button"
              onClick={() => thumbInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Upload 16:9
            </button>
          </div>
        </div>

        {/* Simulated YouTube Home Feed Card */}
        <div
          className={`rounded-xl border p-4 transition ${
            previewDark
              ? 'border-slate-800 bg-[#0F0F0F] text-white'
              : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <div className="mb-2 text-[11px] font-medium opacity-60">Desktop Home Feed Card</div>
          <div className="max-w-sm">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-600">
              {thumbUrl ? (
                <img
                  src={thumbUrl}
                  alt="Thumbnail preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-4 text-center text-white">
                  <ImagePlus className="mb-1.5 h-7 w-7 opacity-80" />
                  <span className="text-xs font-medium">Upload 1280×720 Thumbnail</span>
                </div>
              )}
              <span className="absolute bottom-2 right-2 rounded bg-black/85 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white tabular-nums">
                {duration || '10:00'}
              </span>
            </div>
            <div className="mt-3 flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                {(channelName || 'O')[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <h4 className="line-clamp-2 text-sm font-semibold leading-snug">
                  {title || 'Untitled Video'}
                </h4>
                <p className="mt-1 text-xs opacity-65">
                  {channelName} · 24K views · 2 hours ago
                </p>
              </div>
            </div>
          </div>

          {/* Search Result Compact Preview */}
          <div className="mt-6 border-t border-current/10 pt-4">
            <div className="mb-2 text-[11px] font-medium opacity-60">Mobile / Search Truncation Check</div>
            <div className="flex gap-3">
              <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-indigo-600 to-emerald-600">
                {thumbUrl && (
                  <img src={thumbUrl} alt="Mini thumbnail" className="h-full w-full object-cover" />
                )}
                <span className="absolute bottom-1 right-1 rounded bg-black/85 px-1 py-0.5 font-mono text-[10px] text-white tabular-nums">
                  {duration}
                </span>
              </div>
              <div className="min-w-0">
                <div className="line-clamp-2 text-xs font-semibold">
                  {title.length > 62 ? `${title.slice(0, 62)}...` : title}
                </div>
                <div className="mt-1 text-[11px] opacity-60">{channelName}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  ImagePlus,
  Lock,
  Maximize2,
  RotateCcw,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  createSampleStudioFile,
  downloadBlobUnlimited,
  formatBytes,
  loadImageFromFile,
} from '../../utils/canvasHelpers';

interface ResizePreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

interface ResizedItem {
  id: string;
  file: File;
  origDims: { w: number; h: number };
  outputBlob: Blob | null;
  outputUrl: string;
}

const PRESETS: ResizePreset[] = [
  { id: 'ig-sq', label: 'Instagram Square', width: 1080, height: 1080 },
  { id: 'ig-story', label: 'Instagram Story / Reel', width: 1080, height: 1920 },
  { id: 'yt-thumb', label: 'YouTube Thumbnail', width: 1280, height: 720 },
  { id: 'li-banner', label: 'LinkedIn Banner', width: 1584, height: 396 },
  { id: 'x-post', label: 'X / Twitter Card', width: 1600, height: 900 },
  { id: 'passport', label: 'Passport Photo (2×2")', width: 600, height: 600 },
];

export const ImageResizer: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<ResizedItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [width, setWidth] = useState<number>(1080);
  const [height, setHeight] = useState<number>(1080);
  const [lockRatio, setLockRatio] = useState<boolean>(true);
  const [fitMode, setFitMode] = useState<'stretch' | 'cover'>('cover');
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/jpeg');

  const itemsRef = useRef<ResizedItem[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
      });
    };
  }, []);

  const activeItem = items.find((i) => i.id === activeId) ?? items[0] ?? null;

  const handleFiles = async (selectedFiles: FileList | File[]) => {
    const valid = Array.from(selectedFiles).filter((f) => f.type.startsWith('image/'));
    if (!valid.length) return;

    const newItems: ResizedItem[] = [];
    for (const f of valid) {
      const img = await loadImageFromFile(f);
      newItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file: f,
        origDims: { w: img.naturalWidth, h: img.naturalHeight },
        outputBlob: null,
        outputUrl: '',
      });
    }

    if (itemsRef.current.length === 0 && newItems.length > 0) {
      setWidth(newItems[0].origDims.w);
      setHeight(newItems[0].origDims.h);
    }

    setItems((prev) => [...prev, ...newItems]);
    setActiveId(newItems[0].id);
  };

  const handleSample = async () => {
    const sample = await createSampleStudioFile(1600, 1066);
    await handleFiles([sample]);
  };

  const resizeOne = async (
    file: File,
    w: number,
    h: number,
    mode: 'stretch' | 'cover',
    fmt: 'image/png' | 'image/jpeg' | 'image/webp'
  ): Promise<Blob | null> => {
    const img = await loadImageFromFile(file);
    const safeW = Math.min(4096, Math.max(16, Math.round(w)));
    const safeH = Math.min(4096, Math.max(16, Math.round(h)));

    const canvas = document.createElement('canvas');
    canvas.width = safeW;
    canvas.height = safeH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (fmt === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, safeW, safeH);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (mode === 'cover') {
      const scale = Math.max(safeW / img.naturalWidth, safeH / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const dx = (safeW - drawW) / 2;
      const dy = (safeH - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } else {
      ctx.drawImage(img, 0, 0, safeW, safeH);
    }

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), fmt, 0.92);
    });
  };

  const filesKey = items.map((i) => i.id).join(',');

  useEffect(() => {
    if (!items.length || width <= 0 || height <= 0) return;
    let cancelled = false;

    const render = async () => {
      const snapshot = itemsRef.current;
      const results = await Promise.all(
        snapshot.map(async (item) => {
          const blob = await resizeOne(item.file, width, height, fitMode, format);
          return { id: item.id, blob };
        })
      );
      if (cancelled) return;

      setItems((prev) =>
        prev.map((item) => {
          const match = results.find((r) => r.id === item.id);
          if (!match || !match.blob) return item;
          if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
          return {
            ...item,
            outputBlob: match.blob,
            outputUrl: URL.createObjectURL(match.blob),
          };
        })
      );
    };

    const t = setTimeout(render, 80);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [filesKey, width, height, fitMode, format]);

  const updateWidth = (w: number) => {
    setWidth(w);
    if (lockRatio && activeItem && activeItem.origDims.w > 0) {
      setHeight(Math.max(1, Math.round((w * activeItem.origDims.h) / activeItem.origDims.w)));
    }
  };

  const updateHeight = (h: number) => {
    setHeight(h);
    if (lockRatio && activeItem && activeItem.origDims.h > 0) {
      setWidth(Math.max(1, Math.round((h * activeItem.origDims.w) / activeItem.origDims.h)));
    }
  };

  const applyPreset = (p: ResizePreset) => {
    setLockRatio(false);
    setWidth(p.width);
    setHeight(p.height);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.outputUrl) URL.revokeObjectURL(target.outputUrl);
      const next = prev.filter((i) => i.id !== id);
      if (activeId === id) setActiveId(next[0]?.id ?? '');
      return next;
    });
  };

  const handleReset = () => {
    itemsRef.current.forEach((item) => {
      if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    });
    setItems([]);
    setActiveId('');
  };

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';

  const handleDownloadActive = () => {
    if (!activeItem?.outputBlob) return;
    const base = activeItem.file.name.replace(/\.[^/.]+$/, '');
    downloadBlobUnlimited(activeItem.outputBlob, `${base}-${width}x${height}.${ext}`);
  };

  const handleDownloadAll = () => {
    items.forEach((item, index) => {
      if (!item.outputBlob) return;
      const base = item.file.name.replace(/\.[^/.]+$/, '');
      setTimeout(() => {
        if (item.outputBlob) {
          downloadBlobUnlimited(item.outputBlob, `${base}-${width}x${height}.${ext}`);
        }
      }, index * 160);
    });
  };

  return (
    <div className="space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {items.length === 0 ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
          }}
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-16 text-center"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Maximize2 className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Resize by Exact Pixels or Social &amp; Passport Presets
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            High-quality batch Canvas resampling with smart center-crop presets
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <ImagePlus className="h-4 w-4" />
              Select Images
            </button>
            <button
              type="button"
              onClick={handleSample}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Sparkles className="h-4 w-4 text-emerald-500" />
              Try Sample Image
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                Original: {activeItem?.origDims.w}×{activeItem?.origDims.h} px
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Width (px)
                </label>
                <input
                  type="number"
                  min={16}
                  max={4096}
                  value={width}
                  onChange={(e) => updateWidth(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Height (px)
                </label>
                <input
                  type="number"
                  min={16}
                  max={4096}
                  value={height}
                  onChange={(e) => updateHeight(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setLockRatio((r) => !r)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {lockRatio ? (
                  <Lock className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Unlock className="h-3.5 w-3.5 text-slate-400" />
                )}
                {lockRatio ? 'Aspect Ratio Locked' : 'Aspect Ratio Unlocked'}
              </button>

              <select
                value={fitMode}
                onChange={(e) => setFitMode(e.target.value as 'stretch' | 'cover')}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300"
              >
                <option value="cover">Smart Crop to Fill</option>
                <option value="stretch">Exact Fit / Stretch</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                One-Click Social &amp; Passport Presets
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className="flex flex-col items-start rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-left transition hover:border-indigo-500"
                  >
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {p.label}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {p.width}×{p.height}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <select
                  value={format}
                  onChange={(e) =>
                    setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')
                  }
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
                <button
                  type="button"
                  disabled={!activeItem?.outputBlob}
                  onClick={handleDownloadActive}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  Download ({width}×{height})
                </button>
              </div>

              {items.length > 1 && (
                <button
                  type="button"
                  disabled={items.every((i) => !i.outputBlob)}
                  onClick={handleDownloadAll}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download All ({items.length})
                </button>
              )}

              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ImagePlus className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Upload New / Add Images
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            {items.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                      item.id === activeItem?.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      className="max-w-[130px] truncate"
                    >
                      {idx + 1}. {item.file.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-1 flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Resized Preview
                </span>
                <span className="font-mono tabular-nums">
                  {width}×{height} px ·{' '}
                  {activeItem?.outputBlob ? formatBytes(activeItem.outputBlob.size) : '...'}
                </span>
              </div>
              <div className="flex flex-1 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-950 p-4">
                {activeItem?.outputUrl && (
                  <img
                    src={activeItem.outputUrl}
                    alt="Resized preview"
                    className="max-h-[380px] w-auto rounded object-contain"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

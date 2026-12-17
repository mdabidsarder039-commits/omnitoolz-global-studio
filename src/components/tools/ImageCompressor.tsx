import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  createSampleStudioFile,
  downloadBlobUnlimited,
  formatBytes,
  loadImageFromFile,
} from '../../utils/canvasHelpers';

interface CompressedItem {
  id: string;
  file: File;
  sourceUrl: string;
  dims: { w: number; h: number };
  compressedBlob: Blob | null;
  compressedUrl: string;
}

export const ImageCompressor: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<CompressedItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [quality, setQuality] = useState<number>(75);
  const [outputFormat, setOutputFormat] = useState<'image/webp' | 'image/jpeg'>('image/webp');
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const itemsRef = useRef<CompressedItem[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        if (item.sourceUrl) URL.revokeObjectURL(item.sourceUrl);
        if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
      });
    };
  }, []);

  const activeItem = items.find((i) => i.id === activeId) ?? items[0] ?? null;

  const handleFilesSelect = async (files: FileList | File[]) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!valid.length) {
      setErrorMsg('Please select valid JPG, PNG, or WebP image files.');
      return;
    }
    setErrorMsg('');

    const newItems: CompressedItem[] = [];
    for (const file of valid) {
      const sourceUrl = URL.createObjectURL(file);
      let dims = { w: 0, h: 0 };
      try {
        const img = await loadImageFromFile(file);
        dims = { w: img.naturalWidth, h: img.naturalHeight };
      } catch {
        setErrorMsg(`Unable to decode ${file.name}.`);
      }
      newItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        sourceUrl,
        dims,
        compressedBlob: null,
        compressedUrl: '',
      });
    }

    if (newItems.length > 0) {
      setItems((prev) => [...prev, ...newItems]);
      setActiveId(newItems[0].id);
    }
  };

  const handleLoadSample = async () => {
    setIsProcessing(true);
    try {
      const sample = await createSampleStudioFile(1600, 1066);
      await handleFilesSelect([sample]);
    } finally {
      setIsProcessing(false);
    }
  };

  const compressOne = async (
    file: File,
    q: number,
    fmt: 'image/webp' | 'image/jpeg',
    maxW: number
  ): Promise<Blob | null> => {
    const img = await loadImageFromFile(file);
    let targetW = img.naturalWidth;
    let targetH = img.naturalHeight;
    if (maxW > 0 && targetW > maxW) {
      const ratio = maxW / targetW;
      targetW = maxW;
      targetH = Math.round(targetH * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (fmt === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), fmt, q / 100);
    });
  };

  const filesKey = items.map((i) => i.id).join(',');

  useEffect(() => {
    if (!items.length) return;
    let cancelled = false;

    const runBatch = async () => {
      setIsProcessing(true);
      try {
        const snapshot = itemsRef.current;
        const results = await Promise.all(
          snapshot.map(async (item) => {
            const blob = await compressOne(item.file, quality, outputFormat, maxWidth);
            return { id: item.id, blob };
          })
        );
        if (cancelled) return;

        setItems((prev) =>
          prev.map((item) => {
            const match = results.find((r) => r.id === item.id);
            if (!match || !match.blob) return item;
            if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
            return {
              ...item,
              compressedBlob: match.blob,
              compressedUrl: URL.createObjectURL(match.blob),
            };
          })
        );
      } finally {
        if (!cancelled) setIsProcessing(false);
      }
    };

    const timer = setTimeout(runBatch, 80);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filesKey, quality, outputFormat, maxWidth]);

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        if (target.sourceUrl) URL.revokeObjectURL(target.sourceUrl);
        if (target.compressedUrl) URL.revokeObjectURL(target.compressedUrl);
      }
      const next = prev.filter((i) => i.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? '');
      }
      return next;
    });
  };

  const handleReset = () => {
    itemsRef.current.forEach((item) => {
      if (item.sourceUrl) URL.revokeObjectURL(item.sourceUrl);
      if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
    });
    setItems([]);
    setActiveId('');
    setErrorMsg('');
  };

  const ext = outputFormat === 'image/webp' ? 'webp' : 'jpg';

  const handleDownloadActive = () => {
    if (!activeItem?.compressedBlob) return;
    const baseName = activeItem.file.name.replace(/\.[^/.]+$/, '');
    downloadBlobUnlimited(activeItem.compressedBlob, `${baseName}-compressed.${ext}`);
  };

  const handleDownloadAll = () => {
    const ready = items.filter((i) => i.compressedBlob);
    ready.forEach((item, index) => {
      if (!item.compressedBlob) return;
      const baseName = item.file.name.replace(/\.[^/.]+$/, '');
      setTimeout(() => {
        if (item.compressedBlob) {
          downloadBlobUnlimited(item.compressedBlob, `${baseName}-compressed.${ext}`);
        }
      }, index * 160);
    });
  };

  const savedBytes =
    activeItem && activeItem.compressedBlob
      ? activeItem.file.size - activeItem.compressedBlob.size
      : 0;
  const savedPct =
    activeItem && activeItem.compressedBlob && activeItem.file.size > 0
      ? Math.round((savedBytes / activeItem.file.size) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) handleFilesSelect(e.target.files);
          e.target.value = '';
        }}
      />

      {items.length === 0 ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) handleFilesSelect(e.dataTransfer.files);
          }}
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-16 text-center transition-colors hover:border-indigo-500"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Upload className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Drop one or multiple JPG, PNG, or WebP images here
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Batch compress 100% locally in your browser memory with HTML5 Canvas
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <ImagePlus className="h-4 w-4" />
              Select Images
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4 text-emerald-500" />
              Try Sample Image
            </button>
          </div>
          {errorMsg && <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{errorMsg}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Compression Settings ({items.length})
              </h3>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Quality Level
                </label>
                <span className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {quality}%
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-indigo-600"
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                <span>10% (Smallest)</span>
                <span>100% (Highest)</span>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Output Codec
              </label>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
                <button
                  type="button"
                  onClick={() => setOutputFormat('image/webp')}
                  className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                    outputFormat === 'image/webp'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  WebP (Best Savings)
                </button>
                <button
                  type="button"
                  onClick={() => setOutputFormat('image/jpeg')}
                  className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                    outputFormat === 'image/jpeg'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  JPEG (Universal)
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Max Width Limit (Optional)
              </label>
              <select
                value={maxWidth}
                onChange={(e) => setMaxWidth(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value={0}>Original ({activeItem?.dims.w ?? 0} px)</option>
                <option value={1920}>Full HD (1920 px)</option>
                <option value={1280}>Web Hero (1280 px)</option>
                <option value={800}>Blog / Email (800 px)</option>
              </select>
            </div>

            {activeItem && (
              <div className="space-y-2.5 border-t border-slate-100 dark:border-slate-800 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Original Size</span>
                  <span className="font-mono font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatBytes(activeItem.file.size)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Compressed Size</span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {activeItem.compressedBlob ? formatBytes(activeItem.compressedBlob.size) : '...'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Net Reduction</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      savedPct >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {savedPct >= 0
                      ? `-${savedPct}% (${formatBytes(savedBytes)} saved)`
                      : `+${Math.abs(savedPct)}%`}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleDownloadActive}
                disabled={!activeItem?.compressedBlob || isProcessing}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {isProcessing ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Download Optimized Image
              </button>

              {items.length > 1 && (
                <button
                  type="button"
                  onClick={handleDownloadAll}
                  disabled={isProcessing || items.every((i) => !i.compressedBlob)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download All ({items.length})
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ImagePlus className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Upload New / Add Images
              </button>
            </div>
          </div>

          {/* Before vs After Preview Column */}
          <div className="space-y-4 lg:col-span-8">
            {items.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3">
                {items.map((item, idx) => {
                  const isCurr = item.id === activeItem?.id;
                  return (
                    <div
                      key={item.id}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                        isCurr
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
                  );
                })}
              </div>
            )}

            {activeItem && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4">
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Before (Original)
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {activeItem.dims.w}×{activeItem.dims.h} · {formatBytes(activeItem.file.size)}
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-950 p-2">
                    <img
                      src={activeItem.sourceUrl}
                      alt="Original preview"
                      className="max-h-[340px] w-auto rounded object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4">
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      After ({outputFormat === 'image/webp' ? 'WebP' : 'JPEG'} · {quality}%)
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {activeItem.compressedBlob ? formatBytes(activeItem.compressedBlob.size) : '...'}
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-950 p-2">
                    {activeItem.compressedUrl ? (
                      <img
                        src={activeItem.compressedUrl}
                        alt="Compressed preview"
                        className="max-h-[340px] w-auto rounded object-contain"
                      />
                    ) : (
                      <span className="text-xs text-slate-400">Rendering preview...</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

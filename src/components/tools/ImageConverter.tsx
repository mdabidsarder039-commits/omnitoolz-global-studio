import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  Download,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  createSampleStudioFile,
  downloadBlobUnlimited,
  formatBytes,
  loadImageFromFile,
} from '../../utils/canvasHelpers';

type TargetFormat = 'image/png' | 'image/jpeg' | 'image/webp';

interface ConvertedItem {
  id: string;
  file: File;
  dims: { w: number; h: number };
  convertedBlob: Blob | null;
  convertedUrl: string;
}

export const ImageConverter: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<ConvertedItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('image/png');
  const [matteColor, setMatteColor] = useState<string>('#ffffff');
  const [quality, setQuality] = useState<number>(92);
  const [isConverting, setIsConverting] = useState<boolean>(false);

  const itemsRef = useRef<ConvertedItem[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
      });
    };
  }, []);

  const activeItem = items.find((i) => i.id === activeId) ?? items[0] ?? null;

  const convertOne = async (
    srcFile: File,
    fmt: TargetFormat,
    bg: string,
    q: number
  ): Promise<{ dims: { w: number; h: number }; blob: Blob | null }> => {
    const img = await loadImageFromFile(srcFile);
    const dims = { w: img.naturalWidth, h: img.naturalHeight };

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { dims, blob: null };

    if (fmt === 'image/jpeg') {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        (b) => resolve(b),
        fmt,
        fmt === 'image/png' ? undefined : q / 100
      );
    });

    return { dims, blob };
  };

  const handleFiles = async (selectedFiles: FileList | File[]) => {
    const valid = Array.from(selectedFiles).filter((f) => f.type.startsWith('image/'));
    if (!valid.length) return;

    setIsConverting(true);
    try {
      const convertedList: ConvertedItem[] = [];
      for (const f of valid) {
        const { dims, blob } = await convertOne(f, targetFormat, matteColor, quality);
        convertedList.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file: f,
          dims,
          convertedBlob: blob,
          convertedUrl: blob ? URL.createObjectURL(blob) : '',
        });
      }
      setItems((prev) => [...prev, ...convertedList]);
      setActiveId(convertedList[0].id);
    } finally {
      setIsConverting(false);
    }
  };

  const reConvertAll = async (fmt: TargetFormat, bg: string, q: number) => {
    const snapshot = itemsRef.current;
    if (!snapshot.length) return;
    setIsConverting(true);
    try {
      const updated = await Promise.all(
        snapshot.map(async (item) => {
          const { dims, blob } = await convertOne(item.file, fmt, bg, q);
          return { id: item.id, dims, blob };
        })
      );
      setItems((prev) =>
        prev.map((item) => {
          const match = updated.find((u) => u.id === item.id);
          if (!match) return item;
          if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
          return {
            ...item,
            dims: match.dims,
            convertedBlob: match.blob,
            convertedUrl: match.blob ? URL.createObjectURL(match.blob) : '',
          };
        })
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleSample = async () => {
    const sample = await createSampleStudioFile(1400, 933);
    await handleFiles([sample]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.convertedUrl) URL.revokeObjectURL(target.convertedUrl);
      const next = prev.filter((i) => i.id !== id);
      if (activeId === id) setActiveId(next[0]?.id ?? '');
      return next;
    });
  };

  const handleReset = () => {
    itemsRef.current.forEach((item) => {
      if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
    });
    setItems([]);
    setActiveId('');
  };

  const extLabel =
    targetFormat === 'image/png' ? 'PNG' : targetFormat === 'image/jpeg' ? 'JPG' : 'WebP';

  const handleDownloadActive = () => {
    if (!activeItem?.convertedBlob) return;
    const base = activeItem.file.name.replace(/\.[^/.]+$/, '');
    downloadBlobUnlimited(activeItem.convertedBlob, `${base}.${extLabel.toLowerCase()}`);
  };

  const handleDownloadAll = () => {
    items.forEach((item, index) => {
      if (!item.convertedBlob) return;
      const base = item.file.name.replace(/\.[^/.]+$/, '');
      setTimeout(() => {
        if (item.convertedBlob) {
          downloadBlobUnlimited(item.convertedBlob, `${base}.${extLabel.toLowerCase()}`);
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
            <ArrowRightLeft className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Convert PNG, JPG, WebP, GIF, or SVG instantly
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Batch lossless PNG &amp; high-efficiency WebP/JPEG encoding directly in browser memory
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <ImagePlus className="h-4 w-4" />
              Choose Images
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
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[200px]">
                  {activeItem?.file.name}
                </p>
                <p className="font-mono text-xs text-slate-500 tabular-nums">
                  {activeItem?.dims.w}×{activeItem?.dims.h} ·{' '}
                  {activeItem ? formatBytes(activeItem.file.size) : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Convert To Format
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['image/png', 'image/jpeg', 'image/webp'] as TargetFormat[]).map((fmt) => {
                  const label = fmt === 'image/png' ? 'PNG' : fmt === 'image/jpeg' ? 'JPG' : 'WebP';
                  const active = targetFormat === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        setTargetFormat(fmt);
                        reConvertAll(fmt, matteColor, quality);
                      }}
                      className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {targetFormat === 'image/jpeg' && (
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Transparency Fill Color (JPEG Background)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={matteColor}
                    onChange={(e) => {
                      setMatteColor(e.target.value);
                      reConvertAll(targetFormat, e.target.value, quality);
                    }}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                  <span className="font-mono text-xs text-slate-500 uppercase">{matteColor}</span>
                </div>
              </div>
            )}

            {targetFormat !== 'image/png' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Encoding Quality
                  </span>
                  <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {quality}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={quality}
                  onChange={(e) => {
                    const q = Number(e.target.value);
                    setQuality(q);
                    reConvertAll(targetFormat, matteColor, q);
                  }}
                  className="h-2 w-full cursor-pointer accent-indigo-600"
                />
              </div>
            )}

            <div className="space-y-2.5 border-t border-slate-100 dark:border-slate-800 pt-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">
                  Converted Output ({extLabel})
                </span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {activeItem?.convertedBlob ? formatBytes(activeItem.convertedBlob.size) : '...'}
                </span>
              </div>
              <button
                type="button"
                disabled={!activeItem?.convertedBlob || isConverting}
                onClick={handleDownloadActive}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Download as {extLabel}
              </button>
              {items.length > 1 && (
                <button
                  type="button"
                  disabled={isConverting || items.every((i) => !i.convertedBlob)}
                  onClick={handleDownloadAll}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download All ({items.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800"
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
                  Live Output Preview
                </span>
                <span className="font-mono">
                  {extLabel} · {activeItem?.dims.w}×{activeItem?.dims.h} px
                </span>
              </div>
              <div className="flex flex-1 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-950 p-4">
                {activeItem?.convertedUrl ? (
                  <img
                    src={activeItem.convertedUrl}
                    alt="Converted preview"
                    className="max-h-[380px] w-auto rounded object-contain"
                  />
                ) : (
                  <span className="text-sm text-slate-400">Converting...</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

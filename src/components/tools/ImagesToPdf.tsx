import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileText,
  ImagePlus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { createSampleStudioFile, downloadBlobUnlimited, formatBytes } from '../../utils/canvasHelpers';
import {
  buildMultiPagePdf,
  fileOrUrlToJpegPage,
  PdfOrientation,
  PdfPageSize,
} from '../../utils/nativePdf';

interface PdfImageItem {
  id: string;
  name: string;
  size: number;
  url: string;
}

export const ImagesToPdf: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<PdfImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PdfPageSize>('a4');
  const [orientation, setOrientation] = useState<PdfOrientation>('portrait');
  const [marginPt, setMarginPt] = useState<number>(28);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const itemsRef = useRef<PdfImageItem[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, []);

  const addFiles = (files: FileList | File[]) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!valid.length) return;
    const mapped: PdfImageItem[] = valid.map((f) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: f.name,
      size: f.size,
      url: URL.createObjectURL(f),
    }));
    setItems((prev) => [...prev, ...mapped]);
  };

  const handleAddSample = async () => {
    const f1 = await createSampleStudioFile(1200, 1600);
    addFiles([f1]);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    setItems((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleClearAll = () => {
    setItems((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.url));
      return [];
    });
  };

  const handleDownloadPdf = async () => {
    if (!items.length) return;
    setIsExporting(true);
    try {
      const pages = await Promise.all(items.map((item) => fileOrUrlToJpegPage(item.url, 0.92)));
      const pdfBlob = buildMultiPagePdf(pages, { pageSize, orientation, marginPt });
      downloadBlobUnlimited(pdfBlob, 'omnitoolz-document.pdf');
    } finally {
      setIsExporting(false);
    }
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
          if (e.target.files) addFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div className="no-print grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Controls & Queue */}
        <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Page Layout & Queue ({items.length})
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddSample}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Sample
              </button>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Add Images
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Page Size
              </label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PdfPageSize)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="a4">A4</option>
                <option value="letter">US Letter</option>
                <option value="fit">Fit to Image</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Orientation
              </label>
              <select
                value={orientation}
                disabled={pageSize === 'fit'}
                onChange={(e) => setOrientation(e.target.value as PdfOrientation)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100 disabled:opacity-50"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Margin
              </label>
              <select
                value={marginPt}
                onChange={(e) => setMarginPt(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value={0}>None (0pt)</option>
                <option value={28}>Compact</option>
                <option value={48}>Standard</option>
              </select>
            </div>
          </div>

          {items.length === 0 ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
              }}
              onClick={() => inputRef.current?.click()}
              className="cursor-pointer rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 px-4 py-10 text-center"
            >
              <FileText className="mx-auto mb-2 h-8 w-8 text-indigo-500" />
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Drop multiple images to merge into PDF
              </p>
              <p className="mt-1 text-xs text-slate-500">JPG, PNG, or WebP supported</p>
            </div>
          ) : (
            <div className="max-h-[300px] space-y-2 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <img
                      src={item.url}
                      alt={item.name}
                      className="h-10 w-10 rounded object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {formatBytes(item.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move page up"
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      aria-label="Move page down"
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove page"
                      className="rounded p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                disabled={!items.length || isExporting}
                onClick={handleDownloadPdf}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                {isExporting ? 'Building PDF...' : 'Download Multi-Page PDF'}
              </button>
              <button
                type="button"
                disabled={!items.length}
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <Printer className="h-4 w-4" />
                Print PDF
              </button>
            </div>
            {items.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  Add More Images
                </button>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Queue
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Multi-Page Visual Sheet Preview */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Document Page Preview
            </span>
            <span className="font-mono uppercase">
              {pageSize} · {pageSize === 'fit' ? 'Auto' : orientation}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-slate-400">
              Added images will appear here as arranged PDF pages
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-col items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white p-4 shadow-sm"
                  style={{
                    aspectRatio:
                      pageSize === 'fit'
                        ? undefined
                        : orientation === 'landscape'
                        ? '1.414 / 1'
                        : '1 / 1.414',
                  }}
                >
                  <img
                    src={item.url}
                    alt={`Page ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                  <span className="mt-2 font-mono text-[11px] text-slate-400">Page {idx + 1}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Print Output Sheet */}
      {items.length > 0 && (
        <div className="hidden print:block print-only-container">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="print-page-break flex h-screen w-full items-center justify-center bg-white"
              style={{ padding: `${marginPt}pt` }}
            >
              <img
                src={item.url}
                alt={`PDF Page ${idx + 1}`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

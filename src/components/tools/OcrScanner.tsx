import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileText,
  ImagePlus,
  RefreshCw,
  ScanText,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { downloadBlobUnlimited, loadImageFromFile } from '../../utils/canvasHelpers';

interface TesseractLoggerMessage {
  status?: string;
  progress?: number;
}

interface TesseractWorker {
  recognize: (
    image: HTMLCanvasElement | string
  ) => Promise<{ data: { text: string; confidence?: number } }>;
  terminate: () => Promise<void>;
}

interface TesseractGlobal {
  createWorker: (
    langs: string,
    oem?: number,
    options?: {
      logger?: (msg: TesseractLoggerMessage) => void;
    }
  ) => Promise<TesseractWorker>;
}

declare global {
  interface Window {
    Tesseract?: TesseractGlobal;
  }
}

const OCR_LANGUAGES = [
  { code: 'eng', label: 'English' },
  { code: 'ben', label: 'Bengali (বাংলা)' },
  { code: 'hin', label: 'Hindi (हिन्दी)' },
  { code: 'spa', label: 'Spanish (Español)' },
  { code: 'ara', label: 'Arabic (العربية)' },
  { code: 'fra', label: 'French (Français)' },
  { code: 'deu', label: 'German (Deutsch)' },
  { code: 'chi_sim', label: 'Chinese (Simplified)' },
];

const CDN_SCRIPTS = [
  'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
  'https://unpkg.com/tesseract.js@5/dist/tesseract.min.js',
];

let tesseractLoadPromise: Promise<TesseractGlobal> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (window.Tesseract) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), {
        once: true,
      });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(script);
  });
}

async function getTesseract(): Promise<TesseractGlobal> {
  if (window.Tesseract) return window.Tesseract;
  if (!tesseractLoadPromise) {
    tesseractLoadPromise = (async () => {
      let lastError: Error | null = null;
      for (const src of CDN_SCRIPTS) {
        try {
          await loadScript(src);
          if (window.Tesseract) return window.Tesseract;
        } catch (err) {
          lastError = err instanceof Error ? err : new Error('Script load error');
        }
      }
      tesseractLoadPromise = null;
      throw lastError ?? new Error('Unable to load OCR engine from CDN.');
    })();
  }
  return tesseractLoadPromise;
}

function createSampleOcrDocumentFile(): Promise<File> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context unavailable'));
      return;
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 44, canvas.width - 88, canvas.height - 88);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('OMNITOOLZ GLOBAL STUDIO — MEMO', 90, 128);

    ctx.fillStyle = '#334155';
    ctx.font = '26px sans-serif';
    const lines = [
      'Date: December 14, 2026',
      'Reference ID: OTZ-2026-8492',
      '',
      '100% Private Browser-Based Optical Character Recognition.',
      'Upload screenshots, invoices, receipts, or book pages to',
      'extract clean editable text instantly on your device.',
      '',
      'Total Approved Budget: $2,450.00 USD',
      'Contact Support: mdabidsarder039@gmail.com',
    ];

    lines.forEach((line, idx) => {
      ctx.fillText(line, 90, 210 + idx * 50);
    });

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to create sample document'));
          return;
        }
        resolve(new File([blob], 'omnitoolz-sample-ocr-document.png', { type: 'image/png' }));
      },
      'image/png'
    );
  });
}

function buildPreprocessedCanvas(
  img: HTMLImageElement,
  boostContrast: boolean,
  invertColors: boolean
): HTMLCanvasElement {
  const maxDim = 2200;
  const scale = Math.min(2, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * (scale < 1 ? scale : 1)));
  const h = Math.max(1, Math.round(img.naturalHeight * (scale < 1 ? scale : 1)));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  if (!boostContrast && !invertColors) return canvas;

  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];

    if (invertColors) {
      r = 255 - r;
      g = 255 - g;
      b = 255 - b;
    }

    if (boostContrast) {
      // Perceptual luminance + gentle contrast stretch
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const stretched = Math.max(0, Math.min(255, (lum - 128) * 1.65 + 128));
      d[i] = stretched;
      d[i + 1] = stretched;
      d[i + 2] = stretched;
    } else {
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

export const OcrScanner: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [ocrLang, setOcrLang] = useState<string>('eng');
  const [boostContrast, setBoostContrast] = useState<boolean>(true);
  const [invertColors, setInvertColors] = useState<boolean>(false);

  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [statusLabel, setStatusLabel] = useState<string>('Ready to scan');
  const [extractedText, setExtractedText] = useState<string>('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [activeQueueIdx, setActiveQueueIdx] = useState<number>(0);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const loadIntoScanner = (file: File) => {
    setErrorMsg('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSourceFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setConfidence(null);
    setProgressPct(0);
    setStatusLabel('Image loaded — click Extract Text');
  };

  const handleFilesSelect = (files: FileList | File[]) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!valid.length) {
      setErrorMsg('Please select a valid image file (PNG, JPG, WebP, or BMP).');
      return;
    }
    setQueuedFiles((prev) => {
      const next = [...prev, ...valid];
      const targetIndex = prev.length;
      setActiveQueueIdx(targetIndex);
      return next;
    });
    loadIntoScanner(valid[0]);
  };

  const handleSelectQueued = (idx: number) => {
    const target = queuedFiles[idx];
    if (!target) return;
    setActiveQueueIdx(idx);
    loadIntoScanner(target);
  };

  const handleLoadSample = async () => {
    setErrorMsg('');
    try {
      const sample = await createSampleOcrDocumentFile();
      handleFilesSelect([sample]);
    } catch {
      setErrorMsg('Could not generate the sample OCR document.');
    }
  };

  const handleRunOcr = async () => {
    if (!sourceFile || isScanning) return;
    setErrorMsg('');
    setIsScanning(true);
    setProgressPct(5);
    setStatusLabel('Loading local OCR engine...');

    let worker: TesseractWorker | null = null;
    try {
      const [Tesseract, img] = await Promise.all([
        getTesseract(),
        loadImageFromFile(sourceFile),
      ]);

      setProgressPct(18);
      setStatusLabel('Preparing image canvas...');
      const canvas = buildPreprocessedCanvas(img, boostContrast, invertColors);

      setStatusLabel(`Initializing ${OCR_LANGUAGES.find((l) => l.code === ocrLang)?.label ?? ocrLang} model...`);
      worker = await Tesseract.createWorker(ocrLang, 1, {
        logger: (msg) => {
          if (msg.status) {
            const cleanStatus = msg.status.charAt(0).toUpperCase() + msg.status.slice(1);
            setStatusLabel(cleanStatus);
          }
          if (typeof msg.progress === 'number') {
            setProgressPct(Math.max(20, Math.min(99, Math.round(20 + msg.progress * 78))));
          }
        },
      });

      const result = await worker.recognize(canvas);
      const cleanText = result.data.text.trim();
      setExtractedText(cleanText);
      if (typeof result.data.confidence === 'number') {
        setConfidence(Math.round(result.data.confidence));
      }
      setProgressPct(100);
      setStatusLabel(cleanText ? 'Text extraction complete' : 'No readable text detected');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'OCR processing failed.';
      setErrorMsg(
        `Unable to run OCR (${message}). Make sure you have an active connection for the first-time language model download, or try English mode.`
      );
      setStatusLabel('Scan failed');
      setProgressPct(0);
    } finally {
      if (worker) {
        try {
          await worker.terminate();
        } catch {
          // ignore worker cleanup error
        }
      }
      setIsScanning(false);
    }
  };

  const handleCopy = async () => {
    if (!extractedText) return;
    await navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownloadTxt = () => {
    if (!extractedText) return;
    const baseName = sourceFile ? sourceFile.name.replace(/\.[^/.]+$/, '') : 'extracted-text';
    downloadBlobUnlimited(
      new Blob([extractedText], { type: 'text/plain;charset=utf-8' }),
      `${baseName}-ocr.txt`
    );
  };

  const wordCount = extractedText.trim() ? extractedText.trim().split(/\s+/).length : 0;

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

      {!sourceFile ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) handleFilesSelect(e.dataTransfer.files);
          }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-16 text-center transition-colors hover:border-indigo-500"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <ScanText className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Upload a photo, screenshot, receipt, or book page
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Extract editable, copyable text directly inside your browser using local OCR
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 whitespace-nowrap"
            >
              <ImagePlus className="h-4 w-4" />
              Upload Image
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-emerald-500" />
              Try Sample Document
            </button>
          </div>
          {errorMsg && <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{errorMsg}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Panel: Image & OCR Settings */}
          <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Upload className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>Source Image</span>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                + Upload New Image
              </button>
            </div>

            {queuedFiles.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {queuedFiles.map((qf, idx) => (
                  <button
                    key={`${qf.name}-${idx}`}
                    type="button"
                    onClick={() => handleSelectQueued(idx)}
                    disabled={isScanning}
                    className={`max-w-[140px] truncate rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                      idx === activeQueueIdx
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                    }`}
                  >
                    {idx + 1}. {qf.name}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center justify-center overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-3">
              <img
                src={previewUrl}
                alt="Uploaded OCR document preview"
                className={`max-h-[260px] w-auto rounded object-contain transition ${
                  invertColors ? 'invert' : ''
                } ${boostContrast ? 'contrast-125 grayscale' : ''}`}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Document Language
              </label>
              <select
                value={ocrLang}
                onChange={(e) => setOcrLang(e.target.value)}
                disabled={isScanning}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
              >
                {OCR_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 text-xs">
              <label className="flex cursor-pointer items-center justify-between gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  High-Contrast Pre-Processing
                </span>
                <input
                  type="checkbox"
                  checked={boostContrast}
                  onChange={(e) => setBoostContrast(e.target.checked)}
                  disabled={isScanning}
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Invert Colors (Dark Screenshots)
                </span>
                <input
                  type="checkbox"
                  checked={invertColors}
                  onChange={(e) => setInvertColors(e.target.checked)}
                  disabled={isScanning}
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>
            </div>

            {/* Live Progress Bar */}
            {(isScanning || progressPct > 0) && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate font-medium text-slate-600 dark:text-slate-300">
                    {statusLabel}
                  </span>
                  <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {progressPct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleRunOcr}
              disabled={isScanning}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Scanning Image...
                </>
              ) : (
                <>
                  <ScanText className="h-4 w-4" />
                  Extract Text (OCR)
                </>
              )}
            </button>
          </div>

          {/* Right Panel: Editable Extracted Text */}
          <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Extracted Editable Text
                </h3>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {confidence !== null && <span>Confidence: {confidence}%</span>}
                <span>{wordCount} words</span>
                <span>{extractedText.length} chars</span>
              </div>
            </div>

            <textarea
              rows={13}
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              placeholder='Click "Extract Text (OCR)" to scan your uploaded image. Extracted text will appear here ready for editing, copying, or downloading...'
              className="w-full flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setExtractedText('');
                  setConfidence(null);
                  setProgressPct(0);
                }}
                disabled={!extractedText}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Output
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  Upload New Image
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  disabled={!extractedText}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .TXT
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!extractedText}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40 whitespace-nowrap"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied Text' : 'Copy Text'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

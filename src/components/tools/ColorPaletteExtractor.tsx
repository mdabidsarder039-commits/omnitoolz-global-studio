import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  Palette,
  Pipette,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  createSampleStudioFile,
  downloadBlobUnlimited,
  loadImageFromFile,
} from '../../utils/canvasHelpers';

interface ExtractedColor {
  hex: string;
  rgb: string;
  r: number;
  g: number;
  b: number;
  sharePct: number;
  isLight: boolean;
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function isPerceptuallyLight(r: number, g: number, b: number): boolean {
  return (0.299 * r + 0.587 * g + 0.114 * b) > 155;
}

/**
 * Deterministic K-Means++ Color Quantization on HTML5 Canvas pixels
 * Returns top 6 dominant perceptual colors sorted by pixel dominance.
 */
function extractTopColors(img: HTMLImageElement, count = 6): ExtractedColor[] {
  const sampleMax = 160;
  const scale = Math.min(1, sampleMax / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  // Collect opaque pixels into quantized buckets to ensure speed & accuracy
  const samples: Array<[number, number, number]> = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    samples.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (samples.length === 0) return [];

  // Farthest-point deterministic initialization for diverse palette centroids
  const centroids: Array<[number, number, number]> = [samples[0]];
  const distSq = (a: [number, number, number], b: [number, number, number]) => {
    const dr = a[0] - b[0];
    const dg = a[1] - b[1];
    const db = a[2] - b[2];
    return dr * dr + dg * dg + db * db;
  };

  while (centroids.length < Math.min(count, samples.length)) {
    let bestIdx = 0;
    let bestMinDist = -1;
    const step = Math.max(1, Math.floor(samples.length / 800));
    for (let i = 0; i < samples.length; i += step) {
      let minD = Infinity;
      for (const c of centroids) {
        const d = distSq(samples[i], c);
        if (d < minD) minD = d;
      }
      if (minD > bestMinDist) {
        bestMinDist = minD;
        bestIdx = i;
      }
    }
    if (bestMinDist <= 0) break;
    centroids.push([...samples[bestIdx]]);
  }

  // Run 10 K-Means refinement iterations
  const counts = new Array<number>(centroids.length).fill(0);
  for (let iter = 0; iter < 10; iter++) {
    const sumR = new Array<number>(centroids.length).fill(0);
    const sumG = new Array<number>(centroids.length).fill(0);
    const sumB = new Array<number>(centroids.length).fill(0);
    counts.fill(0);

    for (let i = 0; i < samples.length; i++) {
      const p = samples[i];
      let nearest = 0;
      let minD = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = distSq(p, centroids[c]);
        if (d < minD) {
          minD = d;
          nearest = c;
        }
      }
      sumR[nearest] += p[0];
      sumG[nearest] += p[1];
      sumB[nearest] += p[2];
      counts[nearest]++;
    }

    for (let c = 0; c < centroids.length; c++) {
      if (counts[c] > 0) {
        centroids[c] = [
          Math.round(sumR[c] / counts[c]),
          Math.round(sumG[c] / counts[c]),
          Math.round(sumB[c] / counts[c]),
        ];
      }
    }
  }

  const total = counts.reduce((acc, n) => acc + n, 0) || 1;
  return centroids
    .map((c, idx) => {
      const r = c[0];
      const g = c[1];
      const b = c[2];
      return {
        r,
        g,
        b,
        hex: rgbToHex(r, g, b),
        rgb: `rgb(${r}, ${g}, ${b})`,
        sharePct: Math.max(1, Math.round((counts[idx] / total) * 100)),
        isLight: isPerceptuallyLight(r, g, b),
      };
    })
    .filter((_, idx) => counts[idx] > 0)
    .sort((a, b) => b.sharePct - a.sharePct)
    .slice(0, count);
}

export const ColorPaletteExtractor: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewImgRef = useRef<HTMLImageElement>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [palette, setPalette] = useState<ExtractedColor[]>([]);
  const [pickedColor, setPickedColor] = useState<ExtractedColor | null>(null);
  const [copiedKey, setCopiedKey] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    setErrorMsg('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setSourceFile(file);
    setPreviewUrl(url);
    setPickedColor(null);

    try {
      const img = await loadImageFromFile(file);
      const colors = extractTopColors(img, 6);
      setPalette(colors);
    } catch {
      setErrorMsg('Unable to decode pixels from this image.');
    }
  };

  const handleLoadSample = async () => {
    try {
      const sample = await createSampleStudioFile(1200, 800);
      await processFile(sample);
    } catch {
      setErrorMsg('Failed to generate sample asset.');
    }
  };

  const handleCopy = async (value: string, key: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1400);
  };

  const handlePickPixel = (e: React.MouseEvent<HTMLImageElement>) => {
    const imgEl = previewImgRef.current;
    if (!imgEl) return;
    const rect = imgEl.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;

    const canvas = document.createElement('canvas');
    canvas.width = imgEl.naturalWidth;
    canvas.height = imgEl.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(imgEl, 0, 0);
    const px = Math.max(0, Math.min(canvas.width - 1, Math.floor(xRatio * canvas.width)));
    const py = Math.max(0, Math.min(canvas.height - 1, Math.floor(yRatio * canvas.height)));
    const [r, g, b] = ctx.getImageData(px, py, 1, 1).data;
    setPickedColor({
      r,
      g,
      b,
      hex: rgbToHex(r, g, b),
      rgb: `rgb(${r}, ${g}, ${b})`,
      sharePct: 100,
      isLight: isPerceptuallyLight(r, g, b),
    });
  };

  const handleCopyCssVars = () => {
    if (palette.length === 0) return;
    const css = `:root {\n${palette
      .map((c, idx) => `  --brand-color-${idx + 1}: ${c.hex}; /* ${c.rgb} */`)
      .join('\n')}\n}`;
    handleCopy(css, 'css-vars');
  };

  const handleDownloadSwatchPng = () => {
    if (palette.length === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('OmniToolz Extracted Color Palette', 48, 56);

    const gap = 20;
    const cardW = (canvas.width - 96 - gap * (palette.length - 1)) / palette.length;
    palette.forEach((c, idx) => {
      const x = 48 + idx * (cardW + gap);
      const y = 92;
      ctx.fillStyle = c.hex;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, 210, 16);
      ctx.fill();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(c.hex, x, 338);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '14px monospace';
      ctx.fillText(c.rgb, x, 366);
    });

    canvas.toBlob((blob) => {
      if (blob) downloadBlobUnlimited(blob, 'omnitoolz-color-palette.png');
    }, 'image/png');
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) processFile(file);
          e.target.value = '';
        }}
      />

      {!sourceFile ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) processFile(file);
          }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-16 text-center transition-colors hover:border-indigo-500"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Palette className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Drop a photo, brand logo, or UI screenshot
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Automatically extract the top 6 dominant colors with one-click HEX &amp; RGB codes
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 whitespace-nowrap"
            >
              <ImagePlus className="h-4 w-4" />
              Upload Photo or Logo
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-emerald-500" />
              Try Sample Image
            </button>
          </div>
          {errorMsg && <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{errorMsg}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Image & Pixel Eyedropper */}
          <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Upload className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>Source Artwork</span>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Replace Image
              </button>
            </div>

            <div className="relative flex items-center justify-center overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-2">
              <img
                ref={previewImgRef}
                src={previewUrl}
                alt="Source artwork for palette extraction"
                onClick={handlePickPixel}
                title="Click any pixel to inspect exact HEX & RGB"
                className="max-h-[300px] w-auto cursor-crosshair rounded object-contain"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Pipette className="h-4 w-4 text-indigo-500" />
                <span>
                  {pickedColor ? 'Picked Pixel:' : 'Click anywhere on image to pick a pixel'}
                </span>
              </div>
              {pickedColor && (
                <button
                  type="button"
                  onClick={() => handleCopy(pickedColor.hex, 'picked')}
                  className="inline-flex items-center gap-2 font-mono font-bold text-slate-900 dark:text-white"
                >
                  <span
                    className="h-4 w-4 rounded border border-black/15"
                    style={{ backgroundColor: pickedColor.hex }}
                  />
                  <span>{copiedKey === 'picked' ? 'Copied!' : pickedColor.hex}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyCssVars}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {copiedKey === 'css-vars' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === 'css-vars' ? 'Copied CSS' : 'Copy CSS Vars'}
              </button>
              <button
                type="button"
                onClick={handleDownloadSwatchPng}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Palette PNG
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <ImagePlus className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Upload New Image
              </button>
            </div>
          </div>

          {/* Top 6 Dominant Colors Grid */}
          <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Top {palette.length} Dominant Brand Colors
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click any HEX or RGB button to copy instantly
                </p>
              </div>
            </div>

            {/* Proportional Color Bar */}
            {palette.length > 0 && (
              <div className="flex h-4 w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                {palette.map((color) => (
                  <div
                    key={color.hex}
                    style={{ backgroundColor: color.hex, width: `${color.sharePct}%` }}
                    title={`${color.hex} (${color.sharePct}%)`}
                  />
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {palette.map((color, idx) => (
                <div
                  key={`${color.hex}-${idx}`}
                  className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50"
                >
                  <div
                    className="flex h-24 items-end justify-between p-3"
                    style={{ backgroundColor: color.hex }}
                  >
                    <span
                      className={`font-mono text-sm font-bold ${
                        color.isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {color.hex}
                    </span>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        color.isLight ? 'text-slate-800/80' : 'text-white/85'
                      }`}
                    >
                      {color.sharePct}%
                    </span>
                  </div>

                  <div className="flex items-center gap-2 p-2.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(color.hex, `hex-${idx}`)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-indigo-500"
                    >
                      {copiedKey === `hex-${idx}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      <span>{copiedKey === `hex-${idx}` ? 'Copied' : color.hex}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(color.rgb, `rgb-${idx}`)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-500 truncate"
                    >
                      {copiedKey === `rgb-${idx}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className="truncate">
                        {copiedKey === `rgb-${idx}` ? 'Copied' : color.rgb}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

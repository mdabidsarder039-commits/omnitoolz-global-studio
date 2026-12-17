import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  ImagePlus,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  createSampleStudioFile,
  downloadBlobUnlimited,
  loadImageFromFile,
} from '../../utils/canvasHelpers';

type FilterPreset = 'none' | 'vivid' | 'warm' | 'cool' | 'noir' | 'sepia';
type WatermarkPos =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-left'
  | 'top-right'
  | 'center'
  | 'tiled';

interface QueuedPhoto {
  id: string;
  file: File;
  img: HTMLImageElement;
}

export const PhotoWatermarkStudio: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [queue, setQueue] = useState<QueuedPhoto[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  const [preset, setPreset] = useState<FilterPreset>('none');
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);

  const [wmText, setWmText] = useState<string>('© OmniToolz Studio');
  const [wmPos, setWmPos] = useState<WatermarkPos>('bottom-right');
  const [wmOpacity, setWmOpacity] = useState<number>(55);
  const [wmSize, setWmSize] = useState<number>(36);
  const [wmColor, setWmColor] = useState<string>('#ffffff');

  const activePhoto = queue.find((q) => q.id === activeId) ?? queue[0] ?? null;

  const renderToCanvas = (canvas: HTMLCanvasElement, img: HTMLImageElement) => {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let filterStr = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    if (preset === 'vivid') {
      filterStr = `brightness(${brightness + 5}%) contrast(${contrast + 12}%) saturate(${saturation + 30}%)`;
    }
    if (preset === 'warm') filterStr += ' sepia(25%) hue-rotate(-8deg)';
    if (preset === 'cool') filterStr += ' hue-rotate(15deg) saturate(92%)';
    if (preset === 'noir') filterStr += ' grayscale(100%) contrast(115%)';
    if (preset === 'sepia') filterStr += ' sepia(85%)';

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.filter = filterStr;
    ctx.drawImage(img, 0, 0);
    ctx.filter = 'none';

    if (wmText.trim()) {
      ctx.save();
      ctx.globalAlpha = wmOpacity / 100;
      ctx.fillStyle = wmColor;
      const scaledFont = Math.max(14, Math.round((wmSize / 1000) * canvas.width));
      ctx.font = `600 ${scaledFont}px "Plus Jakarta Sans", sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8;

      const pad = Math.round(canvas.width * 0.035);

      if (wmPos === 'tiled') {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const stepX = Math.max(220, scaledFont * wmText.length * 0.85);
        const stepY = Math.max(150, scaledFont * 4);
        for (let y = -canvas.height; y < canvas.height * 2; y += stepY) {
          for (let x = -canvas.width; x < canvas.width * 2; x += stepX) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-Math.PI / 6);
            ctx.fillText(wmText, 0, 0);
            ctx.restore();
          }
        }
      } else {
        if (wmPos === 'center') {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(wmText, canvas.width / 2, canvas.height / 2);
        } else if (wmPos === 'bottom-right') {
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          ctx.fillText(wmText, canvas.width - pad, canvas.height - pad);
        } else if (wmPos === 'bottom-left') {
          ctx.textAlign = 'left';
          ctx.textBaseline = 'bottom';
          ctx.fillText(wmText, pad, canvas.height - pad);
        } else if (wmPos === 'top-left') {
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.fillText(wmText, pad, pad);
        } else if (wmPos === 'top-right') {
          ctx.textAlign = 'right';
          ctx.textBaseline = 'top';
          ctx.fillText(wmText, canvas.width - pad, pad);
        }
      }
      ctx.restore();
    }
  };

  const handleFiles = async (selectedFiles: FileList | File[]) => {
    const valid = Array.from(selectedFiles).filter((f) => f.type.startsWith('image/'));
    if (!valid.length) return;
    const loaded: QueuedPhoto[] = [];
    for (const f of valid) {
      const img = await loadImageFromFile(f);
      loaded.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file: f,
        img,
      });
    }
    if (loaded.length > 0) {
      setQueue((prev) => [...prev, ...loaded]);
      setActiveId(loaded[0].id);
    }
  };

  const handleSample = async () => {
    const sample = await createSampleStudioFile(1400, 933);
    await handleFiles([sample]);
  };

  useEffect(() => {
    if (!activePhoto || !canvasRef.current) return;
    renderToCanvas(canvasRef.current, activePhoto.img);
  });

  const handleDownloadActive = () => {
    if (!canvasRef.current || !activePhoto) return;
    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const base = activePhoto.file.name.replace(/\.[^/.]+$/, '');
      downloadBlobUnlimited(blob, `${base}-studio.png`);
    }, 'image/png');
  };

  const handleDownloadAll = () => {
    queue.forEach((photo, index) => {
      const offscreen = document.createElement('canvas');
      renderToCanvas(offscreen, photo.img);
      offscreen.toBlob((blob) => {
        if (!blob) return;
        const base = photo.file.name.replace(/\.[^/.]+$/, '');
        setTimeout(() => {
          downloadBlobUnlimited(blob, `${base}-studio.png`);
        }, index * 160);
      }, 'image/png');
    });
  };

  const handleRemoveItem = (id: string) => {
    setQueue((prev) => {
      const next = prev.filter((q) => q.id !== id);
      if (activeId === id) setActiveId(next[0]?.id ?? '');
      return next;
    });
  };

  const handleReset = () => {
    setQueue([]);
    setActiveId('');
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

      {!activePhoto ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
          }}
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-16 text-center"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Sliders className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Color Grading Filters &amp; Custom Text Watermark Studio
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Protect client proofs and enhance photos in batch right inside your browser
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
          <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Filter &amp; Watermark ({queue.length})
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
              <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Color Preset
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['none', 'vivid', 'warm', 'cool', 'noir', 'sepia'] as FilterPreset[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPreset(p)}
                    className={`rounded-md border px-2 py-1.5 text-xs font-medium capitalize transition ${
                      preset === p
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {p === 'none' ? 'Original' : p}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-100 dark:border-slate-800 pt-3">
              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>Brightness</span>
                  <span className="font-mono tabular-nums">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={160}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>Contrast</span>
                  <span className="font-mono tabular-nums">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={160}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>Saturation</span>
                  <span className="font-mono tabular-nums">{saturation}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={200}
                  value={saturation}
                  onChange={(e) => setSaturation(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Watermark Text
                </label>
                <input
                  type="text"
                  value={wmText}
                  onChange={(e) => setWmText(e.target.value)}
                  placeholder="Enter watermark text..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Placement
                  </label>
                  <select
                    value={wmPos}
                    onChange={(e) => setWmPos(e.target.value as WatermarkPos)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="top-left">Top Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="center">Center</option>
                    <option value="tiled">Tiled Grid</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Text Color
                  </label>
                  <input
                    type="color"
                    value={wmColor}
                    onChange={(e) => setWmColor(e.target.value)}
                    className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent p-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>Opacity</span>
                    <span className="font-mono tabular-nums">{wmOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={wmOpacity}
                    onChange={(e) => setWmOpacity(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>Size</span>
                    <span className="font-mono tabular-nums">{wmSize}</span>
                  </div>
                  <input
                    type="range"
                    min={16}
                    max={96}
                    value={wmSize}
                    onChange={(e) => setWmSize(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleDownloadActive}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Download className="h-4 w-4" />
                Download Watermarked PNG
              </button>

              {queue.length > 1 && (
                <button
                  type="button"
                  onClick={handleDownloadAll}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download All ({queue.length})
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

          <div className="flex flex-col gap-4 lg:col-span-8">
            {queue.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3">
                {queue.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                      item.id === activePhoto.id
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

            <div className="flex flex-1 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4">
              <canvas
                ref={canvasRef}
                className="max-h-[480px] w-auto max-w-full rounded object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Download, Eraser, PenTool, RotateCcw } from 'lucide-react';
import { downloadBlobUnlimited } from '../../utils/canvasHelpers';

interface Point {
  x: number; // Normalized 0..1 relative to canvas CSS width
  y: number; // Normalized 0..1 relative to canvas CSS height
}

interface Stroke {
  points: Point[];
  color: string;
  width: number;
}

const PEN_COLORS = [
  { name: 'Black', value: '#0F172A' },
  { name: 'Royal Blue', value: '#1D4ED8' },
  { name: 'Red', value: '#DC2626' },
];

export const SignatureMaker: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const isDrawingRef = useRef<boolean>(false);

  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].value);
  const [penWidth, setPenWidth] = useState<number>(3.5);
  const [trimExport, setTrimExport] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [downloadedNotice, setDownloadedNotice] = useState<boolean>(false);

  const drawStrokeOnContext = (
    ctx: CanvasRenderingContext2D,
    stroke: Stroke,
    width: number,
    height: number
  ) => {
    const pts = stroke.points;
    if (pts.length === 0) return;

    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x * width, pts[0].y * height, stroke.width / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.beginPath();
    ctx.moveTo(pts[0].x * width, pts[0].y * height);

    for (let i = 1; i < pts.length - 1; i++) {
      const midX = ((pts[i].x + pts[i + 1].x) / 2) * width;
      const midY = ((pts[i].y + pts[i + 1].y) / 2) * height;
      ctx.quadraticCurveTo(pts[i].x * width, pts[i].y * height, midX, midY);
    }

    const last = pts[pts.length - 1];
    ctx.lineTo(last.x * width, last.y * height);
    ctx.stroke();
  };

  const renderCanvas = useCallback(
    (extraStroke?: Stroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.max(2, window.devicePixelRatio || 1);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, rect.width, rect.height);

      for (const s of strokes) {
        drawStrokeOnContext(ctx, s, rect.width, rect.height);
      }
      if (extraStroke) {
        drawStrokeOnContext(ctx, extraStroke, rect.width, rect.height);
      }
      ctx.restore();
    },
    [strokes]
  );

  useEffect(() => {
    renderCanvas(activeStrokeRef.current);
  }, [renderCanvas]);

  useEffect(() => {
    const onResize = () => renderCanvas(activeStrokeRef.current);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [renderCanvas]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormalizedPoint(e);
    isDrawingRef.current = true;
    activeStrokeRef.current = {
      points: [pt],
      color: penColor,
      width: penWidth,
    };
    renderCanvas(activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const pt = getNormalizedPoint(e);
    const pts = activeStrokeRef.current.points;
    const prev = pts[pts.length - 1];
    const dx = pt.x - prev.x;
    const dy = pt.y - prev.y;
    if (dx * dx + dy * dy < 0.000004) return;
    pts.push(pt);
    renderCanvas(activeStrokeRef.current);
  };

  const finishStroke = () => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    isDrawingRef.current = false;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (finished.points.length > 0) {
      setStrokes((prev) => [...prev, finished]);
    }
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    setStrokes([]);
  };

  const handleExportPng = (transparent: boolean) => {
    if (strokes.length === 0) return;

    const exportW = 1400;
    const exportH = 560;
    const fullCanvas = document.createElement('canvas');
    fullCanvas.width = exportW;
    fullCanvas.height = exportH;
    const fullCtx = fullCanvas.getContext('2d');
    if (!fullCtx) return;

    // Scale stroke widths proportionally for crisp high-DPI export
    const displayW = canvasRef.current?.getBoundingClientRect().width || 700;
    const scaleFactor = exportW / displayW;

    for (const s of strokes) {
      drawStrokeOnContext(
        fullCtx,
        { ...s, width: s.width * scaleFactor },
        exportW,
        exportH
      );
    }

    let outputCanvas = fullCanvas;

    if (trimExport) {
      const imgData = fullCtx.getImageData(0, 0, exportW, exportH);
      const d = imgData.data;
      let minX = exportW;
      let minY = exportH;
      let maxX = 0;
      let maxY = 0;
      let hasPixels = false;

      for (let y = 0; y < exportH; y++) {
        for (let x = 0; x < exportW; x++) {
          const alpha = d[(y * exportW + x) * 4 + 3];
          if (alpha > 0) {
            hasPixels = true;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (hasPixels) {
        const pad = 36;
        const cropX = Math.max(0, minX - pad);
        const cropY = Math.max(0, minY - pad);
        const cropW = Math.min(exportW - cropX, maxX - minX + pad * 2);
        const cropH = Math.min(exportH - cropY, maxY - minY + pad * 2);

        const trimmed = document.createElement('canvas');
        trimmed.width = cropW;
        trimmed.height = cropH;
        const tCtx = trimmed.getContext('2d');
        if (tCtx) {
          if (!transparent) {
            tCtx.fillStyle = '#FFFFFF';
            tCtx.fillRect(0, 0, cropW, cropH);
          }
          tCtx.drawImage(fullCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
          outputCanvas = trimmed;
        }
      }
    } else if (!transparent) {
      const solid = document.createElement('canvas');
      solid.width = exportW;
      solid.height = exportH;
      const sCtx = solid.getContext('2d');
      if (sCtx) {
        sCtx.fillStyle = '#FFFFFF';
        sCtx.fillRect(0, 0, exportW, exportH);
        sCtx.drawImage(fullCanvas, 0, 0);
        outputCanvas = solid;
      }
    }

    outputCanvas.toBlob((blob) => {
      if (!blob) return;
      downloadBlobUnlimited(
        blob,
        transparent ? 'omnitoolz-signature-transparent.png' : 'omnitoolz-signature-white.png'
      );
      setDownloadedNotice(true);
      setTimeout(() => setDownloadedNotice(false), 1800);
    }, 'image/png');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-5">
          {/* Ink Colors */}
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Pen Color
            </span>
            <div className="flex items-center gap-2">
              {PEN_COLORS.map((c) => {
                const active = penColor === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setPenColor(c.value)}
                    title={c.name}
                    aria-label={`Select ${c.name} ink`}
                    className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: c.value }}
                    />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pen Thickness */}
          <div className="flex items-center gap-3">
            <label
              htmlFor="sig-thickness"
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
            >
              Thickness
            </label>
            <input
              id="sig-thickness"
              type="range"
              min={1.5}
              max={8}
              step={0.5}
              value={penWidth}
              onChange={(e) => setPenWidth(Number(e.target.value))}
              className="w-28 cursor-pointer accent-indigo-600"
            />
            <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums w-9">
              {penWidth}px
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear Pad
          </button>
        </div>
      </div>

      {/* Drawing Pad Surface */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white shadow-sm"
        style={
          showGrid
            ? {
                backgroundImage:
                  'linear-gradient(45deg, #f1f5f9 25%, transparent 25%), linear-gradient(-45deg, #f1f5f9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f1f5f9 75%), linear-gradient(-45deg, transparent 75%, #f1f5f9 75%)',
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
              }
            : undefined
        }
      >
        {/* Signature Baseline Guide (not included in PNG export) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 bottom-14 border-b border-dashed border-slate-300"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-7 left-10 text-xs font-medium text-slate-400"
        >
          Sign above this line
        </span>

        {strokes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-slate-400">
            <PenTool className="mb-2 h-7 w-7 opacity-60" />
            <p className="text-sm font-medium">Draw your signature smoothly with mouse or touch</p>
          </div>
        )}

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="relative z-10 h-72 w-full cursor-crosshair touch-none sm:h-80"
        />
      </div>

      {/* Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-5 text-xs">
          <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={trimExport}
              onChange={(e) => setTrimExport(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            <span>Auto-trim empty margins</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={showGrid}
              onChange={(e) => setShowGrid(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            <span>Show transparency grid</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleExportPng(false)}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            White Background PNG
          </button>
          <button
            type="button"
            onClick={() => handleExportPng(true)}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-40"
          >
            {downloadedNotice ? (
              <Check className="h-4 w-4 text-emerald-300" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {downloadedNotice ? 'PNG Saved!' : 'Download Transparent PNG'}
          </button>
        </div>
      </div>
    </div>
  );
};

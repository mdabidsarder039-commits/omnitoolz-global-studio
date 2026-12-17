import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, MessageCircle, QrCode, Wifi, Link2, Type } from 'lucide-react';
import { downloadBlobUnlimited } from '../../utils/canvasHelpers';
import { generateQrMatrix, QrEcLevel } from '../../utils/nativeQr';

type QrMode = 'url' | 'wifi' | 'whatsapp' | 'text';

export const QrCodeStudio: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<QrMode>('url');
  const [urlInput, setUrlInput] = useState<string>('https://omnitoolz.studio');
  const [wifiSsid, setWifiSsid] = useState<string>('StudioFiber_5G');
  const [wifiPass, setWifiPass] = useState<string>('OmniToolz2026');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [waPhone, setWaPhone] = useState<string>('8801700000000');
  const [waMsg, setWaMsg] = useState<string>('Hello! Contacting via OmniToolz QR.');
  const [textInput, setTextInput] = useState<string>('Founded & Created by Md Abid Sarder');

  const [fgColor, setFgColor] = useState<string>('#0F172A');
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [ecLevel, setEcLevel] = useState<QrEcLevel>('M');
  const [moduleStyle, setModuleStyle] = useState<'square' | 'rounded'>('square');
  const [exportPx, setExportPx] = useState<number>(1024);

  const payload = useMemo(() => {
    if (mode === 'url') return urlInput.trim() || 'https://omnitoolz.studio';
    if (mode === 'wifi') {
      const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
      return `WIFI:T:${wifiEnc};S:${esc(wifiSsid)};P:${wifiEnc === 'nopass' ? '' : esc(wifiPass)};;`;
    }
    if (mode === 'whatsapp') {
      const digits = waPhone.replace(/[^\d]/g, '');
      const q = waMsg.trim() ? `?text=${encodeURIComponent(waMsg.trim())}` : '';
      return `https://wa.me/${digits}${q}`;
    }
    return textInput || 'OmniToolz Global Studio';
  }, [mode, urlInput, wifiSsid, wifiPass, wifiEnc, waPhone, waMsg, textInput]);

  const matrix = useMemo(() => generateQrMatrix(payload, ecLevel), [payload, ecLevel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const n = matrix.length;
    const quiet = 4;
    const totalModules = n + quiet * 2;
    const size = 560;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);

    const cell = size / totalModules;
    ctx.fillStyle = fgColor;

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c] === 1) {
          const x = (c + quiet) * cell;
          const y = (r + quiet) * cell;
          if (moduleStyle === 'rounded') {
            ctx.beginPath();
            ctx.roundRect(x + 0.4, y + 0.4, cell - 0.8, cell - 0.8, cell * 0.3);
            ctx.fill();
          } else {
            ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
    }
  }, [matrix, fgColor, bgColor, moduleStyle]);

  const downloadPng = () => {
    const n = matrix.length;
    const quiet = 4;
    const totalModules = n + quiet * 2;
    const offscreen = document.createElement('canvas');
    offscreen.width = exportPx;
    offscreen.height = exportPx;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, exportPx, exportPx);
    const cell = exportPx / totalModules;
    ctx.fillStyle = fgColor;

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c] === 1) {
          const x = (c + quiet) * cell;
          const y = (r + quiet) * cell;
          if (moduleStyle === 'rounded') {
            ctx.beginPath();
            ctx.roundRect(x, y, cell, cell, cell * 0.28);
            ctx.fill();
          } else {
            ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
    }

    offscreen.toBlob((blob) => {
      if (blob) downloadBlobUnlimited(blob, `omnitoolz-qr-${mode}.png`);
    }, 'image/png');
  };

  const downloadSvg = () => {
    const n = matrix.length;
    const quiet = 4;
    const total = n + quiet * 2;
    const rects: string[] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c] === 1) {
          const rx = moduleStyle === 'rounded' ? ' rx="0.28"' : '';
          rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"${rx}/>`);
        }
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="1024" height="1024" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${bgColor}"/><g fill="${fgColor}">${rects.join('')}</g></svg>`;
    downloadBlobUnlimited(new Blob([svg], { type: 'image/svg+xml' }), `omnitoolz-qr-${mode}.svg`);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 lg:col-span-7">
        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 sm:grid-cols-4">
          {[
            { id: 'url', label: 'Website URL', Icon: Link2 },
            { id: 'wifi', label: 'Wi-Fi', Icon: Wifi },
            { id: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle },
            { id: 'text', label: 'Plain Text', Icon: Type },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id as QrMode)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition ${
                mode === id
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Mode Inputs */}
        {mode === 'url' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Destination URL
            </label>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
        )}

        {mode === 'wifi' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Network Name (SSID)
              </label>
              <input
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <input
                type="text"
                disabled={wifiEnc === 'nopass'}
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Security
              </label>
              <select
                value={wifiEnc}
                onChange={(e) => setWifiEnc(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="WPA">WPA / WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (No Password)</option>
              </select>
            </div>
          </div>
        )}

        {mode === 'whatsapp' && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                WhatsApp Phone (with Country Code, no +)
              </label>
              <input
                type="text"
                value={waPhone}
                onChange={(e) => setWaPhone(e.target.value)}
                placeholder="8801700000000"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Pre-filled Message
              </label>
              <input
                type="text"
                value={waMsg}
                onChange={(e) => setWaMsg(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        )}

        {mode === 'text' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Text Content
            </label>
            <textarea
              rows={3}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
        )}

        {/* Style & Color Options */}
        <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              QR Foreground
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="h-9 w-10 cursor-pointer rounded border border-slate-200 dark:border-slate-700 bg-transparent"
              />
              <span className="font-mono text-[11px] text-slate-500 uppercase">{fgColor}</span>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Background
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-9 w-10 cursor-pointer rounded border border-slate-200 dark:border-slate-700 bg-transparent"
              />
              <span className="font-mono text-[11px] text-slate-500 uppercase">{bgColor}</span>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Module Shape
            </label>
            <select
              value={moduleStyle}
              onChange={(e) => setModuleStyle(e.target.value as 'square' | 'rounded')}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="square">Crisp Square</option>
              <option value="rounded">Soft Rounded</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Error Recovery
            </label>
            <select
              value={ecLevel}
              onChange={(e) => setEcLevel(e.target.value as QrEcLevel)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 px-3 py-2 font-mono text-[11px] text-slate-500 break-all">
          Payload: {payload}
        </div>
      </div>

      {/* Right Preview & High-Res Export */}
      <div className="flex flex-col items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 lg:col-span-5">
        <div className="flex w-full items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
            <QrCode className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            ISO-Standard QR Matrix
          </span>
          <span className="font-mono tabular-nums">{matrix.length}×{matrix.length} modules</span>
        </div>

        <div className="my-5 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <canvas ref={canvasRef} className="h-60 w-60 rounded-lg sm:h-64 sm:w-64" />
        </div>

        <div className="w-full space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400">PNG Resolution</span>
            <select
              value={exportPx}
              onChange={(e) => setExportPx(Number(e.target.value))}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-900 dark:text-slate-100"
            >
              <option value={512}>512 × 512 px</option>
              <option value={1024}>1024 × 1024 px</option>
              <option value={2048}>2048 × 2048 px</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={downloadPng}
              className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={downloadSvg}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Export SVG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

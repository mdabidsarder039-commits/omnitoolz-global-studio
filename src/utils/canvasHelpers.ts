export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    img.src = url;
  });
}

export function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const header = parts[0] || '';
  const body = parts[1] || '';
  const mimeMatch = header.match(/data:([^;]+)(;base64)?/i);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const isBase64 = Boolean(mimeMatch && mimeMatch[2]);

  if (isBase64) {
    const binary = atob(body);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }

  return new Blob([decodeURIComponent(body)], { type: mime });
}

function buildUniqueFilename(baseFilename: string): string {
  const clean = (baseFilename || 'omnitoolz-file').trim();
  const dotIdx = clean.lastIndexOf('.');
  const uniqueStamp = `${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  if (dotIdx > 0) {
    return `${clean.slice(0, dotIdx)}-${uniqueStamp}${clean.slice(dotIdx)}`;
  }
  return `${clean}-${uniqueStamp}`;
}

/**
 * Triggers a clean, unlimited file download across desktop, mobile browsers, and sandboxed iframes.
 * Clones the Blob, generates a fresh object URL and unique filename per click,
 * defers anchor removal (150ms), and delays URL revocation (60s) so repeated downloads always work.
 */
export function safeUnlimitedDownload(blobOrDataUrl: Blob | string, filename: string): void {
  let freshBlob: Blob;
  if (blobOrDataUrl instanceof Blob) {
    freshBlob = new Blob([blobOrDataUrl], {
      type: blobOrDataUrl.type || 'application/octet-stream',
    });
  } else if (blobOrDataUrl.startsWith('data:')) {
    const parsed = dataUrlToBlob(blobOrDataUrl);
    freshBlob = new Blob([parsed], { type: parsed.type || 'application/octet-stream' });
  } else {
    freshBlob = new Blob([blobOrDataUrl], { type: 'text/plain;charset=utf-8' });
  }

  const url = URL.createObjectURL(freshBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = buildUniqueFilename(filename);
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();

  setTimeout(() => {
    a.remove();
  }, 150);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60000);
}

export function downloadBlobUnlimited(blob: Blob, baseFilename: string): void {
  safeUnlimitedDownload(blob, baseFilename);
}

export function downloadBlob(blob: Blob, filename: string): void {
  safeUnlimitedDownload(blob, filename);
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  safeUnlimitedDownload(dataUrl, filename);
}

/**
 * Generates a rich, high-resolution offline sample image on HTML5 Canvas
 * so users can test Image Studio tools instantly without uploading a file.
 */
export function createSampleStudioFile(width = 1600, height = 1066): Promise<File> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context unavailable'));
      return;
    }

    // Layered architectural landscape gradient
    const sky = ctx.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, '#0F172A');
    sky.addColorStop(0.45, '#312E81');
    sky.addColorStop(0.85, '#4F46E5');
    sky.addColorStop(1, '#10B981');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Soft radial sun/glow
    const glow = ctx.createRadialGradient(width * 0.72, height * 0.3, 20, width * 0.72, height * 0.3, width * 0.45);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
    glow.addColorStop(0.4, 'rgba(16, 185, 129, 0.22)');
    glow.addColorStop(1, 'rgba(79, 70, 229, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Mountain / geometric ridge layers for high compression detail testing
    const drawRidge = (yBase: number, amp: number, freq: number, color: string, seed: number) => {
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 12) {
        const y =
          yBase +
          Math.sin(x * freq + seed) * amp +
          Math.cos(x * freq * 2.3 + seed * 1.7) * (amp * 0.4);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    drawRidge(height * 0.56, 70, 0.004, 'rgba(15, 23, 42, 0.45)', 1.2);
    drawRidge(height * 0.68, 55, 0.0055, 'rgba(15, 23, 42, 0.72)', 3.4);
    drawRidge(height * 0.80, 40, 0.007, '#090D16', 5.8);

    // Subtle fine texture grid for compression comparison clarity
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Crisp foreground label
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText('OmniToolz Sample Studio Asset', 84, 130);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '28px sans-serif';
    ctx.fillText(`${width} × ${height} px · High-Detail Reference Frame`, 84, 180);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to generate sample image'));
          return;
        }
        resolve(new File([blob], 'omnitoolz-sample-landscape.png', { type: 'image/png' }));
      },
      'image/png'
    );
  });
}

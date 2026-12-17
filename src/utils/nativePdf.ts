/**
 * Pure zero-dependency PDF 1.4 binary builder using JPEG DCTDecode streams.
 * Generates real multi-page downloadable .pdf files 100% locally in the browser.
 */

export interface PdfImagePage {
  jpegBytes: Uint8Array;
  widthPx: number;
  heightPx: number;
}

export type PdfPageSize = 'a4' | 'letter' | 'fit';
export type PdfOrientation = 'portrait' | 'landscape';

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function fileOrUrlToJpegPage(
  src: string,
  quality = 0.92,
  maxDimension = 2200
): Promise<PdfImagePage> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Image load failed'));
    el.src = src;
  });

  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;
  if (w > maxDimension || h > maxDimension) {
    const ratio = Math.min(maxDimension / w, maxDimension / h);
    w = Math.round(w * ratio);
    h = Math.round(h * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const base64 = dataUrl.split(',')[1];
  return {
    jpegBytes: base64ToUint8Array(base64),
    widthPx: w,
    heightPx: h,
  };
}

export function buildMultiPagePdf(
  pages: PdfImagePage[],
  options: {
    pageSize: PdfPageSize;
    orientation: PdfOrientation;
    marginPt: number;
  }
): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let currentOffset = 0;
  const offsets: number[] = [0]; // index 0 unused

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    currentOffset += bytes.length;
  };
  const pushStr = (str: string) => pushBytes(encoder.encode(str));

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  const pageObjNums: number[] = [];
  // Object 1: Catalog, Object 2: Pages
  let nextObjNum = 3;

  const pagePayloads: Array<{
    pageObj: number;
    contentObj: number;
    imageObj: number;
    pageWidthPt: number;
    pageHeightPt: number;
    drawW: number;
    drawH: number;
    drawX: number;
    drawY: number;
    jpegBytes: Uint8Array;
    widthPx: number;
    heightPx: number;
  }> = [];

  for (const page of pages) {
    let pageW = 595.28; // A4 portrait pt
    let pageH = 841.89;

    if (options.pageSize === 'letter') {
      pageW = 612;
      pageH = 792;
    } else if (options.pageSize === 'fit') {
      // Scale pixels at 96dpi -> 72pt
      pageW = page.widthPx * 0.75 + options.marginPt * 2;
      pageH = page.heightPx * 0.75 + options.marginPt * 2;
    }

    if (options.pageSize !== 'fit' && options.orientation === 'landscape') {
      const tmp = pageW;
      pageW = pageH;
      pageH = tmp;
    }

    const availW = Math.max(20, pageW - options.marginPt * 2);
    const availH = Math.max(20, pageH - options.marginPt * 2);
    const scale = Math.min(availW / page.widthPx, availH / page.heightPx);
    const drawW = page.widthPx * scale;
    const drawH = page.heightPx * scale;
    const drawX = (pageW - drawW) / 2;
    const drawY = (pageH - drawH) / 2;

    const pageObj = nextObjNum++;
    const contentObj = nextObjNum++;
    const imageObj = nextObjNum++;
    pageObjNums.push(pageObj);

    pagePayloads.push({
      pageObj,
      contentObj,
      imageObj,
      pageWidthPt: pageW,
      pageHeightPt: pageH,
      drawW,
      drawH,
      drawX,
      drawY,
      jpegBytes: page.jpegBytes,
      widthPx: page.widthPx,
      heightPx: page.heightPx,
    });
  }

  // Write Object 1: Catalog
  offsets[1] = currentOffset;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Write Object 2: Pages
  offsets[2] = currentOffset;
  const kidsRef = pageObjNums.map((n) => `${n} 0 R`).join(' ');
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [ ${kidsRef} ] /Count ${pageObjNums.length} >>\nendobj\n`);

  // Write each Page + Content + Image XObject
  for (const p of pagePayloads) {
    offsets[p.pageObj] = currentOffset;
    pushStr(
      `${p.pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 ${p.pageWidthPt.toFixed(2)} ${p.pageHeightPt.toFixed(2)} ] /Resources << /XObject << /Im0 ${p.imageObj} 0 R >> >> /Contents ${p.contentObj} 0 R >>\nendobj\n`
    );

    const contentStream = `q\n${p.drawW.toFixed(2)} 0 0 ${p.drawH.toFixed(2)} ${p.drawX.toFixed(2)} ${p.drawY.toFixed(2)} cm\n/Im0 Do\nQ\n`;
    offsets[p.contentObj] = currentOffset;
    pushStr(
      `${p.contentObj} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
    );

    offsets[p.imageObj] = currentOffset;
    pushStr(
      `${p.imageObj} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.widthPx} /Height ${p.heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.length} >>\nstream\n`
    );
    pushBytes(p.jpegBytes);
    pushStr('\nendstream\nendobj\n');
  }

  const xrefOffset = currentOffset;
  const totalObjects = nextObjNum;
  pushStr(`xref\n0 ${totalObjects}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < totalObjects; i++) {
    const off = String(offsets[i]).padStart(10, '0');
    pushStr(`${off} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${totalObjects} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const blobParts = chunks.map((c) => c.buffer.slice(c.byteOffset, c.byteOffset + c.byteLength) as ArrayBuffer);
  return new Blob(blobParts, { type: 'application/pdf' });
}

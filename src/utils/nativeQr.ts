/**
 * Pure TypeScript ISO/IEC 18004 QR Code Matrix Generator (Versions 1 to 10, Byte Mode UTF-8).
 * Zero external dependencies — 100% offline deterministic Reed-Solomon GF(256) encoding.
 */

export type QrEcLevel = 'L' | 'M' | 'Q' | 'H';

interface VersionSpec {
  version: number;
  size: number;
  totalCodewords: number;
  remainderBits: number;
  alignments: number[];
  blocks: Record<
    QrEcLevel,
    {
      ecPerBlock: number;
      g1Count: number;
      g1Data: number;
      g2Count: number;
      g2Data: number;
    }
  >;
}

const VERSION_SPECS: VersionSpec[] = [
  {
    version: 1,
    size: 21,
    totalCodewords: 26,
    remainderBits: 0,
    alignments: [],
    blocks: {
      L: { ecPerBlock: 7, g1Count: 1, g1Data: 19, g2Count: 0, g2Data: 0 },
      M: { ecPerBlock: 10, g1Count: 1, g1Data: 16, g2Count: 0, g2Data: 0 },
      Q: { ecPerBlock: 13, g1Count: 1, g1Data: 13, g2Count: 0, g2Data: 0 },
      H: { ecPerBlock: 17, g1Count: 1, g1Data: 9, g2Count: 0, g2Data: 0 },
    },
  },
  {
    version: 2,
    size: 25,
    totalCodewords: 44,
    remainderBits: 7,
    alignments: [6, 18],
    blocks: {
      L: { ecPerBlock: 10, g1Count: 1, g1Data: 34, g2Count: 0, g2Data: 0 },
      M: { ecPerBlock: 16, g1Count: 1, g1Data: 28, g2Count: 0, g2Data: 0 },
      Q: { ecPerBlock: 22, g1Count: 1, g1Data: 22, g2Count: 0, g2Data: 0 },
      H: { ecPerBlock: 28, g1Count: 1, g1Data: 16, g2Count: 0, g2Data: 0 },
    },
  },
  {
    version: 3,
    size: 29,
    totalCodewords: 70,
    remainderBits: 7,
    alignments: [6, 22],
    blocks: {
      L: { ecPerBlock: 15, g1Count: 1, g1Data: 55, g2Count: 0, g2Data: 0 },
      M: { ecPerBlock: 26, g1Count: 1, g1Data: 44, g2Count: 0, g2Data: 0 },
      Q: { ecPerBlock: 18, g1Count: 2, g1Data: 17, g2Count: 0, g2Data: 0 },
      H: { ecPerBlock: 22, g1Count: 2, g1Data: 13, g2Count: 0, g2Data: 0 },
    },
  },
  {
    version: 4,
    size: 33,
    totalCodewords: 100,
    remainderBits: 7,
    alignments: [6, 26],
    blocks: {
      L: { ecPerBlock: 20, g1Count: 1, g1Data: 80, g2Count: 0, g2Data: 0 },
      M: { ecPerBlock: 18, g1Count: 2, g1Data: 32, g2Count: 0, g2Data: 0 },
      Q: { ecPerBlock: 26, g1Count: 2, g1Data: 24, g2Count: 0, g2Data: 0 },
      H: { ecPerBlock: 16, g1Count: 4, g1Data: 9, g2Count: 0, g2Data: 0 },
    },
  },
  {
    version: 5,
    size: 37,
    totalCodewords: 134,
    remainderBits: 7,
    alignments: [6, 30],
    blocks: {
      L: { ecPerBlock: 26, g1Count: 1, g1Data: 108, g2Count: 0, g2Data: 0 },
      M: { ecPerBlock: 24, g1Count: 2, g1Data: 43, g2Count: 0, g2Data: 0 },
      Q: { ecPerBlock: 18, g1Count: 2, g1Data: 15, g2Count: 2, g2Data: 16 },
      H: { ecPerBlock: 22, g1Count: 2, g1Data: 11, g2Count: 2, g2Data: 12 },
    },
  },
  {
    version: 6,
    size: 41,
    totalCodewords: 172,
    remainderBits: 7,
    alignments: [6, 34],
    blocks: {
      L: { ecPerBlock: 18, g1Count: 2, g1Data: 68, g2Count: 0, g2Data: 0 },
      M: { ecPerBlock: 16, g1Count: 4, g1Data: 27, g2Count: 0, g2Data: 0 },
      Q: { ecPerBlock: 24, g1Count: 4, g1Data: 19, g2Count: 0, g2Data: 0 },
      H: { ecPerBlock: 28, g1Count: 4, g1Data: 15, g2Count: 0, g2Data: 0 },
    },
  },
  {
    version: 7,
    size: 45,
    totalCodewords: 196,
    remainderBits: 0,
    alignments: [6, 22, 38],
    blocks: {
      L: { ecPerBlock: 20, g1Count: 2, g1Data: 78, g2Count: 0, g2Data: 0 },
      M: { ecPerBlock: 18, g1Count: 4, g1Data: 31, g2Count: 0, g2Data: 0 },
      Q: { ecPerBlock: 18, g1Count: 2, g1Data: 14, g2Count: 4, g2Data: 15 },
      H: { ecPerBlock: 26, g1Count: 4, g1Data: 13, g2Count: 1, g2Data: 14 },
    },
  },
  {
    version: 8,
    size: 49,
    totalCodewords: 242,
    remainderBits: 0,
    alignments: [6, 24, 42],
    blocks: {
      L: { ecPerBlock: 24, g1Count: 2, g1Data: 97, g2Count: 0, g2Data: 0 },
      M: { ecPerBlock: 22, g1Count: 2, g1Data: 38, g2Count: 2, g2Data: 39 },
      Q: { ecPerBlock: 22, g1Count: 4, g1Data: 18, g2Count: 2, g2Data: 19 },
      H: { ecPerBlock: 26, g1Count: 4, g1Data: 14, g2Count: 2, g2Data: 15 },
    },
  },
  {
    version: 9,
    size: 53,
    totalCodewords: 292,
    remainderBits: 0,
    alignments: [6, 26, 46],
    blocks: {
      L: { ecPerBlock: 30, g1Count: 2, g1Data: 116, g2Count: 0, g2Data: 0 },
      M: { ecPerBlock: 22, g1Count: 3, g1Data: 36, g2Count: 2, g2Data: 37 },
      Q: { ecPerBlock: 20, g1Count: 4, g1Data: 16, g2Count: 4, g2Data: 17 },
      H: { ecPerBlock: 24, g1Count: 4, g1Data: 12, g2Count: 4, g2Data: 13 },
    },
  },
  {
    version: 10,
    size: 57,
    totalCodewords: 346,
    remainderBits: 0,
    alignments: [6, 28, 50],
    blocks: {
      L: { ecPerBlock: 18, g1Count: 2, g1Data: 68, g2Count: 2, g2Data: 69 },
      M: { ecPerBlock: 26, g1Count: 4, g1Data: 43, g2Count: 1, g2Data: 44 },
      Q: { ecPerBlock: 24, g1Count: 6, g1Data: 19, g2Count: 2, g2Data: 20 },
      H: { ecPerBlock: 28, g1Count: 6, g1Data: 15, g2Count: 2, g2Data: 16 },
    },
  },
];

// GF(256) with primitive polynomial 0x11D
const EXP_TABLE = new Uint8Array(512);
const LOG_TABLE = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP_TABLE[i] = x;
    EXP_TABLE[i + 255] = x;
    LOG_TABLE[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP_TABLE[LOG_TABLE[a] + LOG_TABLE[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = EXP_TABLE[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

const EC_FORMAT_BITS: Record<QrEcLevel, number> = {
  L: 1,
  M: 0,
  Q: 3,
  H: 2,
};

function computeFormatBits(ec: QrEcLevel, mask: number): number {
  const data = (EC_FORMAT_BITS[ec] << 3) | mask;
  let rem = data << 10;
  const gen = 0x537;
  for (let i = 4; i >= 0; i--) {
    if ((rem >> (i + 10)) & 1) {
      rem ^= gen << i;
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version: number): number {
  let rem = version << 12;
  const gen = 0x1f25;
  for (let i = 5; i >= 0; i--) {
    if ((rem >> (i + 12)) & 1) {
      rem ^= gen << i;
    }
  }
  return (version << 12) | rem;
}

function createMatrix(size: number): { modules: number[][]; isFunction: boolean[][] } {
  const modules = Array.from({ length: size }, () => Array(size).fill(0));
  const isFunction = Array.from({ length: size }, () => Array(size).fill(false));
  return { modules, isFunction };
}

function setFuncModule(
  modules: number[][],
  isFunction: boolean[][],
  r: number,
  c: number,
  val: number
) {
  modules[r][c] = val;
  isFunction[r][c] = true;
}

function drawFinderPattern(
  modules: number[][],
  isFunction: boolean[][],
  row: number,
  col: number
) {
  const size = modules.length;
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = row + dr;
      const c = col + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const isBorder = dr === -1 || dr === 7 || dc === -1 || dc === 7;
      const isDark =
        !isBorder &&
        (dr === 0 ||
          dr === 6 ||
          dc === 0 ||
          dc === 6 ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      setFuncModule(modules, isFunction, r, c, isDark ? 1 : 0);
    }
  }
}

function drawAlignmentPattern(
  modules: number[][],
  isFunction: boolean[][],
  centerR: number,
  centerC: number
) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      setFuncModule(modules, isFunction, centerR + dr, centerC + dc, dist === 1 ? 0 : 1);
    }
  }
}

function setupFunctionPatterns(spec: VersionSpec) {
  const { size } = spec;
  const { modules, isFunction } = createMatrix(size);

  // Finder patterns
  drawFinderPattern(modules, isFunction, 0, 0);
  drawFinderPattern(modules, isFunction, 0, size - 7);
  drawFinderPattern(modules, isFunction, size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const bit = i % 2 === 0 ? 1 : 0;
    setFuncModule(modules, isFunction, 6, i, bit);
    setFuncModule(modules, isFunction, i, 6, bit);
  }

  // Alignment patterns
  const pos = spec.alignments;
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === pos.length - 1) ||
        (i === pos.length - 1 && j === 0)
      ) {
        continue;
      }
      drawAlignmentPattern(modules, isFunction, pos[i], pos[j]);
    }
  }

  // Dark module
  setFuncModule(modules, isFunction, size - 8, 8, 1);

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      isFunction[8][i] = true;
      isFunction[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    isFunction[8][size - 1 - i] = true;
    isFunction[size - 1 - i][8] = true;
  }

  // Version info for version >= 7
  if (spec.version >= 7) {
    const vBits = computeVersionBits(spec.version);
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setFuncModule(modules, isFunction, a, b, bit);
      setFuncModule(modules, isFunction, b, a, bit);
    }
  }

  return { modules, isFunction };
}

function drawFormatBits(modules: number[][], ec: QrEcLevel, mask: number) {
  const size = modules.length;
  const bits = computeFormatBits(ec, mask);

  for (let i = 0; i <= 5; i++) modules[8][i] = (bits >> i) & 1;
  modules[8][7] = (bits >> 6) & 1;
  modules[8][8] = (bits >> 7) & 1;
  modules[7][8] = (bits >> 8) & 1;
  for (let i = 9; i < 15; i++) modules[14 - i][8] = (bits >> i) & 1;

  for (let i = 0; i < 8; i++) modules[8][size - 1 - i] = (bits >> i) & 1;
  for (let i = 8; i < 15; i++) modules[size - 15 + i][8] = (bits >> i) & 1;
}

function applyMask(
  baseModules: number[][],
  isFunction: boolean[][],
  mask: number
): number[][] {
  const size = baseModules.length;
  const out = baseModules.map((row) => row.slice());
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFunction[r][c]) continue;
      let invert = false;
      switch (mask) {
        case 0: invert = (r + c) % 2 === 0; break;
        case 1: invert = r % 2 === 0; break;
        case 2: invert = c % 3 === 0; break;
        case 3: invert = (r + c) % 3 === 0; break;
        case 4: invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; break;
        case 5: invert = ((r * c) % 2) + ((r * c) % 3) === 0; break;
        case 6: invert = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; break;
        case 7: invert = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; break;
      }
      if (invert) out[r][c] ^= 1;
    }
  }
  return out;
}

function penaltyScore(modules: number[][]): number {
  const size = modules.length;
  let score = 0;

  // Rule 1: adjacent modules in row/col
  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 3: finder-like pattern
  const checkPattern = (arr: number[]) => {
    let hits = 0;
    for (let i = 0; i <= arr.length - 11; i++) {
      if (
        (arr[i] === 1 && arr[i+1] === 0 && arr[i+2] === 1 && arr[i+3] === 1 && arr[i+4] === 1 &&
         arr[i+5] === 0 && arr[i+6] === 1 && arr[i+7] === 0 && arr[i+8] === 0 && arr[i+9] === 0 && arr[i+10] === 0) ||
        (arr[i] === 0 && arr[i+1] === 0 && arr[i+2] === 0 && arr[i+3] === 0 && arr[i+4] === 1 &&
         arr[i+5] === 0 && arr[i+6] === 1 && arr[i+7] === 1 && arr[i+8] === 1 && arr[i+9] === 0 && arr[i+10] === 1)
      ) {
        hits += 40;
      }
    }
    return hits;
  };
  for (let r = 0; r < size; r++) score += checkPattern(modules[r]);
  for (let c = 0; c < size; c++) {
    const col = modules.map((row) => row[c]);
    score += checkPattern(col);
  }

  // Rule 4: dark ratio
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c] === 1) dark++;
    }
  }
  const pct = (dark * 100) / (size * size);
  const k = Math.floor(Math.abs(pct - 50) / 5);
  score += k * 10;

  return score;
}

export function generateQrMatrix(text: string, ecLevel: QrEcLevel = 'M'): number[][] {
  const bytes = new TextEncoder().encode(text || 'https://omnitoolz.studio');

  // Choose smallest fitting version (1..10)
  let chosenSpec: VersionSpec | null = null;
  for (const spec of VERSION_SPECS) {
    const blk = spec.blocks[ecLevel];
    const dataCapacity = blk.g1Count * blk.g1Data + blk.g2Count * blk.g2Data;
    const lenBits = spec.version <= 9 ? 8 : 16;
    const requiredBits = 4 + lenBits + bytes.length * 8;
    if (requiredBits <= dataCapacity * 8) {
      chosenSpec = spec;
      break;
    }
  }

  if (!chosenSpec) {
    // Fallback to version 10 & truncate bytes cleanly if text exceeds 274+ bytes
    chosenSpec = VERSION_SPECS[VERSION_SPECS.length - 1];
  }

  const blk = chosenSpec.blocks[ecLevel];
  const dataCapacityBytes = blk.g1Count * blk.g1Data + blk.g2Count * blk.g2Data;
  const lenBits = chosenSpec.version <= 9 ? 8 : 16;
  const maxBytes = Math.floor((dataCapacityBytes * 8 - 4 - lenBits) / 8);
  const payload = bytes.slice(0, maxBytes);

  // Build bitstream
  const bits: number[] = [];
  const pushBits = (val: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(payload.length, lenBits);
  for (const b of payload) pushBits(b, 8);

  const totalDataBits = dataCapacityBytes * 8;
  const terminator = Math.min(4, totalDataBits - bits.length);
  for (let i = 0; i < terminator; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(dataCapacityBytes);
  for (let i = 0; i < bits.length / 8; i++) {
    let v = 0;
    for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
    dataBytes[i] = v;
  }
  let padToggle = 0;
  for (let i = bits.length / 8; i < dataCapacityBytes; i++) {
    dataBytes[i] = padToggle === 0 ? 0xec : 0x11;
    padToggle ^= 1;
  }

  // Split into blocks & compute EC
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let i = 0; i < blk.g1Count; i++) {
    const slice = dataBytes.slice(offset, offset + blk.g1Data);
    offset += blk.g1Data;
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, blk.ecPerBlock));
  }
  for (let i = 0; i < blk.g2Count; i++) {
    const slice = dataBytes.slice(offset, offset + blk.g2Data);
    offset += blk.g2Data;
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, blk.ecPerBlock));
  }

  // Interleave data codewords + EC codewords
  const allCodewords: number[] = [];
  const maxDataLen = Math.max(blk.g1Data, blk.g2Data);
  for (let i = 0; i < maxDataLen; i++) {
    for (const db of dataBlocks) {
      if (i < db.length) allCodewords.push(db[i]);
    }
  }
  for (let i = 0; i < blk.ecPerBlock; i++) {
    for (const eb of ecBlocks) {
      if (i < eb.length) allCodewords.push(eb[i]);
    }
  }

  const finalBits: number[] = [];
  for (const cw of allCodewords) {
    for (let b = 7; b >= 0; b--) finalBits.push((cw >> b) & 1);
  }
  for (let i = 0; i < chosenSpec.remainderBits; i++) finalBits.push(0);

  // Place data bits in zig-zag
  const { modules, isFunction } = setupFunctionPatterns(chosenSpec);
  const size = chosenSpec.size;
  let bitIdx = 0;
  let upward = true;

  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--; // skip timing column
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!isFunction[r][c]) {
          modules[r][c] = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
        }
      }
    }
    upward = !upward;
  }

  // Evaluate all 8 masks and choose lowest penalty
  let bestMatrix = modules;
  let bestPenalty = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const masked = applyMask(modules, isFunction, mask);
    drawFormatBits(masked, ecLevel, mask);
    const p = penaltyScore(masked);
    if (p < bestPenalty) {
      bestPenalty = p;
      bestMatrix = masked;
    }
  }

  return bestMatrix;
}

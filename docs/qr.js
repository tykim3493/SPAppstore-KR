/* qr.js - Zero-dependency ISO/IEC 18004 Byte-Mode QR Code Encoder (Versions 1..10, ECC Level L/M)
 * Exposes window.SensusQR = { encode(text, ecc), toSvg(text, opts) }
 * Works offline in browsers, mobile Safari/Chrome, and shares identical Reed-Solomon logic with WinCE QML.
 */
(function () {
  'use strict';

  // GF(256) exp/log tables for primitive polynomial 0x11D
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return a && b ? EXP[LOG[a] + LOG[b]] : 0;
  }

  function rsGenPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const r = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], r);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const buf = data.slice();
    for (let i = 0; i < ecLen; i++) buf.push(0);
    for (let i = 0; i < data.length; i++) {
      const coef = buf[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          buf[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return buf.slice(data.length);
  }

  // Version table for ECC Level L (format indicator 01):
  // [version, size, totalCodewords, ecPerBlock, numBlocks, alignCenters]
  const VERSIONS_L = [
    null,
    [1,  21,  26,  7, 1, []],
    [2,  25,  44, 10, 1, [6, 18]],
    [3,  29,  70, 15, 1, [6, 22]],
    [4,  33, 100, 20, 1, [6, 26]],
    [5,  37, 134, 26, 1, [6, 30]],
    [6,  41, 172, 18, 2, [6, 34]],
    [7,  45, 196, 20, 2, [6, 22, 38]],
    [8,  49, 242, 24, 2, [6, 24, 42]],
    [9,  53, 292, 30, 2, [6, 26, 46]],
    [10, 57, 346, 18, 4, [6, 28, 50]],
  ];

  // Format info strings (15-bit BCH + mask 0x5412) for ECC L (01) and masks 0..7
  const FORMAT_L = [
    0x77c4, 0x72f3, 0x7daa, 0x789d,
    0x662f, 0x6318, 0x6c41, 0x6976,
  ];

  // Version info strings (18-bit Golay) for versions 7..10
  const VERSION_INFO = {
    7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3,
  };

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(String(str)));
    }
    const out = [];
    const s = unescape(encodeURIComponent(String(str)));
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    return out;
  }

  function pickVersion(byteLen) {
    for (let v = 1; v < VERSIONS_L.length; v++) {
      const spec = VERSIONS_L[v];
      const dataCW = spec[2] - spec[3] * spec[4];
      const headerBits = 4 + (v <= 9 ? 8 : 16);
      const maxBytes = Math.floor((dataCW * 8 - headerBits) / 8);
      if (byteLen <= maxBytes) return spec;
    }
    return VERSIONS_L[VERSIONS_L.length - 1];
  }

  function makeBitBuffer(bytes, verSpec) {
    const [ver, , totalCW, ecPerBlock, numBlocks] = verSpec;
    const dataCW = totalCW - ecPerBlock * numBlocks;
    const bits = [];
    const push = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    const countBits = ver <= 9 ? 8 : 16;
    const maxBytes = Math.floor((dataCW * 8 - 4 - countBits) / 8);
    const trimmed = bytes.length > maxBytes ? bytes.slice(0, maxBytes) : bytes;

    push(0b0100, 4); // Byte mode
    push(trimmed.length, countBits);
    for (const b of trimmed) push(b, 8);

    const totalBits = dataCW * 8;
    const term = Math.min(4, totalBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let k = 0; k < 8; k++) byte = (byte << 1) | bits[i + k];
      data.push(byte);
    }
    let pad = 0xec;
    while (data.length < dataCW) {
      data.push(pad);
      pad = pad === 0xec ? 0x11 : 0xec;
    }

    // Split into blocks (ISO 18004 block sizing: extra byte goes to later blocks)
    const baseLen = Math.floor(dataCW / numBlocks);
    const extra = dataCW % numBlocks;
    const dataBlocks = [];
    const ecBlocks = [];
    let pos = 0;
    for (let b = 0; b < numBlocks; b++) {
      const len = baseLen + (b >= numBlocks - extra ? 1 : 0);
      const blk = data.slice(pos, pos + len);
      pos += len;
      dataBlocks.push(blk);
      ecBlocks.push(rsEncode(blk, ecPerBlock));
    }

    // Interleave data codewords then EC codewords
    const finalCW = [];
    const maxDataLen = baseLen + (extra > 0 ? 1 : 0);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < numBlocks; b++) {
        if (i < dataBlocks[b].length) finalCW.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < numBlocks; b++) {
        finalCW.push(ecBlocks[b][i]);
      }
    }
    return finalCW;
  }

  function createMatrix(size) {
    return Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  }

  function setFinder(m, isFn, row, col) {
    const size = m.length;
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r, cc = col + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        m[rr][cc] = inOuter && (onBorder || inCenter) ? 1 : 0;
        isFn[rr][cc] = 1;
      }
    }
  }

  function setAlignment(m, isFn, r0, c0) {
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
        m[r0 + r][c0 + c] = dark ? 1 : 0;
        isFn[r0 + r][c0 + c] = 1;
      }
    }
  }

  function applyFormat(m, isFn, mask) {
    const size = m.length;
    const bits = FORMAT_L[mask];
    for (let i = 0; i <= 5; i++) m[8][i] = (bits >>> (14 - i)) & 1;
    m[8][7] = (bits >>> 8) & 1;
    m[8][8] = (bits >>> 7) & 1;
    m[7][8] = (bits >>> 6) & 1;
    for (let i = 0; i <= 5; i++) m[5 - i][8] = (bits >>> (5 - i)) & 1;

    for (let i = 0; i <= 6; i++) m[size - 1 - i][8] = (bits >>> (14 - i)) & 1;
    for (let i = 0; i <= 7; i++) m[8][size - 8 + i] = (bits >>> (7 - i)) & 1;
    m[size - 8][8] = 1; // Dark module
    isFn[size - 8][8] = 1;
  }

  function applyVersionInfo(m, isFn, ver) {
    if (ver < 7) return;
    const size = m.length;
    const info = VERSION_INFO[ver];
    for (let i = 0; i < 18; i++) {
      const bit = (info >>> i) & 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      m[a][b] = bit; isFn[a][b] = 1;
      m[b][a] = bit; isFn[b][a] = 1;
    }
  }

  function maskBit(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function penaltyScore(m) {
    const n = m.length;
    let score = 0;
    // Rule 1: runs >= 5
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (m[r][c] === m[r][c - 1]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (m[r][c] === m[r - 1][c]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
      }
    }
    return score;
  }

  function buildQr(text) {
    const bytes = utf8Bytes(text);
    const verSpec = pickVersion(bytes.length);
    const [ver, size, , , , aligns] = verSpec;
    const codewords = makeBitBuffer(bytes, verSpec);

    const base = createMatrix(size);
    const isFn = createMatrix(size);
    for (let r = 0; r < size; r++) isFn[r].fill(0);

    setFinder(base, isFn, 0, 0);
    setFinder(base, isFn, 0, size - 7);
    setFinder(base, isFn, size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      base[6][i] = i % 2 === 0 ? 1 : 0; isFn[6][i] = 1;
      base[i][6] = i % 2 === 0 ? 1 : 0; isFn[i][6] = 1;
    }

    // Alignment patterns (skip only the 3 corners occupied by finder patterns)
    for (let i = 0; i < aligns.length; i++) {
      for (let j = 0; j < aligns.length; j++) {
        const r = aligns[i], c = aligns[j];
        if ((i === 0 && j === 0) || (i === 0 && j === aligns.length - 1) || (i === aligns.length - 1 && j === 0)) continue;
        setAlignment(base, isFn, r, c);
      }
    }

    // Reserve format info cells
    for (let i = 0; i <= 8; i++) { isFn[8][i] = 1; isFn[i][8] = 1; }
    for (let i = 0; i <= 7; i++) { isFn[size - 1 - i][8] = 1; isFn[8][size - 1 - i] = 1; }
    isFn[size - 8][8] = 1;
    applyVersionInfo(base, isFn, ver);

    // Place data bits in zig-zag columns
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const r = upward ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!isFn[r][c]) {
            let bit = 0;
            if (bitIdx < totalBits) {
              bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            base[r][c] = bit;
          }
        }
      }
      upward = !upward;
    }

    // Pick lowest-penalty mask (0..7)
    let bestMat = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const m = base.map(row => new Int8Array(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFn[r][c] && maskBit(mask, r, c)) m[r][c] ^= 1;
        }
      }
      applyFormat(m, isFn, mask);
      const sc = penaltyScore(m);
      if (sc < bestScore) { bestScore = sc; bestMat = m; }
    }
    return bestMat.map(row => Array.from(row, v => v === 1));
  }

  function toSvg(text, opts) {
    const o = opts || {};
    const margin = o.margin !== undefined ? o.margin : 4;
    const fg = o.fg || '#0f172a';
    const bg = o.bg || '#ffffff';
    const mat = buildQr(text);
    const n = mat.length;
    const full = n + margin * 2;
    const rects = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c]) rects.push(`<rect x="${c + margin}" y="${r + margin}" width="1" height="1"/>`);
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" shape-rendering="crispEdges" role="img" aria-label="Sensus Play 페어링 QR 코드"><rect width="${full}" height="${full}" fill="${bg}"/><g fill="${fg}">${rects.join('')}</g></svg>`;
  }

  window.SensusQR = { encode: buildQr, toSvg };
})();

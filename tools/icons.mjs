// Custom minimalist invoice & tax-ledger icon for th-vat-wht (#f5f3ec paper on #2f5746 sage, #d9a441 tax accent).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function inRoundedRect(x, y, rx, ry, rw, rh, r) {
  const cx = Math.max(rx + r, Math.min(rx + rw - r, x));
  const cy = Math.max(ry + r, Math.min(ry + rh - r, y));
  return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh && Math.hypot(x - cx, y - cy) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.036;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Outer paper invoice sheet
      const onSheet = inRoundedRect(u, v, n * 0.22, n * 0.16, n * 0.56, n * 0.68, n * 0.06);
      // Clean invoice lines carved inside sheet
      const dLine1 = distToSegment(u, v, n * 0.31, n * 0.31, n * 0.69, n * 0.31);
      const dLine2 = distToSegment(u, v, n * 0.31, n * 0.43, n * 0.58, n * 0.43);
      const dLine3 = distToSegment(u, v, n * 0.31, n * 0.55, n * 0.52, n * 0.55);
      // Gold WHT percentage / check seal at bottom right of invoice
      const sealDist = Math.hypot(u - n * 0.65, v - n * 0.67);
      const onSeal = sealDist < n * 0.115;
      const dCheck1 = distToSegment(u, v, n * 0.60, n * 0.67, n * 0.64, n * 0.71);
      const dCheck2 = distToSegment(u, v, n * 0.64, n * 0.71, n * 0.71, n * 0.62);

      let color = 0x2f5746;
      if (onSheet) {
        color = 0xf5f3ec;
        if (Math.min(dLine1, dLine2, dLine3) < stroke * 0.85) color = 0x2f5746;
      }
      if (onSeal) {
        color = Math.min(dCheck1, dCheck2) < stroke * 0.72 ? 0xf5f3ec : 0xd9a441;
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

// Fastest bulk IBAN validator: one pass over the raw bytes, line by line.
// Packed per-byte table: 0 invalid, 1..10 digit (value+1),
// 110..135 letter (100+value, value 10..35), -1 space.
const tab = new Int16Array(256);
const up = new Uint8Array(256);
for (let c = 48; c <= 57; c++) tab[c] = c - 47;
for (let c = 65; c <= 90; c++) { tab[c] = c - 55 + 100; up[c] = c; }
for (let c = 97; c <= 122; c++) { tab[c] = c - 87 + 100; up[c] = c - 32; }
tab[32] = -1;
const HEAD_MULT = 1000000 % 97; // 10^6 mod 97: the moved head is 6 digits

function run(buf) {
  let out = Buffer.allocUnsafe(Math.max(1024, (buf.length >> 1) + 64));
  let o = 0;
  const n = buf.length;
  let start = 0;
  while (start < n) {
    let end = buf.indexOf(10, start);
    if (end === -1) end = n;
    let i = start;
    // Head: first four non-space characters (CC + two check digits).
    let pos = 0;
    let ok = 1;
    let cc0 = 88, cc1 = 88, ccOk = 1;
    let head = 0;
    while (i < end && pos < 4) {
      const b = buf[i++];
      const t = tab[b];
      if (t === -1) continue;
      if (pos < 2) {
        if (t >= 110) {
          if (ccOk === 1) { if (pos === 0) cc0 = up[b]; else cc1 = up[b]; }
          head = head * 100 + (t - 100);
        } else { ok = 0; ccOk = 0; cc0 = 88; cc1 = 88; }
      } else if (t >= 1 && t <= 10) {
        head = head * 10 + (t - 1);
      } else {
        ok = 0;
      }
      pos++;
    }
    // Body: accumulate as a number, reduced mod 97 only when large.
    let acc = 0;
    while (i < end) {
      const t = tab[buf[i++]];
      if (t === -1) continue;
      pos++;
      if (t === 0) { ok = 0; continue; }
      if (acc > 1000000000000) acc %= 97;
      if (t <= 10) acc = acc * 10 + (t - 1);
      else acc = acc * 100 + (t - 100);
    }
    if (o + 11 > out.length) {
      const bigger = Buffer.allocUnsafe(out.length * 2);
      out.copy(bigger, 0, 0, o);
      out = bigger;
    }
    if (pos < 2) { cc0 = 88; cc1 = 88; }
    out[o++] = cc0;
    out[o++] = cc1;
    if (ok === 1 && pos >= 15 && pos <= 34 && ((acc % 97) * HEAD_MULT + head) % 97 === 1) {
      out[o++] = 32; out[o++] = 86; out[o++] = 65; out[o++] = 76;
      out[o++] = 73; out[o++] = 68; out[o++] = 10;
    } else {
      out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
      out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    }
    start = end + 1;
  }
  return out.subarray(0, o);
}

const inputDir = process.argv[2] || '/input';
const outputDir = process.argv[3] || '/output';
for (const name of readdirSync(inputDir)) {
  if (name.endsWith('.in')) {
    const data = readFileSync(inputDir + '/' + name);
    writeFileSync(outputDir + '/' + name.slice(0, -3) + '.out', run(data));
  }
}

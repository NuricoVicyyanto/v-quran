/**
 * Generates the Al-Qur'an app icons and splash emblem with no external deps.
 * Run: node scripts/generate-icons.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '../assets/images');

const GOLD = [217, 182, 127];
const CREAM = [246, 242, 233];

const mix = (a, b, t) => a.map((value, index) => Math.round(value + (b[index] - value) * t));

const clamp01 = (value) => Math.min(1, Math.max(0, value));

function render(size, options = {}) {
  const ss = size <= 128 ? 4 : 2;
  const dim = size * ss;
  const buffer = Buffer.alloc(dim * dim * 4);
  const scale = size / 1024;

  const blend = (x, y, color, alpha) => {
    if (x < 0 || y < 0 || x >= dim || y >= dim) return;
    const a = clamp01(alpha);
    if (a <= 0) return;
    const index = (y * dim + x) * 4;
    const srcA = a * (color[3] ?? 1);
    const dstA = buffer[index + 3] / 255;
    const outA = srcA + dstA * (1 - srcA);
    if (outA <= 0) return;

    buffer[index] = Math.round((color[0] * srcA + buffer[index] * dstA * (1 - srcA)) / outA);
    buffer[index + 1] = Math.round(
      (color[1] * srcA + buffer[index + 1] * dstA * (1 - srcA)) / outA,
    );
    buffer[index + 2] = Math.round(
      (color[2] * srcA + buffer[index + 2] * dstA * (1 - srcA)) / outA,
    );
    buffer[index + 3] = Math.round(outA * 255);
  };

  const fillCircle = (cx, cy, radius, color, alpha = 1) => {
    const ccx = cx * scale * ss;
    const ccy = cy * scale * ss;
    const rr = radius * scale * ss;
    const bound = rr + 1;
    for (let y = Math.floor(ccy - bound); y <= Math.ceil(ccy + bound); y += 1) {
      for (let x = Math.floor(ccx - bound); x <= Math.ceil(ccx + bound); x += 1) {
        const dx = x + 0.5 - ccx;
        const dy = y + 0.5 - ccy;
        if (dx * dx + dy * dy <= rr * rr) blend(x, y, color, alpha);
      }
    }
  };

  const strokeCircle = (cx, cy, radius, width, color, alpha = 1) => {
    const ccx = cx * scale * ss;
    const ccy = cy * scale * ss;
    const rr = radius * scale * ss;
    const half = (width * scale * ss) / 2;
    const inner = rr - half;
    const outer = rr + half;
    const bound = outer + 1;
    for (let y = Math.floor(ccy - bound); y <= Math.ceil(ccy + bound); y += 1) {
      for (let x = Math.floor(ccx - bound); x <= Math.ceil(ccx + bound); x += 1) {
        const dx = x + 0.5 - ccx;
        const dy = y + 0.5 - ccy;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance >= inner && distance <= outer) {
          const edge = Math.min(1, distance - inner, outer - distance);
          blend(x, y, color, alpha * clamp01(edge));
        }
      }
    }
  };

  const fillStar = (cx, cy, outerRadius, innerRadius, points, rotation, color, alpha = 1) => {
    const vertices = [];
    for (let i = 0; i < points * 2; i += 1) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = rotation + (i * Math.PI) / points;
      vertices.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
    }

    const xs = vertices.map((vertex) => vertex[0] * scale * ss);
    const ys = vertices.map((vertex) => vertex[1] * scale * ss);
    const minX = Math.floor(Math.min(...xs));
    const maxX = Math.ceil(Math.max(...xs));
    const minY = Math.floor(Math.min(...ys));
    const maxY = Math.ceil(Math.max(...ys));

    const inside = (px, py) => {
      let result = false;
      for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
        const xi = vertices[i][0] * scale * ss;
        const yi = vertices[i][1] * scale * ss;
        const xj = vertices[j][0] * scale * ss;
        const yj = vertices[j][1] * scale * ss;
        const intersects =
          yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
        if (intersects) result = !result;
      }
      return result;
    };

    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        if (inside(x + 0.5, y + 0.5)) blend(x, y, color, alpha);
      }
    }
  };

  const drawBackground = (withBackground) => {
    if (!withBackground) return;
    for (let y = 0; y < dim; y += 1) {
      const t = y / (dim - 1);
      const row = mix([56, 54, 90], [26, 24, 42], t);
      for (let x = 0; x < dim; x += 1) {
        const index = (y * dim + x) * 4;
        buffer[index] = row[0];
        buffer[index + 1] = row[1];
        buffer[index + 2] = row[2];
        buffer[index + 3] = 255;
      }
    }

    // Soft gold glow behind the emblem.
    const cx = 512 * scale * ss;
    const cy = 500 * scale * ss;
    const radius = 560 * scale * ss;
    for (let y = 0; y < dim; y += 1) {
      for (let x = 0; x < dim; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance >= radius) continue;
        const falloff = (1 - distance / radius) ** 2;
        blend(x, y, GOLD, 0.16 * falloff);
      }
    }
  };

  const fillCrescent = (cx, cy, radius, cutX, cutY, cutRadius, color, alpha = 1) => {
    const ccx = cx * scale * ss;
    const ccy = cy * scale * ss;
    const rr = radius * scale * ss;
    const cutCx = cutX * scale * ss;
    const cutCy = cutY * scale * ss;
    const cutRr = cutRadius * scale * ss;
    const bound = rr + 1;

    for (let y = Math.floor(ccy - bound); y <= Math.ceil(ccy + bound); y += 1) {
      for (let x = Math.floor(ccx - bound); x <= Math.ceil(ccx + bound); x += 1) {
        const dx = x + 0.5 - ccx;
        const dy = y + 0.5 - ccy;
        if (dx * dx + dy * dy > rr * rr) continue;
        const cdx = x + 0.5 - cutCx;
        const cdy = y + 0.5 - cutCy;
        if (cdx * cdx + cdy * cdy < cutRr * cutRr) continue;
        blend(x, y, color, alpha);
      }
    }
  };

  const drawEmblem = () => {
    const primary = options.monochrome ? [255, 255, 255] : GOLD;
    const secondary = options.monochrome ? [255, 255, 255] : CREAM;
    strokeCircle(512, 512, 350, 4, primary, options.ringAlpha ?? 0.4);
    fillCrescent(500, 512, 230, 578, 488, 196, primary, 1);
    fillStar(704, 374, 62, 25, 8, -Math.PI / 8, primary, 1);
    fillStar(704, 374, 30, 13, 8, -Math.PI / 8, secondary, 0.9);
  };

  drawBackground(options.background ?? false);
  drawEmblem();

  return downsample(buffer, dim, size, ss);
}

function downsample(buffer, dim, size, ss) {
  const out = Buffer.alloc(size * size * 4);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;

      for (let sy = 0; sy < ss; sy += 1) {
        for (let sx = 0; sx < ss; sx += 1) {
          const index = ((y * ss + sy) * dim + (x * ss + sx)) * 4;
          const alpha = buffer[index + 3] / 255;
          r += buffer[index] * alpha;
          g += buffer[index + 1] * alpha;
          b += buffer[index + 2] * alpha;
          a += alpha;
        }
      }

      const outIndex = (y * size + x) * 4;
      if (a > 0) {
        out[outIndex] = Math.round(r / a);
        out[outIndex + 1] = Math.round(g / a);
        out[outIndex + 2] = Math.round(b / a);
        out[outIndex + 3] = Math.round((a / (ss * ss)) * 255);
      }
    }
  }

  return out;
}

function writePng(name, size, options) {
  const png = new PNG({ width: size, height: size });
  png.data = render(size, options);
  fs.writeFileSync(path.join(outDir, name), PNG.sync.write(png));
  console.log(`wrote ${name} (${size}x${size})`);
}

fs.mkdirSync(outDir, { recursive: true });
writePng('icon.png', 1024, { background: true });
writePng('adaptive-icon.png', 1024, { background: false, ringAlpha: 0.35 });
writePng('monochrome-icon.png', 1024, { background: false, ringAlpha: 0.25, monochrome: true });
writePng('splash-icon.png', 1024, { background: false, ringAlpha: 0.4 });
writePng('favicon.png', 64, { background: true });

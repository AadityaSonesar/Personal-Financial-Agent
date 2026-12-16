const MAP_CACHE = new Map();
const MAX_CACHE_ENTRIES = 64;

/**
 * Returns true only in Chromium-based browsers where SVG `<filter>` in CSS
 * `backdrop-filter: url(#...)` is supported reliably without broken compositing.
 */
export function supportsSvgBackdropRefraction() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return false;
  if (window.matchMedia?.('(prefers-reduced-transparency: reduce)')?.matches) return false;

  const ua = navigator.userAgent || '';
  if (/Firefox|FxiOS/i.test(ua)) return false;
  return /Chrome|Chromium|Edg|OPR|CriOS/i.test(ua);
}

function quantize(value, step) {
  return Math.max(step, Math.round(value / step) * step);
}

/**
 * Signed distance to an axis-aligned rounded box centered at origin.
 * Negative inside the shape, 0 on the boundary, positive outside.
 */
function sdRoundedBox(px, py, halfW, halfH, r) {
  const qx = Math.abs(px) - halfW + r;
  const qy = Math.abs(py) - halfH + r;
  const outX = Math.max(qx, 0);
  const outY = Math.max(qy, 0);
  return Math.hypot(outX, outY) + Math.min(Math.max(qx, qy), 0) - r;
}

/**
 * Generates an SVG `<feDisplacementMap>` RGB data-URL image modeling a convex
 * Apple Liquid Glass bezel using Snell's Law (n_glass = 1.52).
 */
export function generateLiquidGlassMap({
  width,
  height,
  radius = 18,
  bezelWidth = 22,
  ior = 1.52,
  maxSide = 256,
}) {
  if (typeof document === 'undefined' || width < 8 || height < 8) {
    return null;
  }

  const qw = quantize(width, 8);
  const qh = quantize(height, 8);
  const qr = quantize(Math.min(radius, Math.min(qw, qh) / 2), 2);
  const qb = quantize(Math.min(bezelWidth, Math.min(qw, qh) / 2), 2);
  const cacheKey = `${qw}x${qh}:${qr}:${qb}:${ior}:${maxSide}`;

  if (MAP_CACHE.has(cacheKey)) {
    const cached = MAP_CACHE.get(cacheKey);
    // Refresh LRU order
    MAP_CACHE.delete(cacheKey);
    MAP_CACHE.set(cacheKey, cached);
    return cached;
  }

  const scaleFactor = Math.min(1, maxSide / Math.max(qw, qh));
  const mapW = Math.max(16, Math.round(qw * scaleFactor));
  const mapH = Math.max(16, Math.round(qh * scaleFactor));
  const scaledRadius = qr * scaleFactor;
  const scaledBezel = Math.max(2, qb * scaleFactor);

  const canvas = document.createElement('canvas');
  canvas.width = mapW;
  canvas.height = mapH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(mapW, mapH);
  const data = img.data;

  const halfW = mapW / 2;
  const halfH = mapH / 2;
  const effectiveR = Math.min(scaledRadius, halfW - 1, halfH - 1);

  const vecX = new Float32Array(mapW * mapH);
  const vecY = new Float32Array(mapW * mapH);
  let maxDisplacement = 0.0001;

  const eps = 0.75;

  for (let y = 0; y < mapH; y += 1) {
    const py = y + 0.5 - halfH;
    for (let x = 0; x < mapW; x += 1) {
      const px = x + 0.5 - halfW;
      const d = sdRoundedBox(px, py, halfW, halfH, effectiveR);
      if (d >= 0) continue;

      const distFromEdge = -d;
      if (distFromEdge >= scaledBezel) continue;

      // t = 0 at the outer rim (maximum lens slope), t = 1 at the flat interior
      const t = Math.max(0, Math.min(1, distFromEdge / scaledBezel));
      const u = 1 - t;
      const h = Math.sqrt(Math.max(0, 1 - u * u));
      const slope = u / Math.sqrt(Math.max(0.055, 1 - u * u));
      const theta1 = Math.atan(slope);
      const theta2 = Math.asin(Math.min(0.99, Math.sin(theta1) / ior));
      const refractMag = (1.15 + 0.5 * h) * Math.tan(theta1 - theta2);

      // Finite-difference inward normal of rounded box SDF
      const gx =
        sdRoundedBox(px + eps, py, halfW, halfH, effectiveR) -
        sdRoundedBox(px - eps, py, halfW, halfH, effectiveR);
      const gy =
        sdRoundedBox(px, py + eps, halfW, halfH, effectiveR) -
        sdRoundedBox(px, py - eps, halfW, halfH, effectiveR);
      const glen = Math.hypot(gx, gy) || 1;
      // Inward normal points toward negative d
      const nx = -gx / glen;
      const ny = -gy / glen;

      const dx = nx * refractMag;
      const dy = ny * refractMag;
      const idx = y * mapW + x;
      vecX[idx] = dx;
      vecY[idx] = dy;

      const absMax = Math.max(Math.abs(dx), Math.abs(dy));
      if (absMax > maxDisplacement) maxDisplacement = absMax;
    }
  }

  const invMax = 1 / maxDisplacement;
  for (let i = 0; i < mapW * mapH; i += 1) {
    const p = i * 4;
    const vx = Math.max(-1, Math.min(1, vecX[i] * invMax));
    const vy = Math.max(-1, Math.min(1, vecY[i] * invMax));
    data[p] = Math.round(128 + vx * 127);
    data[p + 1] = Math.round(128 + vy * 127);
    data[p + 2] = 128;
    data[p + 3] = 255;
  }

  ctx.putImageData(img, 0, 0);
  const result = {
    dataUrl: canvas.toDataURL('image/png'),
    width: qw,
    height: qh,
    maxDisplacement,
  };

  if (MAP_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = MAP_CACHE.keys().next().value;
    if (oldestKey !== undefined) MAP_CACHE.delete(oldestKey);
  }
  MAP_CACHE.set(cacheKey, result);
  return result;
}

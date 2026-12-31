import { useEffect, useRef, useState } from 'react';

/**
 * Animated ASCII portrait, adapted from the MIT-licensed
 * "Animated ASCII Portrait" project (see THIRD_PARTY_LICENSES-animated-ascii.txt).
 * Technique: sample the photo to one pixel per character cell, map luminance
 * to a character ramp, colour each glyph with the sampled pixel colour, reveal
 * with a scramble that settles from the face outwards, then keep it alive with
 * breathing sway, shimmer, cursor spotlight and click ripples.
 */
const RAMP = '  .:-~=+*?!7%8@0';
const SCRAMBLE = '!<>-_\\/[]{}=+*^?#%@$&01';
const CHAR_ASPECT = 0.6;
const REVEAL_SECONDS = 3.4;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hash = (a, b, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

export default function AsciiPortrait({ src, alt }) {
  const canvasRef = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, cells = [], cols = 0, rows = 0, cellW = 0, cellH = 0, W = 0, H = 0, disp = { x: 0, y: 0, w: 0, h: 0 };
    let start = performance.now();
    const mouse = { x: -9999, y: -9999, presence: 0 };
    const ripples = [];
    let disposed = false;

    const img = new Image();
    img.onload = () => { if (!disposed) { build(); start = performance.now(); raf = requestAnimationFrame(frame); } };
    img.onerror = () => { if (!disposed) setError(true); };
    img.src = src;

    function build() {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = parent.clientWidth; H = parent.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const aspect = img.width / img.height;
      // contain-fit: the FULL photo fits inside the frame, nothing cropped
      let dw0 = W, dh0 = W / aspect;
      if (dh0 > H) { dh0 = H; dw0 = H * aspect; }
      disp = { x: (W - dw0) / 2, y: (H - dh0) / 2, w: dw0, h: dh0 };
      rows = clamp(Math.round(dh0 / 6), 72, 190);
      cols = Math.max(24, Math.round((rows * aspect) / CHAR_ASPECT));
      cellH = dh0 / rows; cellW = dw0 / cols;
      const off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      const octx = off.getContext('2d', { willReadFrequently: true });
      octx.imageSmoothingQuality = 'high';
      // sample the whole photo into the grid (no crop)
      octx.drawImage(img, 0, 0, cols, rows);
      const px = octx.getImageData(0, 0, cols, rows).data;
      const lumAt = (c, r) => {
        const j = (clamp(r, 0, rows - 1) * cols + clamp(c, 0, cols - 1)) * 4;
        return (0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2]) / 255;
      };
      const fcx = cols * 0.5, fcy = rows * 0.36;
      cells = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4;
        const base = lumAt(c, r);
        let mean = 0, n = 0;
        for (let y = r - 2; y <= r + 2; y++) for (let x = c - 4; x <= c + 4; x++) { mean += lumAt(x, y); n++; }
        const lum = clamp(base + (base - mean / n) * 1.6, 0, 1);
        const fd = Math.hypot((c - fcx) / (cols * 0.22), (r - fcy) / (rows * 0.3));
        cells.push({
          c, r, R: px[i], G: px[i + 1], B: px[i + 2], lum,
          delay: 0.3 + clamp(fd / 3.2, 0, 1) * (REVEAL_SECONDS - 1.2) + hash(c, r) * 0.6,
          seed: hash(r, c, 7), body: r / rows,
        });
      }
      const sorted = cells.map((k) => k.lum).sort((a, b) => a - b);
      const lo = sorted[Math.floor(sorted.length * 0.03)] || 0;
      const hi = sorted[Math.floor(sorted.length * 0.97)] || 1;
      for (const k of cells) k.lum = clamp((k.lum - lo) / ((hi - lo) || 1), 0, 1);
    }

    function frame(now) {
      if (disposed) return;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H);
      const offsetX = disp.x, offsetY = disp.y;
      ctx.font = `bold ${cellH}px 'Courier New', ui-monospace, monospace`;
      // After the dots settle, crossfade into the clear real photo so the
      // final portrait is sharp and clearly recognisable.
      const photoAlpha = reduceMotion ? 0.95 : clamp((t - (REVEAL_SECONDS + 0.9)) / 2.0, 0, 1) * 0.95;
      if (photoAlpha > 0) {
        ctx.save(); ctx.globalAlpha = photoAlpha;
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        // full clear image, contain-fit — nothing cropped away
        ctx.drawImage(img, disp.x, disp.y, disp.w, disp.h);
        ctx.restore();
      }
      ctx.textBaseline = 'top';
      mouse.presence += ((mouse.x > -100 ? 1 : 0) - mouse.presence) * 0.06;
      for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].t > 1.6) ripples.splice(i, 1);
      for (const k of cells) {
        const reveal = reduceMotion ? 1 : clamp((t - k.delay) / 0.7, 0, 1);
        if (reveal <= 0) continue;
        const breathe = reduceMotion ? 0 : Math.sin(t * 1.1 + k.body * 2) * cellW * 0.12 * k.body;
        const sway = reduceMotion ? 0 : Math.sin(t * 0.7 + k.seed * 6.28) * cellW * 0.06;
        const x = offsetX + k.c * cellW + breathe + sway;
        const y = offsetY + k.r * cellH;
        let boost = 0;
        if (mouse.presence > 0.02) {
          const d = Math.hypot(x - mouse.x, y - mouse.y);
          boost += mouse.presence * clamp(1 - d / 180, 0, 1) * 0.45;
        }
        for (const rp of ripples) {
          const age = t - rp.t, d = Math.hypot(x - rp.x, y - rp.y);
          boost += clamp(1 - Math.abs(d - age * 260) / 60, 0, 1) * clamp(1 - age / 1.6, 0, 1) * 0.7;
        }
        const shimmer = reduceMotion ? 0 : Math.sin(t * 2 + k.seed * 20) * 0.05;
        const lum = clamp(k.lum + boost + shimmer, 0, 1);
        let ch;
        if (reveal < 1) ch = SCRAMBLE[Math.floor(hash(k.c, k.r, Math.floor(t * 18)) * SCRAMBLE.length)];
        else ch = RAMP[Math.floor(lum * (RAMP.length - 1))];
        if (ch === ' ') continue;
        const a = reveal * (0.6 + lum * 0.4) * (1 - photoAlpha * 0.78);
        // sampled colour, gently warmed toward champagne gold
        const R = Math.round(clamp(k.R * 0.92, 0, 255));
        const G = Math.round(clamp(k.G * 0.88, 0, 255));
        const B = Math.round(clamp(k.B * 0.9, 0, 255));
        ctx.fillStyle = `rgba(${R},${G},${B},${a})`;
        ctx.fillText(ch, x, y);
      }
      raf = requestAnimationFrame(frame);
    }

    const onMove = (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };
    const onClick = (e) => { const r = canvas.getBoundingClientRect(); ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: (performance.now() - start) / 1000 }); };
    const onResize = () => { if (img.complete && img.width) build(); };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);
    return () => {
      disposed = true; cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
    };
  }, [src]);

  if (error) return <img className="ascii-fallback" src={src} alt={alt} />;
  return <canvas ref={canvasRef} className="ascii-canvas" role="img" aria-label={alt} />;
}

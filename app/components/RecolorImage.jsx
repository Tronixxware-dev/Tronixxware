'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

// Product photo that can be re-coloured in the browser to match the colour
// swatch the shopper picks. Works best on clean renders / cut-outs where the
// phone body is the main coloured area. Anything that can't be processed
// (blocked image, no body found) simply shows the normal photo.

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, max ? d / max : 0, max];
}

function hsvToRgb(h, s, v) {
  h = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

// Any CSS colour (hex or name) -> [r, g, b]
let probe;
function cssToRgb(color) {
  if (!probe) {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    probe = c.getContext('2d', { willReadFrequently: true });
  }
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#808080';
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}

// Works out what colour the phone currently is.
function analyse(data, w, h) {
  const corner = (x, y) => {
    const i = (y * w + x) * 4;
    return [data[i], data[i + 1], data[i + 2], data[i + 3]];
  };
  const cs = [corner(2, 2), corner(w - 3, 2), corner(2, h - 3), corner(w - 3, h - 3)];
  let bg = null;
  if (cs.every((c) => c[3] > 240)) {
    const avg = [0, 1, 2].map((k) => cs.reduce((a, c) => a + c[k], 0) / 4);
    if (cs.every((c) => Math.hypot(c[0] - avg[0], c[1] - avg[1], c[2] - avg[2]) < 25)) bg = avg;
  }
  const isBg = (r, g, b) => bg && Math.hypot(r - bg[0], g - bg[1], b - bg[2]) < 30;

  let total = 0, nC = 0, nN = 0;
  let sinH = 0, cosH = 0, sumS = 0, sumV = 0, nV = 0;
  const rgbC = [0, 0, 0], rgbN = [0, 0, 0];
  for (let i = 0; i < data.length; i += 8) {
    if (data[i + 3] < 200) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (isBg(r, g, b)) continue;
    total++;
    const [hh, s, v] = rgbToHsv(r, g, b);
    if (s > 0.25 && v > 0.2) {
      const wgt = s * v;
      sinH += Math.sin((hh * Math.PI) / 180) * wgt;
      cosH += Math.cos((hh * Math.PI) / 180) * wgt;
      sumS += s; sumV += v; nC++;
      rgbC[0] += r; rgbC[1] += g; rgbC[2] += b;
    } else if (s < 0.25 && v > 0.08 && v < 0.97) {
      nV += v; nN++;
      rgbN[0] += r; rgbN[1] += g; rgbN[2] += b;
    }
  }
  if (total < 200) return null;
  if (nC / total > 0.08) {
    let h0 = (Math.atan2(sinH, cosH) * 180) / Math.PI;
    if (h0 < 0) h0 += 360;
    return { mode: 'colored', bg, h: h0, s: sumS / nC, v: sumV / nC, rgb: rgbC.map((x) => x / nC) };
  }
  if (nN < 100) return null;
  return { mode: 'neutral', bg, v: nV / nN, rgb: rgbN.map((x) => x / nN) };
}

function recolor(src, w, h, info, target) {
  const out = new ImageData(new Uint8ClampedArray(src), w, h);
  const d = out.data;
  const [th, ts, tv] = rgbToHsv(...target);
  const tNeutral = ts < 0.14;
  const bg = info.bg;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (bg && Math.hypot(r - bg[0], g - bg[1], b - bg[2]) < 30) continue;
    const [hh, s, v] = rgbToHsv(r, g, b);
    let wgt, nh, ns, nv;
    if (info.mode === 'colored') {
      const dh = wrap(hh - info.h);
      const prox = 1 - smooth(30, 55, Math.abs(dh));
      wgt = prox * smooth(0.08, 0.28, s) * smooth(0.05, 0.14, v);
      if (wgt < 0.01) continue;
      if (tNeutral) {
        nh = hh;
        ns = s * clamp(ts / info.s, 0, 1);
        nv = v * clamp(tv / info.v, 0.15, 1.5);
      } else {
        nh = th + dh * 0.5;
        ns = s * clamp(ts / info.s, 0.15, 1.7);
        nv = v * clamp(tv / info.v, 0.5, 1.4);
      }
    } else {
      wgt = smooth(0.08, 0.22, v) * (1 - smooth(0.93, 0.98, v)) * (s < 0.3 ? 1 : 0.4);
      if (wgt < 0.01) continue;
      if (tNeutral) {
        nh = hh;
        ns = s * 0.3;
        nv = v * clamp(tv / info.v, 0.15, 1.5);
      } else {
        nh = th;
        ns = clamp(ts * 0.9, 0, 1);
        nv = v * clamp(tv / info.v, 0.6, 1.35);
      }
    }
    const [nr, ng, nb] = hsvToRgb(nh, clamp(ns, 0, 1), clamp(nv, 0, 1));
    d[i] = r + (nr - r) * wgt;
    d[i + 1] = g + (ng - g) * wgt;
    d[i + 2] = b + (nb - b) * wgt;
  }
  return out;
}

function loadPixels(src) {
  // Go through the Next.js image optimiser so the pixels come from our own
  // origin (no cross-site restrictions), falling back to the raw URL.
  const urls = [`/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`, src];
  return new Promise((resolve, reject) => {
    const tryAt = (n) => {
      if (n >= urls.length) return reject(new Error('image load failed'));
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const scale = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
          const w = Math.max(1, Math.round(img.naturalWidth * scale));
          const h = Math.max(1, Math.round(img.naturalHeight * scale));
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0, w, h);
          resolve({ data: ctx.getImageData(0, 0, w, h).data, w, h });
        } catch (e) {
          tryAt(n + 1);
        }
      };
      img.onerror = () => tryAt(n + 1);
      img.src = urls[n];
    };
    tryAt(0);
  });
}

export default function RecolorImage({
  src,
  alt,
  className = '',
  colors = [],
  swatchFor,
  color, // colour name the shopper picked, or null to show the original photo
  onDetect, // called with the swatch name closest to the photo's own colour
  detectFor, // only report the detected colour for this src
  enabled = true,
}) {
  const canvasRef = useRef(null);
  const cache = useRef({}); // src -> { px, info }
  const [ready, setReady] = useState(false);
  const detectRef = useRef(onDetect);
  useEffect(() => {
    detectRef.current = onDetect;
  });

  useEffect(() => {
    if (!enabled || !src) return undefined;
    let cancelled = false;
    (async () => {
      try {
        let entry = cache.current[src];
        if (!entry) {
          const px = await loadPixels(src);
          const info = analyse(px.data, px.w, px.h);
          entry = { px, info };
          cache.current[src] = entry;
        }
        if (cancelled || !entry.info) return;

        // Which listed colour is this photo closest to?
        if (src === detectFor && detectRef.current && colors.length) {
          let best = null, bestD = Infinity;
          for (const name of colors) {
            const rgb = cssToRgb(swatchFor(name));
            const dist = Math.hypot(rgb[0] - entry.info.rgb[0], rgb[1] - entry.info.rgb[1], rgb[2] - entry.info.rgb[2]);
            if (dist < bestD) { bestD = dist; best = name; }
          }
          if (best) detectRef.current(best);
        }

        const canvas = canvasRef.current;
        if (!canvas) return;
        if (!color) { setReady(false); return; }
        const { px, info } = entry;
        const out = recolor(px.data, px.w, px.h, info, cssToRgb(swatchFor(color)));
        canvas.width = px.w;
        canvas.height = px.h;
        canvas.getContext('2d').putImageData(out, 0, 0);
        setReady(true);
      } catch (e) {
        setReady(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, color, enabled, colors.join('|')]);

  return (
    <>
      <Image
        src={src}
        alt={alt}
        fill
        className={`${className} ${ready && color ? 'opacity-0' : ''}`}
        sizes="(min-width: 1024px) 50vw, 100vw"
        priority
      />
      {enabled && (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={alt}
          className={`absolute inset-10 h-[calc(100%-5rem)] w-[calc(100%-5rem)] object-contain transition-opacity duration-200 ${
            ready && color ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        />
      )}
    </>
  );
}

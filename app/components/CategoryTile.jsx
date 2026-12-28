'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

// Category card with a 3D tilt that follows the pointer, a moving light
// glare, parallax on the photo, and a staggered flip-in when it scrolls into
// view. Touch screens skip the tilt (no pointer to follow) and get a press
// effect instead; people who prefer reduced motion get a static card.
export default function CategoryTile({ name, desc, href, image, index = 0 }) {
  const wrapRef = useRef(null);
  const cardRef = useRef(null);
  const raf = useRef(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -30px 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  function setVars(vars) {
    const el = cardRef.current;
    if (!el) return;
    Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
  }

  function handleMove(e) {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      setVars({
        '--rx': `${((0.5 - py) * 16).toFixed(2)}deg`,
        '--ry': `${((px - 0.5) * 20).toFixed(2)}deg`,
        '--px': `${((px - 0.5) * -22).toFixed(2)}px`,
        '--py': `${((py - 0.5) * -22).toFixed(2)}px`,
        '--mx': `${(px * 100).toFixed(1)}%`,
        '--my': `${(py * 100).toFixed(1)}%`,
      });
    });
  }

  function handleLeave() {
    cancelAnimationFrame(raf.current);
    setVars({ '--rx': '0deg', '--ry': '0deg', '--px': '0px', '--py': '0px' });
  }

  return (
    <div
      ref={wrapRef}
      className={`transition-all duration-700 ease-out [perspective:1000px] ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
      }`}
      style={{ transitionDelay: visible ? `${index * 90}ms` : '0ms' }}
    >
      <Link
        ref={cardRef}
        href={href}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className="group relative block h-[190px] w-full overflow-hidden rounded-3xl bg-black shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10 transition-[transform,box-shadow] duration-300 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] hover:shadow-[0_28px_60px_-14px_rgba(34,211,238,0.35),0_0_0_1px_rgba(34,211,238,0.55)] active:scale-[0.97] sm:h-[300px] motion-reduce:transform-none"
      >
        {/* photo: bright, slowly drifting, shifts opposite the tilt */}
        <div
          className="absolute -inset-4 transition-transform duration-300 ease-out"
          style={{ transform: 'translate3d(var(--px,0px), var(--py,0px), 0)' }}
        >
          <img
            src={image}
            alt={name}
            className="tile-drift h-full w-full object-cover brightness-[1.12] contrast-[1.05] saturate-[1.2] transition duration-700 ease-out group-hover:brightness-[1.25]"
          />
        </div>

        {/* only a soft fade at the bottom so the text reads; the photo stays bright */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 via-40% to-transparent" />

        {/* light glare that follows the cursor */}
        <div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.22), rgba(34,211,238,0.10) 25%, transparent 55%)',
          }}
        />

        {/* sweeping shine on hover */}
        <div className="tile-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-0 group-hover:opacity-100" />

        {/* corner arrow */}
        <span className="absolute right-3 top-3 flex h-9 w-9 -translate-y-2 translate-x-2 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white opacity-0 backdrop-blur-md transition duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:bg-cyan-400 group-hover:text-black group-hover:opacity-100 sm:right-4 sm:top-4">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </span>

        <div className="relative flex h-full flex-col justify-end gap-1 p-4 sm:p-5">
          <span className="mb-1 h-0.5 w-8 rounded-full bg-cyan-400 transition-all duration-500 group-hover:w-16" />
          <p
            className="text-base font-semibold tracking-tight text-white transition-transform duration-500 group-hover:-translate-y-1 sm:text-xl"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95), 0 1px 14px rgba(0,0,0,0.7)' }}
          >
            {name}
          </p>
          <p
            className="text-xs text-white/85 transition duration-500 group-hover:-translate-y-1 group-hover:text-white sm:text-sm"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95), 0 1px 14px rgba(0,0,0,0.7)' }}
          >
            {desc}
          </p>
        </div>
      </Link>
    </div>
  );
}

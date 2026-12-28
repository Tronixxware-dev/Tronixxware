'use client';

import { Suspense, useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

// App-style navigation feedback: a thin gradient bar races across the top the
// instant a link is tapped and completes when the new page arrives, plus a
// tiny haptic tick on touch devices that support it (Android). It drives the
// bar through the DOM directly so it never re-renders the page.
function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const bar = useRef(null);
  const timers = useRef([]);
  const active = useRef(false);

  function paint(width, opacity, ms) {
    const el = bar.current;
    if (!el) return;
    el.style.transition = `width ${ms}ms ease-out, opacity 220ms ease-out`;
    el.style.width = `${width}%`;
    el.style.opacity = opacity;
  }

  function clearTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  function finish() {
    if (!active.current) return;
    active.current = false;
    clearTimers();
    paint(100, 1, 200);
    timers.current.push(
      setTimeout(() => paint(0, 0, 0), 320),
    );
  }

  // New page arrived (path or query changed) -> complete the bar.
  useEffect(() => {
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  useEffect(() => {
    function start() {
      clearTimers();
      active.current = true;
      paint(0, 1, 0);
      timers.current.push(setTimeout(() => paint(28, 1, 250), 20));
      timers.current.push(setTimeout(() => paint(60, 1, 900), 300));
      timers.current.push(setTimeout(() => paint(82, 1, 4000), 1300));
      // Safety net so the bar can never get stuck.
      timers.current.push(setTimeout(finish, 12000));
    }

    function onPointerDown(e) {
      if (e.pointerType === 'touch' && e.target.closest?.('a, button, [role="button"]')) {
        try {
          navigator.vibrate?.(8);
        } catch {
          // vibration not available — fine
        }
      }
    }

    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      start();
    }

    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('click', onClick, true);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="pointer-events-none fixed left-0 top-0 z-[10000] h-[3px] w-full" aria-hidden="true">
      <div
        ref={bar}
        className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-amber-300 shadow-[0_0_10px_rgba(34,211,238,0.85)]"
        style={{ width: 0, opacity: 0 }}
      />
    </div>
  );
}

export default function NavProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}

'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { whatsappLink } from '../lib/siteConfig';
import Wordmark from './Wordmark';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const STORAGE_KEY = 'tronixxware-spin-result';
const SPIN_MS = 5400;

// Slice colours cycle through the brand palette (text colour chosen for contrast).
const SLICE_COLORS = [
  { fill: '#111827', text: '#ffffff' },
  { fill: '#f4cf5e', text: '#1c1917' },
  { fill: '#22d3ee', text: '#082f49' },
  { fill: '#a78bfa', text: '#1e1b4b' },
];

function polar(r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [r * Math.sin(rad), -r * Math.cos(rad)];
}

// ---- the saved result lives in localStorage, read through a tiny store so
// the floating button can react to it without effects or hydration issues.
function subscribe(cb) {
  window.addEventListener('storage', cb);
  window.addEventListener('tx-spin', cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener('tx-spin', cb);
  };
}
const getSnapshot = () => window.localStorage.getItem(STORAGE_KEY);
const getServerSnapshot = () => null;

function saveResult(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event('tx-spin'));
  } catch {
    // storage blocked — result is still shown this session
  }
}

function Wheel({ slices, rotation, spinning, onEnd }) {
  const step = 360 / slices.length;
  return (
    <div className="relative mx-auto aspect-square w-[min(78vw,330px)]">
      {/* pointer */}
      <div className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)]">
        <svg width="34" height="40" viewBox="0 0 34 40" aria-hidden="true">
          <path d="M17 38 2 8a16 16 0 0 1 30 0z" fill="#f4cf5e" stroke="#7a5a00" strokeWidth="2" />
          <circle cx="17" cy="12" r="4" fill="#fff7d6" />
        </svg>
      </div>

      <div
        onTransitionEnd={onEnd}
        className="h-full w-full rounded-full shadow-[0_0_40px_rgba(244,207,94,0.35)]"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.62, 0.08, 1)` : 'none',
        }}
      >
        <svg viewBox="-104 -104 208 208" className="h-full w-full">
          <circle r="103" fill="#0b0d12" />
          <circle r="100" fill="none" stroke="#f4cf5e" strokeWidth="3" />
          {slices.map((s, i) => {
            const a1 = i * step - step / 2;
            const a2 = i * step + step / 2;
            const [x1, y1] = polar(94, a1);
            const [x2, y2] = polar(94, a2);
            const style = SLICE_COLORS[i % SLICE_COLORS.length];
            const words = s.label.split(' ');
            const lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : [s.label];
            return (
              <g key={s.id}>
                <path
                  d={`M0 0 L${x1} ${y1} A94 94 0 0 1 ${x2} ${y2} Z`}
                  fill={style.fill}
                  stroke="#0b0d12"
                  strokeWidth="1.5"
                />
                <g transform={`rotate(${i * step - 90})`}>
                  {lines.map((line, li) => (
                    <text
                      key={li}
                      x="62"
                      y={lines.length === 1 ? 0 : li === 0 ? -4.5 : 5.5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={style.text}
                      fontSize={lines.length === 1 ? 11 : 9.5}
                      fontWeight="800"
                      letterSpacing="0.3"
                      fontFamily="system-ui, sans-serif"
                    >
                      {line}
                    </text>
                  ))}
                </g>
              </g>
            );
          })}
          {/* rim lights */}
          {Array.from({ length: 16 }).map((_, i) => {
            const [cx, cy] = polar(97.5, i * (360 / 16));
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="1.9"
                fill="#fff7d6"
                className="spin-light"
                style={{ animationDelay: `${(i % 2) * 0.45}s` }}
              />
            );
          })}
        </svg>
      </div>

      {/* hub */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-[#f4cf5e] bg-black shadow-[0_0_14px_rgba(244,207,94,0.6)]">
        <span className="font-eurostile text-[10px] font-bold text-[#f4cf5e] sm:text-xs">TX</span>
      </div>
    </div>
  );
}

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }).map((_, i) => ({
        left: `${(i * 97) % 100}%`,
        delay: `${((i * 53) % 100) / 100}s`,
        dur: `${1.8 + ((i * 31) % 15) / 10}s`,
        color: ['#f4cf5e', '#22d3ee', '#ffffff', '#a78bfa', '#fb7185'][i % 5],
        rot: (i * 47) % 360,
      })),
    [],
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{ left: p.left, animationDelay: p.delay, animationDuration: p.dur, background: p.color, rotate: `${p.rot}deg` }}
        />
      ))}
    </div>
  );
}

export default function SpinWin() {
  const pathname = usePathname();
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const saved = useMemo(() => {
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [raw]);

  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState(null);
  const [cfgError, setCfgError] = useState(false);
  const [step, setStep] = useState('form'); // form | wheel | spinning | result
  const [form, setForm] = useState({ code: '', name: '', phone: '' });
  const [checking, setChecking] = useState(false);
  const [fresh, setFresh] = useState(false); // true once they choose to use a new code
  const [error, setError] = useState('');
  const [alreadySpun, setAlreadySpun] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const pendingResult = useRef(null);

  // Load the wheel layout (prizes) from the server when the window opens.
  useEffect(() => {
    if (!open || config) return undefined;
    let cancelled = false;
    fetch(`${API_URL}/api/spin/config`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('bad response'))))
      .then((data) => !cancelled && setConfig(data))
      .catch(() => !cancelled && setCfgError(true));
    return () => {
      cancelled = true;
    };
  }, [open, config]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (pathname?.startsWith('/admin') || pathname?.startsWith('/checkout')) return null;

  // Which screen to show: a previously saved result wins until a fresh spin starts.
  const shown = result || saved;
  const view = step === 'form' && saved && !fresh ? 'result' : step;
  const hasPrize = shown && shown.prize && shown.prize.type !== 'none';

  async function handleContinue(e) {
    e.preventDefault();
    if (form.code.replace(/[^a-z0-9]/gi, '').length < 8) return setError('Please enter your spin code (like SP-AB12CD).');
    if (form.name.trim().length < 2) return setError('Please enter your name.');
    if (form.phone.replace(/\D/g, '').length < 10) return setError('Please enter a valid phone number.');
    setError('');
    setAlreadySpun(false);
    setChecking(true);
    try {
      // Make sure the code works BEFORE showing the wheel (this doesn't use it up).
      const res = await fetch(`${API_URL}/api/spin/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: form.code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAlreadySpun(Boolean(data.alreadySpun));
        setError(data.error || 'That code could not be used.');
      } else {
        setStep('wheel');
      }
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setChecking(false);
    }
  }

  function useAnotherCode() {
    setFresh(true);
    setResult(null);
    setForm({ code: '', name: shown?.name || '', phone: shown?.phone || '' });
    setError('');
    setAlreadySpun(false);
    setRotation(0);
    pendingResult.current = null;
    setStep('form');
  }

  async function handleSpin() {
    if (step !== 'wheel' || !config) return;
    setError('');
    setStep('spinning');
    let data;
    try {
      const res = await fetch(`${API_URL}/api/spin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: form.code, name: form.name, phone: form.phone }),
      });
      data = await res.json();
      if (!res.ok) {
        setAlreadySpun(Boolean(data.alreadySpun));
        setError(data.error || 'Something went wrong. Please try again.');
        setStep('form');
        return;
      }
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
      setStep('wheel');
      return;
    }

    const slices = config.slices.length;
    const step360 = 360 / slices;
    const jitter = (Math.random() - 0.5) * step360 * 0.6; // land anywhere inside the slice, not dead centre
    setRotation(360 * 6 - (data.sliceIndex * step360 + jitter));

    const full = { ...data, name: form.name.trim(), phone: form.phone.trim() };
    pendingResult.current = full;
    saveResult(full); // saved immediately so closing the window can't be used to re-roll
  }

  function handleWheelEnd() {
    if (step !== 'spinning' || !pendingResult.current) return;
    setResult(pendingResult.current);
    setStep('result');
    try {
      navigator.vibrate?.(pendingResult.current.prize.type === 'none' ? [30] : [40, 60, 40, 60, 120]);
    } catch {
      // no vibration support
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(shown.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  }

  const expires = shown?.expiresAt
    ? new Date(shown.expiresAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  const claimLink = shown
    ? whatsappLink(
        [
          'Hello Tronixxware, I won a prize on Spin & Win!',
          '',
          `Prize: ${shown.prize?.label}`,
          `Code: ${shown.code}`,
          `Name: ${shown.name}`,
          `Phone: ${shown.phone}`,
        ].join('\n'),
      )
    : '#';

    return (
    <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="spin-fab fixed bottom-5 right-4 z-40 flex items-center gap-2 rounded-full border border-amber-700/40 py-2.5 pl-3 pr-4 text-xs font-bold text-stone-900 shadow-[0_6px_20px_rgba(212,160,23,0.55),inset_0_1px_0_rgba(255,255,255,0.8)] sm:bottom-6 sm:right-6 sm:text-sm"
          style={{ background: 'linear-gradient(180deg, #fff1b8 0%, #f4cf5e 40%, #d4a017 100%)' }}
          aria-label={saved ? 'See my prize' : 'Spin and win'}
        >
          {/* Christmas: Santa hat on top of the button (remove this svg after the holidays) */}
          <svg
            viewBox="0 0 52 44"
            className="pointer-events-none absolute -left-3 -top-6 w-11 -rotate-[14deg] drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]"
            aria-hidden="true"
          >
            <path d="M6 36 C6 20 14 8 30 6 C36 5 40 9 41 15 C42 22 45 30 46 36 Z" fill="#dc2626" />
            <path d="M6 36 C6 28 8 22 11 17 C11 26 20 31 46 36 Z" fill="#b91c1c" opacity="0.55" />
            <rect x="2" y="32" width="48" height="10" rx="5" fill="#ffffff" />
            <rect x="2" y="32" width="48" height="4" rx="2" fill="#e5e7eb" opacity="0.7" />
            <circle cx="41" cy="9" r="6.5" fill="#ffffff" />
            <circle cx="39" cy="7" r="2.2" fill="#f3f4f6" />
          </svg>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            <rect x="3" y="8" width="18" height="4" rx="1" />
            <path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
          </svg>
          {saved ? 'My prize' : 'Spin & Win'}
        </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:items-center"
            onClick={() => step !== 'spinning' && setOpen(false)}
            role="presentation"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Spin and win"
              className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/10 p-5 text-white shadow-2xl sm:p-7"
              style={{ background: 'radial-gradient(ellipse at 50% 0%, #272014 0%, #0d0f14 55%, #05060a 100%)' }}
            >
              {view === 'result' && hasPrize && <Confetti />}

              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={step === 'spinning'}
                aria-label="Close"
                className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full text-2xl text-white/70 hover:bg-white/10 disabled:opacity-30"
              >
                ×
              </button>

              <p className="text-center text-base text-white">
                <Wordmark />
              </p>
              <h2 className="mt-1 text-center font-eurostile text-2xl font-bold sm:text-3xl">Spin &amp; Win</h2>

              {/* ---- step 1: details ---- */}
              {view === 'form' && (
                <form onSubmit={handleContinue} className="relative z-10 mt-4">
                  <p className="text-center text-sm text-white/70">
                    Bought something from us, in our shop or online? Enter the spin code we gave you and win a free
                    gift. Everyone wins!
                  </p>
                  <label className="mt-5 block text-xs font-medium uppercase tracking-widest text-white/60">
                    Your spin code
                    <input
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      className="mt-1 w-full rounded-lg border border-amber-300/40 bg-white/10 px-3 py-3 font-mono text-base uppercase tracking-[0.2em] text-white outline-none placeholder:text-white/40 placeholder:tracking-normal focus:border-amber-300"
                      placeholder="SP-AB12CD"
                    />
                  </label>
                  <label className="mt-3 block text-xs font-medium uppercase tracking-widest text-white/60">
                    Your name
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      autoComplete="name"
                      className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-3 text-base normal-case tracking-normal text-white outline-none placeholder:text-white/40 focus:border-amber-300"
                      placeholder="e.g. John"
                    />
                  </label>
                  <label className="mt-3 block text-xs font-medium uppercase tracking-widest text-white/60">
                    WhatsApp / phone number
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      autoComplete="tel"
                      inputMode="tel"
                      className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-3 text-base normal-case tracking-normal text-white outline-none placeholder:text-white/40 focus:border-amber-300"
                      placeholder="0803 000 0000"
                    />
                  </label>
                  {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
                  {alreadySpun && (
                    <a
                      href={whatsappLink('Hello Tronixxware, I need help with my spin code.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-sm text-amber-300 underline"
                    >
                      Message us on WhatsApp
                    </a>
                  )}
                  <button
                    type="submit"
                    disabled={checking}
                    className="mt-5 w-full rounded-xl py-3 text-sm font-bold text-stone-900 disabled:opacity-60"
                    style={{ background: 'linear-gradient(180deg, #fff1b8 0%, #f4cf5e 40%, #d4a017 100%)' }}
                  >
                    {checking ? 'Checking your code…' : 'Continue to the wheel'}
                  </button>
                  <p className="mt-3 text-center text-xs text-white/50">
                    No code yet? You get one when you buy from our shop or online store.{' '}
                    <a
                      href={whatsappLink('Hello Tronixxware, I bought something and would like my spin code.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-300 underline"
                    >
                      Ask us on WhatsApp
                    </a>
                  </p>
                </form>
              )}

              {/* ---- step 2/3: wheel ---- */}
              {(view === 'wheel' || view === 'spinning') && (
                <div className="relative z-10 mt-6">
                  {cfgError || !config ? (
                    <p className="py-16 text-center text-sm text-white/60">
                      {cfgError ? 'Could not load the wheel. Please close and try again.' : 'Loading the wheel…'}
                    </p>
                  ) : (
                    <>
                      <Wheel slices={config.slices} rotation={rotation} spinning={view === 'spinning'} onEnd={handleWheelEnd} />
                      {error && <p className="mt-4 text-center text-sm text-red-300">{error}</p>}
                      <button
                        type="button"
                        onClick={handleSpin}
                        disabled={view === 'spinning'}
                        className="mt-6 w-full rounded-xl py-3.5 text-base font-extrabold tracking-wide text-stone-900 disabled:opacity-60"
                        style={{ background: 'linear-gradient(180deg, #fff1b8 0%, #f4cf5e 40%, #d4a017 100%)' }}
                      >
                        {view === 'spinning' ? 'Good luck…' : 'SPIN NOW'}
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* ---- result ---- */}
              {view === 'result' && shown && (
                <div className="relative z-10 mt-5 text-center">
                  {hasPrize ? (
                    <>
                      <p className="text-sm text-white/70">Congratulations{shown.name ? `, ${shown.name.split(' ')[0]}` : ''}! You won</p>
                      <p className="mt-2 font-eurostile text-3xl font-bold text-amber-300">{shown.prize.label}</p>
                      <p className="mt-1 text-sm text-white/70">{shown.prize.detail}</p>

                      <div className="mx-auto mt-5 flex max-w-xs items-center justify-between rounded-xl border border-dashed border-amber-300/60 bg-white/5 px-4 py-3">
                        <span className="font-mono text-xl font-semibold tracking-widest">{shown.code}</span>
                        <button type="button" onClick={copyCode} className="rounded-md bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20">
                          {copied ? 'Copied ✓' : 'Copy'}
                        </button>
                      </div>
                      {expires && <p className="mt-2 text-xs text-white/50">Valid until {expires}</p>}

                      <a
                        href={claimLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-900/40 py-3.5 text-sm font-bold text-white shadow-[0_6px_18px_rgba(22,163,74,0.5),inset_0_1px_0_rgba(255,255,255,0.55),inset_0_-3px_6px_rgba(0,70,30,0.35)] transition hover:brightness-110"
                        style={{ background: 'linear-gradient(180deg, #86efac 0%, #22c55e 38%, #15a34a 62%, #4ade80 100%)', textShadow: '0 1px 2px rgba(0,60,25,0.55)' }}
                      >
                        Claim on WhatsApp
                      </a>
                      <p className="mt-3 text-xs text-white/50">
                        Show this screen in our shop, or send us your code on WhatsApp, to collect your prize.
                      </p>
                      <button
                        type="button"
                        onClick={useAnotherCode}
                        className="mt-4 text-sm text-amber-300 underline"
                      >
                        Got another spin code? Use it here
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="mt-3 text-4xl" aria-hidden="true">😅</p>
                      <p className="mt-2 font-eurostile text-2xl font-bold">So close!</p>
                      <p className="mt-2 text-sm text-white/70">No prize this time. Thanks for playing, and check back for our next promo.</p>
                      <Link
                        href="/products"
                        onClick={() => setOpen(false)}
                        className="mt-5 inline-block rounded-xl bg-white px-6 py-3 text-sm font-bold text-black"
                      >
                        Shop now
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatNaira } from '../lib/useExchangeRate';
import { whatsappLink } from '../lib/siteConfig';

// "Negotiate" button: the shopper types the price they want to pay and is
// sent straight to Tronixxware's WhatsApp with the offer pre-written.
export default function NegotiateButton({ product, color, quantity = 1, className = '', size = 'md' }) {
  const [open, setOpen] = useState(false);
  const [offer, setOffer] = useState('');
  const [error, setError] = useState('');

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

  function close() {
    setOpen(false);
    setError('');
  }

  function handleChange(e) {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 12);
    setOffer(digits ? Number(digits).toLocaleString('en-NG') : '');
    setError('');
  }

  function handleSend(e) {
    e.preventDefault();
    const amount = Number(offer.replace(/\D/g, ''));
    if (!amount) {
      setError('Enter the price you want to pay.');
      return;
    }
    const qty = Math.max(1, quantity);
    const lines = [
      "Hello Tronixxware, I'd like to negotiate the price of this item.",
      '',
      `Product: ${product.name}`,
      color ? `Color: ${color}` : null,
      qty > 1 ? `Quantity: ${qty}` : null,
      `Listed price: ${formatNaira(product.price)}${qty > 1 ? ' each' : ''}`,
      `My offer: ${formatNaira(amount)}${qty > 1 ? ' each' : ''}`,
      `Link: ${window.location.origin}/products/${product.id}`,
    ].filter((l) => l !== null);
    window.open(whatsappLink(lines.join('\n')), '_blank', 'noopener,noreferrer');
    close();
    setOffer('');
  }

  const sizing = size === 'lg' ? 'px-5 py-3 text-sm' : 'px-3 py-2.5 text-xs sm:px-4 sm:text-sm';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`shrink-0 rounded-md border border-stone-900 bg-white font-medium text-stone-900 transition-colors hover:bg-stone-100 ${sizing} ${className}`}
      >
        Negotiate
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-4 sm:items-center"
            onClick={close}
            role="presentation"
          >
            <form
              onSubmit={handleSend}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Negotiate price"
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-stone-900">Negotiate price</h2>
                  <p className="mt-1 text-sm text-stone-500">{product.name}</p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="-mr-2 -mt-2 flex h-9 w-9 items-center justify-center rounded-full text-xl text-stone-500 hover:bg-stone-100"
                >
                  ×
                </button>
              </div>

              <p className="mt-4 text-sm text-stone-600">
                Listed price:{' '}
                <span className="font-mono font-semibold text-stone-900">{formatNaira(product.price)}</span>
              </p>

              <label htmlFor={`offer-${product.id}`} className="mt-4 block text-sm font-medium text-stone-900">
                Your price (₦)
              </label>
              <div className="mt-1.5 flex items-center rounded-lg border border-stone-300 focus-within:border-stone-900 focus-within:ring-1 focus-within:ring-stone-900">
                <span className="pl-3 font-mono text-stone-500">₦</span>
                <input
                  id={`offer-${product.id}`}
                  autoFocus
                  inputMode="numeric"
                  autoComplete="off"
                  value={offer}
                  onChange={handleChange}
                  placeholder="e.g. 850,000"
                  className="w-full rounded-lg bg-transparent px-2 py-3 font-mono text-base text-stone-900 outline-none placeholder:text-stone-400"
                />
              </div>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

              <button
                type="submit"
                className="mt-5 w-full rounded-lg bg-[#25D366] py-3 text-sm font-semibold text-black transition hover:brightness-95"
              >
                Send offer on WhatsApp
              </button>
              <p className="mt-3 text-center text-xs text-stone-400">
                This opens WhatsApp with your offer ready to send to Tronixxware.
              </p>
            </form>
          </div>,
          document.body,
        )}
    </>
  );
}

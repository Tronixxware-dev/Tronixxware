import Link from 'next/link';
import Wordmark from './Wordmark';
import { categories } from '../lib/products';
import ScrollReveal from './ScrollReveal';
import { SocialIcon } from './SocialIcon';
import { PHONE_DISPLAY, EMAIL, SOCIALS, whatsappLink } from '../lib/siteConfig';

const SHOP_LINKS = categories.filter((c) => c.id !== 'all');

const ACCOUNT_LINKS = [
  { label: 'Log in', href: '/account/login' },
  { label: 'Create account', href: '/account/register' },
  { label: 'My orders', href: '/account/orders' },
  { label: 'Cart', href: '/cart' },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const socials = SOCIALS.filter((s) => s.url);

  return (
    <ScrollReveal as="footer" className="border-t border-stone-800 bg-black">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 flex items-center sm:col-span-1">
            <span className="font-eurostile text-lg font-black tracking-tight text-white">
              TRONIXXWARE
            </span>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-stone-300">Shop</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/products" className="text-sm text-stone-400 transition hover:text-white">
                  All products
                </Link>
              </li>
              {SHOP_LINKS.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/products?category=${c.id}`}
                    className="text-sm text-stone-400 transition hover:text-white"
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-stone-300">Account</p>
            <ul className="mt-3 space-y-2">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-stone-400 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-stone-300"><Wordmark /></p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/" className="text-sm text-stone-400 transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-sm text-stone-400 transition hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-stone-400 transition hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-sm text-stone-400 transition hover:text-white">
                  Admin
                </Link>
              </li>
              <li>
                <a
                  href={whatsappLink('Hello Tronixxware')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-stone-400 transition hover:text-white"
                >
                  WhatsApp: {PHONE_DISPLAY}
                </a>
              </li>
              {EMAIL && (
                <li>
                  <a href={`mailto:${EMAIL}`} className="text-sm text-stone-400 transition hover:text-white">
                    {EMAIL}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 border-t border-stone-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-stone-500">
            © {year} Tronixxware. All rights reserved.
          </p>
          {socials.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {socials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-700 text-stone-300 transition hover:-translate-y-0.5 hover:border-stone-300"
                >
                  <SocialIcon id={s.id} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </ScrollReveal>
  );
}

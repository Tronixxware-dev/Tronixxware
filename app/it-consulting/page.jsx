import ScrollReveal from '../components/ScrollReveal';
import Wordmark from '../components/Wordmark';
import ContactCards from '../components/ContactCards';
import { whatsappLink } from '../lib/siteConfig';

export const metadata = {
  title: 'IT Consulting — Tronixxware',
  description:
    'IT consulting, web and app development, cybersecurity and embedded systems from Tronixxware. Talk to us on WhatsApp.',
};

const SERVICES = [
  {
    title: 'IT consulting',
    desc: 'Honest advice on the right tools, systems and setup for your business, from a quick question to a full plan.',
    path: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />,
  },
  {
    title: 'Web & app development',
    desc: 'Websites, online stores and mobile apps, built end to end and ready to run your business.',
    path: (
      <>
        <path d="m9 8-4 4 4 4" />
        <path d="m15 8 4 4-4 4" />
      </>
    ),
  },
  {
    title: 'Cybersecurity',
    desc: 'Security checks and hardening so your systems, data and customers stay protected.',
    path: <path d="M12 3 5 6v5c0 4.5 2.9 8.3 7 10 4.1-1.7 7-5.5 7-10V6l-7-3z" />,
  },
  {
    title: 'Embedded systems & IoT',
    desc: 'Custom electronics and firmware, from sensors and controllers to connected devices and automation.',
    path: (
      <>
        <rect x="7" y="7" width="10" height="10" rx="1.5" />
        <path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />
      </>
    ),
  },
];

export default function ItConsultingPage() {
  return (
    <main className="bg-white">
      <section className="relative overflow-hidden bg-black">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-amber-300"><Wordmark /></p>
          <h1 className="mt-3 font-eurostile text-3xl font-bold leading-tight text-white sm:text-5xl">
            IT consulting
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-white/70 sm:text-base">
            Need technology advice, a website, an app or a security check? Tell us what you need and we will
            help you get it done.
          </p>
          <a
            href={whatsappLink('Hi Tronixxware, I need IT consulting.')}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-block rounded-full border border-amber-700/40 px-7 py-3 text-sm font-semibold text-stone-900 shadow-[0_2px_10px_rgba(180,130,20,0.35),inset_0_1px_0_rgba(255,255,255,0.75),inset_0_-2px_4px_rgba(120,80,0,0.25)] transition hover:brightness-110"
            style={{ background: 'linear-gradient(180deg, #fff1b8 0%, #f4cf5e 38%, #d4a017 62%, #f0c64a 100%)' }}
          >
            Chat on WhatsApp
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h2 className="text-center text-2xl font-semibold text-stone-900 sm:text-3xl">What we can help with</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {SERVICES.map((s) => (
              <div key={s.title} className="rounded-3xl border border-stone-200 bg-stone-50 p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-stone-900 text-white">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    {s.path}
                  </svg>
                </span>
                <p className="mt-4 text-base font-semibold text-stone-900">{s.title}</p>
                <p className="mt-1 text-sm text-stone-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>

      <section id="contact" className="border-t border-stone-200 bg-stone-50">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="text-center text-2xl font-semibold text-stone-900 sm:text-3xl">Get in touch</h2>
            <p className="mx-auto mb-8 mt-2 max-w-md text-center text-sm text-stone-500">
              Pick whichever is easiest for you. WhatsApp is the fastest way to reach us.
            </p>
            <ContactCards message="Hi Tronixxware, I need IT consulting." />
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}

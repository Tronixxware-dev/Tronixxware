import { SocialIcon } from './SocialIcon';
import { PHONE_DISPLAY, EMAIL, SOCIALS, WHATSAPP_NUMBER, whatsappLink } from '../lib/siteConfig';

const ADDRESS = 'No. 20 Olowu Street, Ikeja, Lagos';
const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;

const iconCls = 'h-5 w-5';
const stroke = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: iconCls,
  'aria-hidden': true,
};

function Card({ href, external, icon, title, text, cta }) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group flex flex-col gap-3 rounded-3xl border border-stone-200 bg-stone-50 p-6 transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-stone-900 text-white">{icon}</span>
      <div>
        <p className="text-base font-semibold text-stone-900">{title}</p>
        <p className="mt-1 break-words text-sm text-stone-500">{text}</p>
      </div>
      <span className="mt-auto text-sm font-semibold text-stone-900 group-hover:underline">{cta} →</span>
    </a>
  );
}

// WhatsApp / call / email / visit cards plus social icons. `message` is the
// text pre-typed into the WhatsApp chat.
export default function ContactCards({ message = 'Hello Tronixxware' }) {
  const socials = SOCIALS.filter((s) => s.url);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card
          href={whatsappLink(message)}
          external
          title="WhatsApp"
          text={PHONE_DISPLAY}
          cta="Chat with us"
          icon={
            <svg {...stroke}>
              <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.3A8 8 0 1 1 21 12z" />
            </svg>
          }
        />
        <Card
          href={`tel:+${WHATSAPP_NUMBER}`}
          title="Call us"
          text={PHONE_DISPLAY}
          cta="Call now"
          icon={
            <svg {...stroke}>
              <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
            </svg>
          }
        />
        {EMAIL && (
          <Card
            href={`mailto:${EMAIL}`}
            title="Email"
            text={EMAIL}
            cta="Send an email"
            icon={
              <svg {...stroke}>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
            }
          />
        )}
        <Card
          href={MAPS_LINK}
          external
          title="Visit the shop"
          text={ADDRESS}
          cta="Get directions"
          icon={
            <svg {...stroke}>
              <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
          }
        />
      </div>

      {socials.length > 0 && (
        <div className="mt-10 text-center">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Follow us</h3>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-black transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <SocialIcon id={s.id} />
              </a>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

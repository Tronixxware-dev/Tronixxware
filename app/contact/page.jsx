import ScrollReveal from '../components/ScrollReveal';
import ContactCards from '../components/ContactCards';

export const metadata = {
  title: 'Contact — Tronixxware',
  description: 'Reach Tronixxware on WhatsApp, phone or email, or visit the shop in Ikeja, Lagos.',
};

export default function ContactPage() {
  return (
    <main className="bg-white">
      <section className="border-b border-stone-200 bg-stone-50">
        <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500">Contact</p>
          <h1 className="mt-3 font-eurostile text-3xl font-bold leading-tight text-stone-900 sm:text-4xl">
            Let&apos;s talk
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-stone-600 sm:text-base">
            Questions about a phone or laptop, a website or app, cybersecurity or IT consulting? Message us and we
            will reply as soon as we can.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <ScrollReveal>
          <ContactCards />
        </ScrollReveal>
      </section>
    </main>
  );
}

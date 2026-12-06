import { Calendar, Check, Link2, PencilLine, QrCode, Share2 } from 'lucide-react';
import { CtaBanner, FeatureGrid, PageHero, SiteLayout } from '@/core/ui/SiteLayout';

const steps = [
  { icon: <PencilLine size={20} />, title: 'Build your profile', copy: 'Add your photo, name, headline, contact details, education and work experience. Everything saves as you go, section by section.' },
  { icon: <Link2 size={20} />, title: 'Connect your links', copy: 'Add Instagram, LinkedIn, GitHub, WhatsApp and more. We turn a simple handle into a working profile link.' },
  { icon: <QrCode size={20} />, title: 'Pick a template', copy: 'Choose Classic, Modern or Minimal. Your public page updates instantly — preview it before you share.' },
  { icon: <Share2 size={20} />, title: 'Share it anywhere', copy: 'Send the permanent link, generate a QR code, or create a time-limited link that shows only what you choose.' },
];

const faqs = [
  ['Do people need the app to view my profile?', 'No. Your public link works in any browser. Scanning the QR code opens your biodata instantly — no sign-in, no install.'],
  ['What is a time-limited share?', 'You can create links that stop working automatically: contact-only for up to 30 days, or a short bio / full resume that expires within 24 hours.'],
  ['Can I control what people see?', 'Yes. Every field has a visibility toggle, and share links are level-based: contact only, short bio, or full resume. Hidden fields never leave your account.'],
  ['Can I download my biodata as a PDF?', 'Yes — a compact, text-based PDF under 300 KB with clickable links, ready to attach to a job application or send on WhatsApp.'],
  ['Is my data safe?', 'Your account is protected with a password, your data is scoped to you only, and public pages expose nothing beyond what you explicitly made visible.'],
  ['Can I change my template later?', 'Any time. Switching templates restyles your public page instantly — your data never changes.'],
];

export default function HowToUsePage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="How to use"
        title="From empty profile to shareable biodata in four steps."
        copy="BioQR is built so you can be shareable in minutes. Here is the whole journey, from signing up to handing someone your QR code."
      />

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <article key={step.title} className="relative rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <span className="absolute right-5 top-5 font-display text-3xl font-bold text-black/8">0{index + 1}</span>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300">{step.icon}</div>
              <h3 className="font-display text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/55">{step.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-bq-dark px-5 py-16 text-white sm:px-8" id="share">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-lime-300">Sharing, three ways</p>
          <h2 className="max-w-2xl font-display text-3xl font-bold sm:text-4xl">Pick the right level of detail for every moment.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ['Permanent link', 'bioqr.app/p/your-id', 'Your always-on public page: name, photo, headline, phone and social links. Perfect for email signatures and business cards.', <Link2 key="i" size={18} />],
              ['QR code', 'Scan and open', 'Generate a QR for your profile or a time-limited share, download it as PNG, and put it on anything physical.', <QrCode key="i" size={18} />],
              ['Timed share', '15 minutes to 30 days', 'Choose contact only, short bio or full resume. The link dies automatically — ideal for applications and events.', <Calendar key="i" size={18} />],
            ].map(([title, subtitle, copy, icon]) => (
              <div key={title as string} className="rounded-3xl border border-white/15 bg-white/5 p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-lime-300 text-black">{icon as never}</div>
                <h3 className="font-display text-lg font-bold">{title as string}</h3>
                <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-lime-300">{subtitle as string}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/55">{copy as string}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-16">
        <FeatureGrid
          items={[
            ['Dashboard-first', 'Everything lives in one clean workspace with tabs for profile, links, education and experience.'],
            ['Live previews', 'Every template picker shows a real render of your actual data before you commit.'],
            ['Save Contact', 'People you meet can save your details straight to their phone with one tap.'],
            ['Works at 360px', 'Your biodata is designed for the smallest phone first, then scales up beautifully.'],
            ['Owner visibility', 'Toggles for phone, email, address, date of birth, education and experience — enforced on the server.'],
            ['PDF export', 'A real text PDF of your resume with clickable links, not a blurry screenshot.'],
          ].map(([title, copy]) => [<Check key={title} size={18} />, title, copy])}
        />
      </div>

      <section className="mx-auto max-w-4xl px-5 pb-16 sm:px-8">
        <h2 className="mb-8 text-center font-display text-3xl font-bold">Questions people ask</h2>
        <div className="space-y-3">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <summary className="cursor-pointer list-none font-display text-sm font-bold marker:hidden">
                <span className="flex items-center justify-between gap-4">
                  {question}
                  <span className="text-black/30 transition-transform group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-black/55">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBanner
        title="Ready to make your mark?"
        copy="Sign up free, build your biodata today, and share it with the next person who asks."
      />
    </SiteLayout>
  );
}

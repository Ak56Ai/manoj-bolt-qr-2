import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, FileDown, Lock, ScanLine, ShieldCheck } from 'lucide-react';
import { CtaBanner, PageHero, SiteLayout } from '@/core/ui/SiteLayout';

const levels = [
  { name: 'Contact only', best: 'Networking, events, casual intros', durations: '1 day · 7 days · 30 days', shows: 'Name, photo, phone, visible social links' },
  { name: 'Short bio', best: 'Prospects, clients, new collaborators', durations: '15 min · 1 hour · 24 hours', shows: 'Contact + headline, about, location, links, email' },
  { name: 'Full resume', best: 'Job applications, formal proposals', durations: '15 min · 1 hour · 24 hours', shows: 'Everything above + address, education, experience' },
];

const timeline = [
  ['Step 1', 'Choose the level', 'Three big cards in the dashboard make it obvious what each option shares.'],
  ['Step 2', 'Pick the expiry', 'Contact links can live up to 30 days; bio and resume links top out at 24 hours.'],
  ['Step 3', 'Generate & share', 'A QR code and copyable link appear instantly, with a live countdown to expiry.'],
  ['Step 4', 'Track & revoke', 'See view counts on every active share and pull the plug with one tap.'],
];

export default function ShareQrDocsPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Share QR"
        title="Links that share exactly enough, then disappear."
        copy="The Share QR tab is BioQR's control room for privacy. Pick a level, pick an expiry, and hand out a link that stops working on its own."
      />

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 lg:grid-cols-3">
          {levels.map((level) => (
            <article key={level.name} className="flex flex-col rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <h3 className="font-display text-lg font-bold">{level.name}</h3>
              <p className="mt-1 inline-flex w-fit rounded-full bg-bq-bg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-black/55">
                {level.durations}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-black/55">{level.shows}</p>
              <p className="mt-4 border-t border-black/5 pt-3 text-xs text-black/45">
                Best for: {level.best}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-bq-dark px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-lime-300">How it works</p>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Four taps from private to shared.</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {timeline.map(([step, title, copy]) => (
              <div key={step} className="border-t border-white/20 pt-4">
                <p className="text-xs font-bold uppercase tracking-widest text-lime-300">{step}</p>
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [<Lock key="i" size={18} />, 'Rate limited', 'At most 30 share links per hour per account — no spam, no abuse.'],
            [<Clock key="i" size={18} />, 'Server-side expiry', 'The countdown is enforced by the database, not the viewer\'s browser.'],
            [<ShieldCheck key="i" size={18} />, 'Visibility always wins', 'A field you hid never appears, even in a full-resume share.'],
            [<ScanLine key="i" size={18} />, 'QR ready', 'Every generated link comes with a downloadable PNG QR code.'],
          ].map(([icon, title, copy]) => (
            <article key={title as string} className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300">{icon as never}</div>
              <h3 className="font-display text-base font-bold">{title as string}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/55">{copy as string}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 pb-16 sm:px-8">
        <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-2xl font-bold">And the permanent link?</h2>
          <p className="mt-3 text-sm leading-relaxed text-black/55">
            Your <strong>/p/your-id</strong> page is the casual-sharing companion: it always exists but only ever
            shows contact-level data — name, photo, headline, phone and visible social links. When someone
            needs the full story, generate a level-based share instead.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-black/55">
            {['No user ids exposed', 'No internal ids', 'View counts for you', 'Revoke anytime'].map((item) => (
              <span key={item} className="flex items-center gap-1 rounded-full bg-bq-bg px-3 py-1.5">
                <Check size={12} /> {item}
              </span>
            ))}
          </div>
          <Link to="/signup" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-black underline decoration-lime-400 decoration-2 underline-offset-4">
            Try it in your dashboard <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="rounded-3xl border border-black/10 bg-white p-6 text-center shadow-sm">
          <FileDown size={22} className="mx-auto text-lime-600" />
          <h2 className="mt-3 font-display text-2xl font-bold">Need a file instead of a link?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-black/55">
            Every shared page also has a "Download PDF" button that produces a compact resume file with clickable links.
          </p>
        </div>
      </section>

      <CtaBanner
        title="Share with confidence."
        copy="Pick the level, set the clock, and hand your details to exactly the right people."
      />
    </SiteLayout>
  );
}

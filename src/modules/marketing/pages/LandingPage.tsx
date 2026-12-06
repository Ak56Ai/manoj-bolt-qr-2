import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Briefcase, Check, Link2, QrCode, ScanLine, Share2, ShieldCheck, Sparkles, Timer, Zap } from 'lucide-react';
import { SiteLayout } from '@/core/ui/SiteLayout';

const capabilities = [
  ['Modular biodata', 'Photo, contact details, education and experience — each with its own visibility toggle enforced on the server.'],
  ['Three free templates', 'Classic, Modern and Minimal styles, previewed live with your own data before you commit.'],
  ['QR & vCard built in', 'Download a PNG QR for any link, and let visitors save your details with one tap.'],
  ['Resume PDF export', 'A real text PDF under 300 KB with clickable links — ready for upload forms and WhatsApp.'],
  ['Expiring share links', 'Contact-only up to 30 days; short bio or full resume up to 24 hours. Revoke with one tap.'],
  ['Private by design', 'Hidden fields never leave the database, whatever the share level or template.'],
];

const audiences = [
  ['Job seekers', 'Expiring resume links and a pocket PDF for every application.', '/jobs'],
  ['Freelancers', 'One link that carries portfolio, socials and payment-ready contact details.', '/connect'],
  ['Students', 'A first professional identity that grows with every semester.', '/how-to-use'],
];

export default function LandingPage() {
  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-5 pb-20 pt-12 sm:px-8 sm:pt-20 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pt-24">
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold shadow-sm">
            <span className="h-2 w-2 rounded-full bg-lime-500" /> Your identity, simplified
          </div>
          <h1 className="max-w-3xl font-display text-5xl font-extrabold leading-[0.98] tracking-[-0.055em] sm:text-7xl">
            Make your<br />
            <span className="relative inline-block text-lime-600">first impression</span><br />
            unforgettable.
          </h1>
          <p className="mt-7 max-w-lg text-base leading-relaxed text-black/55 sm:text-lg">
            BioQR turns your biodata, resume and contact details into one beautiful profile you can share anywhere — with links that expire when you say so.
          </p>
          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Link to="/signup"><span className="inline-flex items-center gap-2 rounded-full bg-bq-dark px-7 py-3.5 text-sm font-bold text-white shadow-[4px_4px_0_0_#c9f03d] transition-transform hover:-translate-y-0.5">Create your profile <ArrowUpRight size={18} /></span></Link>
            <Link to="/how-to-use" className="text-sm font-semibold text-black/55 underline decoration-black/20 underline-offset-4 hover:text-black">See how it works</Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-5 gap-y-3">
            {['One clean link for your whole story', 'Private by default', 'Built for phones first'].map((benefit) => (
              <div key={benefit} className="flex items-center gap-2 text-xs font-medium text-black/50">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-lime-300 text-black"><Check size={10} strokeWidth={3} /></span>
                {benefit}
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-16 lg:mt-0">
          <div className="absolute -right-3 -top-8 hidden rotate-6 rounded-2xl border border-black/10 bg-white px-3 py-2 text-xs font-semibold shadow-lg sm:flex sm:items-center sm:gap-2"><Sparkles size={13} className="text-lime-600" /> Looks like you.</div>
          <div className="relative mx-auto max-w-md rotate-2 rounded-[2rem] bg-bq-dark p-3 shadow-[14px_16px_0_0_#c9f03d] transition-transform duration-500 hover:rotate-0">
            <div className="overflow-hidden rounded-[1.5rem] bg-white">
              <div className="relative h-32 bg-lime-300 p-5">
                <div className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl bg-black text-lime-300"><QrCode size={23} /></div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/50">BIO / 001</p>
                <div className="absolute -bottom-9 left-5 flex h-18 w-18 items-center justify-center rounded-2xl border-4 border-white bg-bq-dark font-display text-3xl font-bold text-lime-300">A</div>
              </div>
              <div className="p-5 pt-14">
                <p className="font-display text-2xl font-bold">Alex Morgan</p>
                <p className="mt-1 text-sm text-black/50">Product designer · New York</p>
                <p className="mt-5 text-sm leading-relaxed text-black/65">I make useful things feel simple. Currently shaping digital products at the intersection of people and technology.</p>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-bq-bg p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-black/35">Experience</p><p className="mt-1 text-sm font-semibold">7+ years</p></div>
                  <div className="rounded-xl bg-bq-bg p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-black/35">Available</p><p className="mt-1 text-sm font-semibold text-lime-600">For work</p></div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-black/8 pt-4">
                  <div className="flex gap-1.5"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white"><Share2 size={12} /></span><span className="flex h-7 w-7 items-center justify-center rounded-full bg-lime-200 text-black"><ScanLine size={12} /></span></div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-black/35">Scan to connect</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capability grid */}
      <section className="border-t border-black/8 bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-black/35">One profile, every surface</p>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">Built once. Shared everywhere.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map(([title, copy]) => (
              <article key={title} className="rounded-3xl border border-black/10 bg-bq-bg p-6 transition-transform duration-200 hover:-translate-y-1">
                <h3 className="font-display text-base font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/55">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Share levels */}
      <section className="bg-bq-dark px-5 py-16 text-white sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-lime-300">Less clutter. More you.</p>
            <h2 className="max-w-lg font-display text-4xl font-bold leading-tight sm:text-5xl">Share exactly enough.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              [<Link2 key="i" size={16} />, 'Contact only', 'Name, photo, phone and socials — for a friendly intro.'],
              [<Timer key="i" size={16} />, 'Short bio', 'Adds headline, about and links. Dies within 24 hours.'],
              [<Briefcase key="i" size={16} />, 'Full resume', 'Everything, including education and experience. Also expires.'],
            ].map(([icon, title, copy]) => (
              <div key={title as string} className="border-t border-white/20 pt-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-300 text-black">{icon as never}</span>
                <h3 className="mt-4 text-base font-semibold">{title as string}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/50">{copy as string}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Audiences */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {audiences.map(([title, copy, to]) => (
            <Link key={title} to={to} className="group rounded-3xl border border-black/10 bg-white p-6 shadow-sm transition-transform hover:-translate-y-1">
              <h3 className="font-display text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/55">{copy}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-black">
                Learn more <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust strip */}
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 rounded-[2rem] border border-black/10 bg-white p-8 shadow-sm sm:grid-cols-3">
          {[
            [<ShieldCheck key="i" size={18} />, 'Server-enforced privacy', 'Visibility rules are checked by the database, not just the interface.'],
            [<Zap key="i" size={18} />, 'Under 300 KB PDFs', 'Real text, one compressed photo, clickable links. WhatsApp-ready.'],
            [<QrCode key="i" size={18} />, 'QR for everything', 'Permanent profiles and timed shares both print beautifully.'],
          ].map(([icon, title, copy]) => (
            <div key={title as string} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lime-300">{icon as never}</span>
              <div>
                <h3 className="text-sm font-bold">{title as string}</h3>
                <p className="mt-1 text-xs leading-relaxed text-black/50">{copy as string}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="rounded-[2rem] bg-bq-dark px-6 py-12 text-center text-white sm:px-12">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold leading-tight sm:text-4xl">Your story deserves a better link.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
            Sign up free and have a shareable biodata before your coffee cools.
          </p>
          <Link to="/signup" className="mt-7 inline-flex items-center gap-2 rounded-full bg-lime-300 px-7 py-3.5 text-sm font-bold text-black shadow-[4px_4px_0_0_rgba(255,255,255,0.25)] transition-transform hover:-translate-y-0.5">
            Create your biodata <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}

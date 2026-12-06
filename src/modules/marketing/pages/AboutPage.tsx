import { Link } from 'react-router-dom';
import { ArrowRight, Globe, Heart, Lock, Quote, ShieldCheck, Target, Users, Zap } from 'lucide-react';
import { CtaBanner, FeatureGrid, PageHero, SiteLayout } from '@/core/ui/SiteLayout';

const values = [
  { icon: <ShieldCheck size={20} />, title: 'Privacy is the product', copy: 'Expiring links, visibility toggles and level-based sharing are not settings buried in a menu — they are the reason BioQR exists.' },
  { icon: <Zap size={20} />, title: 'Fast beats flashy', copy: 'A biodata that loads instantly on a 360px phone beats a heavy page nobody waits for. Small files, real text, no bloat.' },
  { icon: <Users size={20} />, title: 'Own your identity', copy: 'Your data is yours. Export a PDF, save a vCard, keep your QR — nothing we generate is locked to our platform.' },
  { icon: <Heart size={20} />, title: 'Free where it counts', copy: 'The tools people need to get hired and stay connected stay free. Premium is for delight, not for dignity.' },
];

const principles = [
  ['Server-enforced privacy', 'Every visibility rule is checked in the database before data leaves, not just hidden in the interface.'],
  ['Standards over silos', 'vCard, QR, PDF and plain URLs — formats that outlive any single app.'],
  ['Modular by design', 'Each feature lives in its own module so we can improve one part without breaking the rest.'],
  ['Mobile first, always', 'Every screen is designed at 360px first, because that is where real life happens.'],
];

export default function AboutPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="About us"
        title="We believe everyone deserves a beautiful first impression."
        copy="BioQR started with a simple frustration: sharing who you are meant typing the same details into a dozen apps. We build the one link that does it all — and forgets itself when you want it to."
      />

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            [<Target key="i" size={20} />, 'Our mission', 'Make sharing your identity as easy as showing a QR code — private by default, generous by choice.'],
            [<Globe key="i" size={20} />, 'Our bet', 'A single permanent link plus expiring share links covers 95% of how people exchange details today.'],
            [<Lock key="i" size={20} />, 'Our promise', 'Your hidden fields never leave the database. Not in links, not in PDFs, not "anonymised" anywhere.'],
          ].map(([icon, title, copy]) => (
            <article key={title as string} className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300">{icon as never}</div>
              <h3 className="font-display text-lg font-bold">{title as string}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/55">{copy as string}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-bq-dark px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <Quote size={28} className="mx-auto text-lime-300" />
          <p className="mt-6 font-display text-2xl font-bold leading-snug sm:text-3xl">
            "A business card you can update forever, a resume that expires when you say so, and a QR code for everything in between."
          </p>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-lime-300">The BioQR team</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          {values.map((value) => (
            <article key={value.title} className="flex gap-5 rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-lime-300">{value.icon}</div>
              <div>
                <h3 className="font-display text-lg font-bold">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/55">{value.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="pt-0">
        <FeatureGrid
          items={principles.map(([title, copy]) => [<Zap key={title} size={18} />, title, copy])}
        />
      </div>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ['How it works', 'A four-step tour of building and sharing your biodata.', '/how-to-use'],
            ['Where it plugs in', 'QR codes, vCards, link-in-bio and the PDF export.', '/integrations'],
            ['For job seekers', 'Expiring resume links and pocket-sized PDFs.', '/jobs'],
          ].map(([title, copy, to]) => (
            <Link key={title} to={to} className="group rounded-3xl border border-black/10 bg-white p-6 shadow-sm transition-transform hover:-translate-y-1">
              <h3 className="font-display text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/55">{copy}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-black">
                Explore <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <CtaBanner
        title="Come build your biodata with us."
        copy="Free forever for the essentials. Ready in minutes, yours for good."
      />
    </SiteLayout>
  );
}

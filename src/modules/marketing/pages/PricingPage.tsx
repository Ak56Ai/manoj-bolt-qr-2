import { Link } from 'react-router-dom';
import { ArrowRight, Check, Minus, Sparkles, Zap } from 'lucide-react';
import { CtaBanner, FeatureGrid, PageHero, SiteLayout } from '@/core/ui/SiteLayout';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    copy: 'Everything you need to build a biodata and start sharing.',
    features: ['Full profile with photo and visibility toggles', '11 social platforms with reordering', 'Classic, Modern & Minimal templates', 'Permanent /p/ link + QR code', 'Time-limited shares (contact / bio / resume)', 'Resume PDF export', 'vCard Save Contact'],
    cta: 'Start free',
    highlight: false,
  },
  {
    name: 'Premium',
    price: '$4.99',
    period: 'one-time, coming soon',
    copy: 'Distinctive templates for when first impressions matter most.',
    features: ['Everything in Free', 'Executive & Creative templates', 'Priority access to new layouts', 'Supports BioQR\'s future'],
    cta: 'Join waitlist',
    highlight: true,
  },
];

const comparison: [string, boolean, boolean][] = [
  ['Unlimited edits, forever', true, true],
  ['Permanent public link', true, true],
  ['QR code downloads', true, true],
  ['Time-limited share links', true, true],
  ['Resume PDF export', true, true],
  ['Free templates (3)', true, true],
  ['Premium templates (2)', false, true],
  ['Early access to new layouts', false, true],
];

export default function PricingPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Pricing"
        title="Free to build. Priceless to share."
        copy="BioQR's core promise — a beautiful biodata, QR codes, expiring share links and a resume PDF — costs nothing. Premium unlocks standout templates when they launch."
      />

      <section className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex flex-col rounded-3xl border-2 p-7 shadow-sm ${
                plan.highlight ? 'border-black bg-white shadow-[6px_6px_0_0_#c9f03d]' : 'border-black/10 bg-white'
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-6 flex items-center gap-1 rounded-full bg-black px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-lime-300">
                  <Sparkles size={10} /> Coming soon
                </span>
              )}
              <h2 className="font-display text-xl font-bold">{plan.name}</h2>
              <p className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-5xl font-extrabold tracking-tight">{plan.price}</span>
                <span className="text-xs font-semibold uppercase tracking-wide text-black/40">{plan.period}</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-black/55">{plan.copy}</p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-black/65">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-lime-300">
                      <Check size={10} strokeWidth={3} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                to={plan.highlight ? '/signup' : '/signup'}
                className={`mt-7 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-transform hover:-translate-y-0.5 ${
                  plan.highlight ? 'bg-bq-dark text-lime-300 shadow-[4px_4px_0_0_#c9f03d]' : 'bg-lime-300 text-black shadow-[4px_4px_0_0_rgba(0,0,0,0.85)]'
                }`}
              >
                {plan.cta} <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-center font-display text-3xl font-bold">Compare in one glance</h2>
          <div className="overflow-hidden rounded-3xl border border-black/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bq-bg text-left">
                  <th className="px-5 py-3 font-semibold text-black/60">Feature</th>
                  <th className="px-5 py-3 text-center font-semibold text-black/60">Free</th>
                  <th className="px-5 py-3 text-center font-semibold text-black/60">Premium</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map(([feature, free, premium]) => (
                  <tr key={feature} className="border-t border-black/5">
                    <td className="px-5 py-3 text-black/70">{feature}</td>
                    <td className="px-5 py-3 text-center">{free ? <Check size={15} className="mx-auto text-lime-600" /> : <Minus size={15} className="mx-auto text-black/20" />}</td>
                    <td className="px-5 py-3 text-center">{premium ? <Check size={15} className="mx-auto text-lime-600" /> : <Minus size={15} className="mx-auto text-black/20" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-center text-xs text-black/40">
            Premium templates are not purchasable yet — the free plan is generous on purpose.
          </p>
        </div>
      </section>

      <div className="pt-16">
        <FeatureGrid
          items={[
            ['No hidden limits', 'Unlimited edits, shares and PDF exports on the free plan — not a trial.'],
            ['Privacy included', 'Visibility toggles and expiring links are core features, not paywalls.'],
            ['Fair premium', 'When paid templates launch, they are one-time purchases, not subscriptions.'],
            ['Students welcome', 'Everything a first job search needs is free, forever.'],
            ['Own your data', 'Export your resume PDF and contacts anytime — leaving is easy, staying is easier.'],
            ['Built to last', 'Your permanent link outlives every platform redesign we ship.'],
          ].map(([title, copy]) => [<Zap key={title} size={18} />, title, copy])}
        />
      </div>

      <CtaBanner
        title="Start free. Stay free if you love it."
        copy="Sign up in under a minute and have a shareable biodata before your coffee cools."
      />
    </SiteLayout>
  );
}

import { Code2, Globe, Link2, Mail, QrCode, Smartphone, Sparkles, Zap } from 'lucide-react';
import { CtaBanner, FeatureGrid, PageHero, SiteLayout } from '@/core/ui/SiteLayout';

const integrations = [
  { icon: <QrCode size={20} />, name: 'QR codes', tag: 'Built in', copy: 'Every profile and every share link can be exported as a high-contrast PNG QR code that scans from a business card or a projector.' },
  { icon: <Smartphone size={20} />, name: 'Phone contacts (vCard)', tag: 'Built in', copy: 'The Save Contact button produces a standards-compliant vCard 3.0 file that opens directly in iOS and Android contacts.' },
  { icon: <Share2Icon size={20} />, name: 'Native share sheets', tag: 'Built in', copy: 'On mobile browsers, the Share button hands your profile — or the generated PDF — to the operating system\'s share sheet, WhatsApp included.' },
  { icon: <Globe size={20} />, name: 'Link in bio', tag: 'Anywhere', copy: 'Paste your BioQR link into Instagram, X, TikTok or LinkedIn bios. One URL carries your whole story and never goes stale.' },
  { icon: <Mail size={20} />, name: 'Email signatures', tag: 'Anywhere', copy: 'Add your permanent /p/ link to your signature. Recipients always see your current details, not a snapshot from last year.' },
  { icon: <Code2 size={20} />, name: 'Embeds & APIs', tag: 'Coming soon', copy: 'Programmatic share-link creation and embeddable profile cards for teams that want BioQR inside their own tools.' },
];

function Share2Icon(props: { size?: number }) {
  return <Sparkles {...props} />;
}

export default function IntegrationsPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Integrations"
        title="BioQR fits into the way you already share."
        copy="From QR codes on paper to link-in-bio slots and phone contacts, everything BioQR produces is a standard that other tools understand."
      />

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {integrations.map((integration) => (
            <article key={integration.name} className="flex flex-col rounded-3xl border border-black/10 bg-white p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300">{integration.icon}</div>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${integration.tag === 'Coming soon' ? 'bg-black/5 text-black/45' : 'bg-lime-300 text-black'}`}>
                  {integration.tag}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold">{integration.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-black/55">{integration.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-bq-dark px-5 py-16 text-white sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-lime-300">Under the hood</p>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">Open standards, zero lock-in.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
              Everything BioQR exports is yours to keep: vCard files import anywhere, QR codes are plain PNG,
              links are plain URLs, and the PDF is real text you can search and print.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['vCard 3.0', 'Contact files', <Smartphone key="i" size={16} />],
              ['PNG', 'QR codes', <QrCode key="i" size={16} />],
              ['PDF', 'Resume export', <FileTextMini key="i" size={16} />],
              ['HTTPS', 'Public links', <Link2 key="i" size={16} />],
            ].map(([name, what, icon]) => (
              <div key={name as string} className="rounded-2xl border border-white/15 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-lime-300">{icon as never}</div>
                <p className="mt-2 font-display text-lg font-bold">{name as string}</p>
                <p className="text-xs text-white/50">{what as string}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-16">
        <FeatureGrid
          items={[
            ['No plugins needed', 'Every integration works from the browser — nothing to install for you or the people you share with.'],
            ['Works offline on paper', 'Printed QR codes keep working even when your battery does not.'],
            ['Instant updates', 'Change your biodata once and every integration reflects it on the next view.'],
            ['Privacy-preserving', 'Integrations only ever carry the fields you marked visible.'],
            ['Cross-platform', 'iOS, Android, Windows, Mac — the exports are plain files and links.'],
            ['Future-proof', 'Paid templates and team APIs slot into the same registry as new files arrive.'],
          ].map(([title, copy]) => [<Zap key={title} size={18} />, title, copy])}
        />
      </div>

      <CtaBanner
        title="Put your identity everywhere."
        copy="Generate your QR, save your vCard, and drop your link in every bio you own."
      />
    </SiteLayout>
  );
}

function FileTextMini(props: { size?: number }) {
  return <FileTextIcon {...props} />;
}

function FileTextIcon(props: { size?: number }) {
  return (
    <svg width={props.size ?? 16} height={props.size ?? 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

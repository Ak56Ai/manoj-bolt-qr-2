import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, FileText, Handshake, Link2, MessageCircle, Users } from 'lucide-react';
import { CtaBanner, FeatureGrid, PageHero, SiteLayout } from '@/core/ui/SiteLayout';

const channels = [
  { icon: <MessageCircle size={20} />, title: 'Messaging apps', copy: 'Drop your BioQR link in a chat and the other person gets a clean card with your photo, headline and one-tap Save Contact.' },
  { icon: <Calendar size={20} />, title: 'Events & meetups', copy: 'Print your QR code on a badge or show it on screen. Everyone who scans gets exactly the details you chose to share.' },
  { icon: <Handshake size={20} />, title: 'Meetings & intros', copy: 'Instead of a long email signature, send one link that carries your story, your links and your availability.' },
  { icon: <Users size={20} />, title: 'Communities', copy: 'Use BioQR as your member card for cohorts, groups and associations — one identity that stays current.' },
];

const etiquette = [
  ['Lead with the context', 'Tell people what the link is: "my biodata for tomorrow\'s workshop" gets more taps than a bare URL.'],
  ['Match the level to the moment', 'Contact-only for a friendly intro. Short bio for a prospect. Full resume for a hiring manager.'],
  ['Keep it fresh', 'Your link never changes, so update the data behind it rather than re-sharing a new one.'],
  ['Respect the expiry', 'Time-limited links are polite: when the work window closes, so does access to your data.'],
];

export default function ConnectPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Connect with people"
        title="Share who you are, not just where to find you."
        copy="BioQR makes every introduction smoother. One link carries your identity across chats, events, meetings and communities."
      />

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          {channels.map((channel) => (
            <article key={channel.title} className="flex gap-5 rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-lime-300">{channel.icon}</div>
              <div>
                <h3 className="font-display text-lg font-bold">{channel.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/55">{channel.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-black/35">Good to know</p>
          <h2 className="font-display text-3xl font-bold">Sharing etiquette that works</h2>
          <div className="mt-8 space-y-4">
            {etiquette.map(([title, copy], index) => (
              <div key={title} className="flex gap-4 rounded-2xl border border-black/8 bg-bq-bg p-5">
                <span className="font-display text-2xl font-bold text-lime-600">0{index + 1}</span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-black/55">{copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-16">
        <FeatureGrid
          items={[
            ['Save Contact built in', 'Every shared page has a one-tap .vcf download, so people keep your details, not just a link.'],
            ['Tap to call, email, chat', 'Phone, email and WhatsApp links open the right app instantly on any phone.'],
            ['Social in one row', 'All your profiles — Instagram, LinkedIn, GitHub and more — sit in a tidy icon bar.'],
            ['Share the link itself', 'A native share button uses the phone\'s own share sheet; desktop falls back to copy.'],
            ['Always current', 'Update your biodata once and every shared link reflects it — no re-sending.'],
            ['Free to start', 'Create your biodata and start connecting today, no card required.'],
          ].map(([title, copy]) => [<Link2 key={title} size={18} />, title, copy])}
        />
      </div>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
            <FileText size={20} className="text-lime-600" />
            <h3 className="mt-3 font-display text-lg font-bold">Looking for a job?</h3>
            <p className="mt-2 text-sm leading-relaxed text-black/55">
              Time-limited full-resume links and PDF exports are built for applications.
            </p>
            <Link to="/jobs" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-black underline decoration-lime-400 decoration-2 underline-offset-4">
              See job tools <ArrowRight size={14} />
            </Link>
          </div>
          <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
            <Link2 size={20} className="text-lime-600" />
            <h3 className="mt-3 font-display text-lg font-bold">Tools that plug in</h3>
            <p className="mt-2 text-sm leading-relaxed text-black/55">
              QR codes, vCards and share links play nicely with the apps you already use.
            </p>
            <Link to="/integrations" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-black underline decoration-lime-400 decoration-2 underline-offset-4">
              Browse integrations <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <CtaBanner
        title="Make the next introduction easy."
        copy="Build your biodata once and share it with everyone who matters — starting today."
      />
    </SiteLayout>
  );
}

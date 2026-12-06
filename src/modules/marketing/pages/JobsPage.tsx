import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCheck, FileDown, FileText, Timer, Upload } from 'lucide-react';
import { CtaBanner, FeatureGrid, PageHero, SiteLayout } from '@/core/ui/SiteLayout';

const workflow = [
  { icon: <Upload size={20} />, title: 'Keep one master resume', copy: 'Your BioQR profile is the living copy of your resume. Update a role once and every future application uses the new version.' },
  { icon: <Timer size={20} />, title: 'Generate a resume link', copy: 'For each application, mint a full-resume share that expires within 24 hours — you decide exactly how long the recruiter can read it.' },
  { icon: <FileDown size={20} />, title: 'Attach the PDF', copy: 'Download a compact, text-based PDF (well under 300 KB) with clickable phone, email and portfolio links that sails through upload forms.' },
  { icon: <CheckCheck size={20} />, title: 'Track and move on', copy: 'Watch the view count on each share. When the window closes, access closes with it — no follow-up cleanup needed.' },
];

const levels = [
  ['Full resume link', '24 hours max', 'Education and experience included; hidden fields stay hidden.'],
  ['Short bio link', '24 hours max', 'For recruiter small-talk before the formal application.'],
  ['Resume PDF', 'Yours to keep', 'Attach it, print it, or forward it — the file is yours.'],
];

export default function JobsPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Job applications"
        title="Apply faster. Overshare never."
        copy="BioQR gives job seekers a clean toolkit: one living resume, expiring share links for each application, and a pocket-sized PDF that opens every door."
      />

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {workflow.map((step, index) => (
            <article key={step.title} className="relative rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <span className="absolute right-5 top-5 font-display text-3xl font-bold text-black/8">0{index + 1}</span>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300">{step.icon}</div>
              <h3 className="font-display text-base font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/55">{step.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-bq-dark px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-lime-300">What you hand over</p>
          <h2 className="max-w-2xl font-display text-3xl font-bold sm:text-4xl">Three tools for three stages of the funnel.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {levels.map(([name, limit, copy]) => (
              <div key={name} className="rounded-3xl border border-white/15 bg-white/5 p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">{name}</h3>
                  <span className="rounded-full bg-lime-300 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-black">{limit}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-white/55">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-16">
        <FeatureGrid
          items={[
            ['Under 300 KB, guaranteed', 'The PDF is real text with one compressed photo — small enough for any upload form or WhatsApp message.'],
            ['Clickable everything', 'Phone numbers dial, emails compose, and every social link opens the recruiter\'s browser.'],
            ['Privacy by default', 'Address and date of birth stay hidden unless you explicitly turn them on for full-resume shares.'],
            ['Match your template', 'The PDF mirrors the Classic, Modern or Minimal style you picked for your biodata.'],
            ['No expired-link awkwardness', 'When a search ends, old links are already dead. Nothing to delete, nothing to worry about.'],
            ['One source of truth', 'Your profile, QR, share links and PDF all flow from the same data — update once, apply everywhere.'],
          ].map(([title, copy]) => [<FileText key={title} size={18} />, title, copy])}
        />
      </div>

      <section className="mx-auto max-w-4xl px-5 pb-16 sm:px-8">
        <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
          <Briefcase size={22} className="text-lime-600" />
          <h2 className="mt-3 font-display text-2xl font-bold">A 60-second application checklist</h2>
          <ol className="mt-4 space-y-2 text-sm leading-relaxed text-black/60">
            <li>1. Finish your profile and pick a template.</li>
            <li>2. Open Share QR, choose "Full resume", set 24 hours.</li>
            <li>3. Generate the link, copy it into the application form.</li>
            <li>4. Also download the PDF as a backup attachment.</li>
            <li>5. Watch the view count — then get on with your day.</li>
          </ol>
          <Link to="/signup" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-black underline decoration-lime-400 decoration-2 underline-offset-4">
            Start applying with BioQR <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <CtaBanner
        title="Your next application starts here."
        copy="Build the resume once. Share it as a link or a PDF that respects your privacy."
      />
    </SiteLayout>
  );
}

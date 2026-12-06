import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, Menu, X, Zap } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/core/ui/Button';

const links = [
  { to: '/how-to-use', label: 'How to use' },
  { to: '/share-qr', label: 'Share QR' },
  { to: '/integrations', label: 'Integrations' },
  { to: '/jobs', label: 'Jobs' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
];

function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-black/8 bg-bq-bg/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-bq-dark shadow-[3px_3px_0_0_#c9f03d]">
            <Zap size={17} className="text-lime-300" />
          </span>
          <span className="font-display text-xl font-bold">BioQR</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-black text-lime-300' : 'text-black/55 hover:bg-black/5 hover:text-black'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-black/60 hover:text-black sm:block">
            Log in
          </Link>
          <Link to="/signup" className="hidden sm:block">
            <Button size="sm" variant="dark">Get started <ArrowRight size={14} /></Button>
          </Link>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-white md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-black/8 bg-white px-5 py-4 md:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-bq-bg text-black' : 'text-black/60'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link to="/signup" onClick={() => setOpen(false)} className="mt-2 block rounded-xl bg-bq-dark px-4 py-3 text-center text-sm font-bold text-lime-300">
            Get started
          </Link>
        </nav>
      )}
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-black/8 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-bq-dark">
              <Zap size={14} className="text-lime-300" />
            </span>
            <span className="font-display text-lg font-bold">BioQR</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-black/50">
            One link for your whole story. Build a biodata you're proud of and share it anywhere.
          </p>
        </div>
        {[
          { title: 'Product', items: [['How to use', '/how-to-use'], ['Pricing', '/pricing'], ['Integrations', '/integrations'], ['Share QR', '/how-to-use#share']] },
          { title: 'Use cases', items: [['Connect with people', '/connect'], ['Job applications', '/jobs'], ['Freelancers', '/pricing'], ['Students', '/how-to-use']] },
          { title: 'Company', items: [['About us', '/about'], ['Contact', '/connect'], ['Sign up', '/signup'], ['Log in', '/login']] },
        ].map((column) => (
          <div key={column.title}>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-black/35">{column.title}</p>
            <ul className="space-y-2">
              {column.items.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-black/55 transition-colors hover:text-black">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-black/5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-5 text-xs text-black/35 sm:px-8">
          <span>© {new Date().getFullYear()} BioQR. Make your mark.</span>
          <span>Built for phones. Ready everywhere.</span>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-bq-bg">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageHero({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-8 sm:pt-20">
      <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold shadow-sm">
        <span className="h-2 w-2 rounded-full bg-lime-500" /> {eyebrow}
      </p>
      <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-6xl">{title}</h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-black/55 sm:text-lg">{copy}</p>
    </section>
  );
}

export function FeatureGrid({ items }: { items: [ReactNode, string, string][] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([icon, title, copy]) => (
          <article key={title} className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300">{icon}</div>
            <h3 className="font-display text-lg font-bold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-black/55">{copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CtaBanner({ title, copy }: { title: string; copy: string }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
      <div className="rounded-[2rem] bg-bq-dark px-6 py-12 text-center text-white sm:px-12">
        <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold leading-tight sm:text-4xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">{copy}</p>
        <Link to="/signup" className="mt-7 inline-flex items-center gap-2 rounded-full bg-lime-300 px-7 py-3.5 text-sm font-bold text-black shadow-[4px_4px_0_0_rgba(255,255,255,0.25)] transition-transform hover:-translate-y-0.5">
          Create your biodata <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

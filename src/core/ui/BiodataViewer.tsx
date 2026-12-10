import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Download,
  Mail,
  MessageCircle,
  Phone,
  Share2,
  Zap,
} from 'lucide-react';
import type { TemplateProps } from '@/core/types/template';
import { supabase } from '@/core/supabase/client';
import { resolveTemplate, useTemplateRegistry } from '@/core/utils/templateRegistry';
import { buildUrl, socialIconMap, type SocialPlatform } from '@/core/utils/social';
import { buildVCard } from '@/core/utils/vcard';
import { downloadVCard } from '@/core/utils/vcardDownload';
import { renderDbTheme } from '@/core/utils/dbTheme';
import { Button } from '@/core/ui/Button';
import { AdBanner } from '@/core/ui/AdBanner';

export interface BiodataViewerData extends TemplateProps {
  templateKey?: string | null;
}

export type BiodataBadgeLevel = 'contact' | 'short_bio' | 'full_resume';

const badgeLabels: Record<BiodataBadgeLevel, string> = {
  contact: 'Contact',
  short_bio: 'Short bio',
  full_resume: 'Full resume',
};

function shareProfile(data: BiodataViewerData) {
  const name = data.profile.full_name || 'A BioQR profile';
  return {
    title: `${name} · BioQR`,
    text: data.profile.headline ? `${name} — ${data.profile.headline}` : `View ${name}'s biodata on BioQR.`,
  };
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function BiodataViewer({
  data,
  level,
  shareUrl,
  signupHref = '/signup',
  extraActions,
}: {
  data: BiodataViewerData;
  level: BiodataBadgeLevel;
  shareUrl: string;
  signupHref?: string;
  extraActions?: ReactNode;
}) {
  const registry = useTemplateRegistry();
  const { component: Template, meta } = useMemo(() => resolveTemplate(registry, data.templateKey), [registry, data.templateKey]);
  const [dbThemeHtml, setDbThemeHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const key = data.templateKey;
    if (!key) {
      setDbThemeHtml(null);
      return;
    }
    supabase
      .from('templates')
      .select('theme_html,theme_css')
      .eq('key', key)
      .maybeSingle()
      .then(({ data: row }) => {
        if (cancelled) return;
        if (row?.theme_html) {
          setDbThemeHtml(renderDbTheme(row, {
            profile: data.profile,
            socialLinks: data.socialLinks,
            education: data.education,
            experience: data.experience,
          }));
        } else {
          setDbThemeHtml(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [data.templateKey, data.profile, data.socialLinks, data.education, data.experience]);

  useEffect(() => {
    const name = data.profile.full_name || 'BioQR profile';
    document.title = data.profile.headline ? `${name} · ${data.profile.headline}` : `${name} · BioQR`;
    setMetaTag('og:title', `${name} · BioQR`);
    setMetaTag('og:description', data.profile.headline ?? 'Shared biodata built with BioQR.');
    setMetaTag('og:type', 'profile');
    if (data.profile.photo_url) setMetaTag('og:image', data.profile.photo_url);
  }, [data.profile.full_name, data.profile.headline, data.profile.photo_url]);

  async function handleSaveContact() {
    const ok = downloadVCard(buildVCard(data.profile), data.profile.full_name || 'bioqr-contact');
    setSaved(ok);
    window.setTimeout(() => setSaved(false), 2200);
  }

  async function handleShare() {
    const payload = { ...shareProfile(data), url: shareUrl };
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(payload);
        return;
      } catch {
        /* user dismissed the sheet — fall through to copy */
      }
    }
    if (await copyText(shareUrl)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  }

  const canEmail = Boolean(data.profile.email);
  const canWhatsApp = Boolean(data.profile.phone);

  return (
    <div className="flex min-h-screen flex-col bg-bq-bg">
      <div className="sticky top-0 z-20 border-b border-black/5 bg-white/85 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-[800px] items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-bq-dark">
              <Zap size={14} className="text-lime-300" />
            </span>
            <span className="font-display text-base font-bold">BioQR</span>
          </Link>
          <span className="rounded-full border border-black/10 bg-bq-bg px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-black/55">
            Shared: {badgeLabels[level]}
          </span>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[800px] flex-1 px-2 pb-40 pt-4 sm:px-4 sm:pt-8">
        <div className="overflow-hidden rounded-3xl bg-white shadow-[6px_6px_0_0_rgba(0,0,0,0.12)]">
          {dbThemeHtml ? (
            <iframe
              title="BioQR biodata"
              srcDoc={`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${dbThemeHtml}</body></html>`}
              sandbox=""
              className="h-[560px] w-full border-0"
            />
          ) : (
            <Template
              profile={data.profile}
              socialLinks={data.socialLinks}
              education={data.education}
              experience={data.experience}
              level="full"
            />
          )}
        </div>
        <div className="mt-6 flex justify-center">
          <AdBanner />
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm">
        <div className="mx-auto w-full max-w-[800px] px-3 py-2.5">
          <div className="flex items-center gap-2 overflow-x-auto">
            <Button type="button" variant="dark" size="sm" className="shrink-0 gap-1.5" onClick={handleSaveContact}>
              {saved ? <Check size={14} /> : <Download size={14} />} {saved ? 'Saved' : 'Save Contact'}
            </Button>
            {canWhatsApp && (
              <a
                href={`https://wa.me/${(data.profile.phone ?? '').replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-black/10 px-3 text-xs font-semibold text-black/70 transition hover:border-black hover:text-black"
              >
                <MessageCircle size={14} /> WhatsApp
              </a>
            )}
            {canEmail && (
              <a
                href={`mailto:${data.profile.email}`}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-black/10 px-3 text-xs font-semibold text-black/70 transition hover:border-black hover:text-black"
              >
                <Mail size={14} /> Email
              </a>
            )}
            {canWhatsApp && (
              <a
                href={`tel:${data.profile.phone}`}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-black/10 px-3 text-xs font-semibold text-black/70 transition hover:border-black hover:text-black"
              >
                <Phone size={14} /> Call
              </a>
            )}
            {data.socialLinks.map((link) => {
              const href = buildUrl(link.platform as SocialPlatform, link.handle);
              const Icon = socialIconMap[link.platform as SocialPlatform] ?? socialIconMap.Other;
              if (!href) return null;
              return (
                <a
                  key={`${link.platform}-${link.handle}`}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.platform}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/10 text-black/70 transition hover:border-black hover:text-black"
                >
                  <Icon size={15} />
                </a>
              );
            })}
            {extraActions}
            <Button type="button" variant="secondary" size="sm" className="ml-auto shrink-0 gap-1.5" onClick={handleShare}>
              {copied ? <Check size={14} /> : <Share2 size={14} />} {copied ? 'Copied' : 'Share'}
            </Button>
          </div>
          <Link
            to={signupHref}
            className="mt-2 block rounded-full bg-lime-300 py-2 text-center text-xs font-bold text-black transition hover:bg-lime-400"
          >
            Create your own biodata
          </Link>
        </div>
      </div>
    </div>
  );
}

function setMetaTag(property: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('property', property);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

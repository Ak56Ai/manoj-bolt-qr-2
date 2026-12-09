import { useEffect, useMemo, useState } from 'react';
import { Eye, FileText, Loader2 } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { useAuth } from '@/core/auth/useAuth';
import { Button } from '@/core/ui/Button';
import { Modal } from '@/core/ui/Modal';
import { Toast } from '@/core/ui/Toast';
import { resolveTemplate, useTemplateRegistry } from '@/core/utils/templateRegistry';
import { generateResumePdf } from './generate';
import { savePdf } from './savePdf';

type PreviewMode = 'full_resume' | 'short_bio' | 'contact';

interface DashboardProfile {
  full_name: string | null;
  father_name: string | null;
  headline: string | null;
  about: string | null;
  business_name: string | null;
  website: string | null;
  city: string | null;
  country: string | null;
  address: string | null;
  pin_code: string | null;
  phone: string | null;
  email: string | null;
  date_of_birth: string | null;
  photo_url: string | null;
  visibility: Record<string, boolean> | null;
  template_id: string | null;
}

interface DashboardSocial {
  platform: string;
  handle: string;
}

interface DashboardEducation {
  level: string;
  institution: string;
  board_or_university: string | null;
  field_of_study: string | null;
  year_of_passing: number | null;
  grade_or_percentage: string | null;
}

interface DashboardExperience {
  company: string;
  role: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  highlights: string[] | null;
}

const PREVIEW_LABELS: Record<PreviewMode, string> = {
  full_resume: 'Full resume',
  short_bio: 'Short bio',
  contact: 'Contact card',
};

export default function ResumePdfTab() {
  const { user } = useAuth();
  const registry = useTemplateRegistry();
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<PreviewMode | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [profile, setProfile] = useState<DashboardProfile | null>(null);
  const [socialLinks, setSocialLinks] = useState<DashboardSocial[]>([]);
  const [education, setEducation] = useState<DashboardEducation[]>([]);
  const [experience, setExperience] = useState<DashboardExperience[]>([]);
  const [templateKey, setTemplateKey] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase
        .from('profiles')
        .select('full_name,father_name,headline,about,business_name,website,city,country,address,pin_code,phone,email,date_of_birth,photo_url,visibility,template_id')
        .eq('user_id', user.id)
        .maybeSingle(),
      supabase.from('social_links').select('platform,handle').eq('user_id', user.id).eq('visible', true).order('sort_order'),
      supabase.from('education').select('level,institution,board_or_university,field_of_study,year_of_passing,grade_or_percentage').eq('user_id', user.id).order('sort_order'),
      supabase.from('work_experience').select('company,role,location,start_date,end_date,is_current,description,highlights').eq('user_id', user.id).order('sort_order'),
    ]).then(async ([profileRes, socialRes, educationRes, experienceRes]) => {
      if (profileRes.error || !profileRes.data) {
        setError('Could not load your profile. Please refresh and try again.');
        setLoading(false);
        return;
      }
      const row = profileRes.data as DashboardProfile;
      setProfile(row);
      setSocialLinks((socialRes.data ?? []) as DashboardSocial[]);
      setEducation((educationRes.data ?? []) as DashboardEducation[]);
      setExperience(((experienceRes.data ?? []) as DashboardExperience[]).map((item) => ({
        ...item,
        highlights: Array.isArray(item.highlights) ? item.highlights : [],
      })));

      if (row.template_id) {
        const { data: templateRow } = await supabase.from('templates').select('key').eq('id', row.template_id).maybeSingle();
        setTemplateKey((templateRow as { key: string } | null)?.key ?? null);
      }
      setLoading(false);
    });
  }, [user]);

  const { component: Template } = useMemo(() => resolveTemplate(registry, templateKey), [registry, templateKey]);

  function clampToLevel(mode: PreviewMode) {
    if (!profile) return null;
    const visibility = profile.visibility ?? {};
    const base = {
      full_name: profile.full_name,
      father_name: profile.father_name,
      photo_url: profile.photo_url,
      phone: visibility.phone !== false ? profile.phone : null,
    };
    if (mode === 'contact') {
      return { profile: base, socialLinks, education: [], experience: [] };
    }
    const mid = {
      ...base,
      headline: profile.headline,
      about: profile.about,
      business_name: profile.business_name,
      website: profile.website,
      city: profile.city,
      country: profile.country,
      email: visibility.email !== false ? profile.email : null,
    };
    if (mode === 'short_bio') {
      return { profile: mid, socialLinks, education: [], experience: [] };
    }
    return {
      profile: {
        ...mid,
        address: visibility.address ? profile.address : null,
        pin_code: visibility.address ? profile.pin_code : null,
        date_of_birth: visibility.date_of_birth ? profile.date_of_birth : null,
      },
      socialLinks,
      education: visibility.education !== false ? education : [],
      experience: visibility.experience !== false ? experience : [],
    };
  }

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(''), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  async function generate() {
    if (!user || !profile || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await generateResumePdf({
        layoutKey: templateKey,
        profile,
        socialLinks,
        education,
        experience,
      });
      const saved = await savePdf(result.blob, result.fileName);
      setToast(`PDF ready: ${saved.fileName} · ${result.sizeKb} KB`);
    } catch {
      setError('Could not build your PDF. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const previewData = preview ? clampToLevel(preview) : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      {toast && <div className="mb-5"><Toast tone="success">{toast}</Toast></div>}
      {error && <div className="mb-5"><Toast tone="error">{error}</Toast></div>}

      <div className="mb-6">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-black/35">Take it anywhere</p>
        <h2 className="font-display text-2xl font-bold">My Resume PDF</h2>
        <p className="mt-1 text-sm text-black/50">
          A compact, text-based PDF of your full biodata — small enough to share on WhatsApp.
          Uses the template you picked and honours your visibility settings.
        </p>
      </div>

      <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-300">
          <FileText size={22} />
        </div>
        <h3 className="font-display text-lg font-bold">Full resume, one file</h3>
        <p className="mt-1 max-w-lg text-sm leading-relaxed text-black/50">
          Includes your contact details, about, work experience and education — only fields you made
          visible. On phones that support sharing, the PDF opens straight in the share sheet so you
          can send it to WhatsApp in one tap.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button type="button" variant="primary" onClick={generate} disabled={busy || loading || !profile}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
            {busy ? 'Building PDF…' : 'Download my resume PDF'}
          </Button>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="font-display text-lg font-bold">Preview before you share</h3>
        <p className="mt-1 text-sm text-black/50">See how each card looks with your saved data — including how many pages your resume runs to.</p>
        {loading ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="h-24 animate-pulse rounded-2xl bg-black/5" />
            <div className="h-24 animate-pulse rounded-2xl bg-black/5" />
            <div className="h-24 animate-pulse rounded-2xl bg-black/5" />
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {(['full_resume', 'short_bio', 'contact'] as PreviewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPreview(mode)}
                className="rounded-2xl border border-black/10 bg-white p-5 text-left transition hover:border-black hover:shadow-[4px_4px_0_0_#c9f03d]"
              >
                <Eye size={16} className="text-black/50" />
                <p className="mt-3 font-display text-base font-bold">Show my {PREVIEW_LABELS[mode].toLowerCase()}</p>
                <p className="mt-1 text-xs text-black/50">
                  {mode === 'full_resume' ? 'Full resume with all sections' : mode === 'short_bio' ? 'Bio plus contact and links' : 'Just the contact card'}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      <Modal open={preview !== null} title={`Preview: ${preview ? PREVIEW_LABELS[preview] : ''}`} onClose={() => setPreview(null)}>
        {previewData ? (
          <div className="max-h-[70vh] overflow-y-auto rounded-2xl bg-white">
            <Template
              profile={previewData.profile}
              socialLinks={previewData.socialLinks}
              education={previewData.education}
              experience={previewData.experience}
              level={preview === 'full_resume' ? 'full' : 'preview'}
            />
          </div>
        ) : (
          <p className="text-sm text-black/50">Nothing to preview yet — fill in your profile first.</p>
        )}
      </Modal>
    </div>
  );
}

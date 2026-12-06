import { useEffect, useState } from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { useAuth } from '@/core/auth/useAuth';
import { Button } from '@/core/ui/Button';
import { Toast } from '@/core/ui/Toast';
import { generateResumePdf } from './generate';
import { savePdf } from './savePdf';

interface DashboardProfile {
  full_name: string | null;
  headline: string | null;
  about: string | null;
  business_name: string | null;
  website: string | null;
  city: string | null;
  country: string | null;
  phone: string | null;
  email: string | null;
  photo_url: string | null;
  template_id: string | null;
}

export default function ResumePdfTab() {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(''), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  async function generate() {
    if (!user || busy) return;
    setBusy(true);
    setError('');
    try {
      const [profileRes, socialRes, educationRes, experienceRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('full_name,headline,about,business_name,website,city,country,phone,email,photo_url,template_id')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase.from('social_links').select('platform,handle').eq('user_id', user.id).eq('visible', true).order('sort_order'),
        supabase.from('education').select('level,institution,board_or_university,field_of_study,year_of_passing,grade_or_percentage').eq('user_id', user.id).order('sort_order'),
        supabase.from('work_experience').select('company,role,location,start_date,end_date,is_current,description').eq('user_id', user.id).order('sort_order'),
      ]);

      if (profileRes.error) throw profileRes.error;
      const profile = profileRes.data as DashboardProfile | null;
      if (!profile) throw new Error('no profile');

      let templateKey: string | null = null;
      if (profile.template_id) {
        const { data: templateRow } = await supabase
          .from('templates')
          .select('key')
          .eq('id', profile.template_id)
          .maybeSingle();
        templateKey = (templateRow as { key: string } | null)?.key ?? null;
      }

      const result = await generateResumePdf({
        layoutKey: templateKey,
        profile,
        socialLinks: (socialRes.data ?? []) as { platform: string; handle: string }[],
        education: (educationRes.data ?? []) as never,
        experience: (experienceRes.data ?? []) as never,
      });
      const saved = await savePdf(result.blob, result.fileName);
      setToast(`PDF ready: ${saved.fileName} · ${result.sizeKb} KB`);
    } catch {
      setError('Could not build your PDF. Please try again.');
    } finally {
      setBusy(false);
    }
  }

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
        <div className="mt-5">
          <Button type="button" variant="primary" onClick={generate} disabled={busy}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
            {busy ? 'Building PDF…' : 'Download my resume PDF'}
          </Button>
        </div>
      </div>
    </div>
  );
}

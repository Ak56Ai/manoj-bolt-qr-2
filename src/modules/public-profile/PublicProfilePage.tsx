import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { BiodataViewer, type BiodataViewerData } from '@/core/ui/BiodataViewer';
import { Skeleton } from '@/core/ui/Skeleton';
import { renderViewerActions } from '@/app/viewerActions';

interface PublicProfileResponse {
  template_id?: string | null;
  template_key?: string | null;
  full_name?: string | null;
  headline?: string | null;
  about?: string | null;
  business_name?: string | null;
  website?: string | null;
  city?: string | null;
  country?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  date_of_birth?: string | null;
  photo_url?: string | null;
  social_links?: { platform: string; handle: string }[];
  education?: BiodataViewerData['education'];
  work_experience?: BiodataViewerData['experience'];
}

export default function PublicProfilePage() {
  const { publicId } = useParams<{ publicId: string }>();
  const [state, setState] = useState<'loading' | 'missing' | 'ready'>('loading');
  const [profile, setProfile] = useState<BiodataViewerData | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!publicId) {
      setState('missing');
      return;
    }
    setState('loading');
    supabase
      .rpc('get_public_profile', { p_public_id: publicId })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          setState('missing');
          setProfile(null);
        } else {
          const payload = data as PublicProfileResponse;
          setProfile({
            profile: payload,
            socialLinks: payload.social_links ?? [],
            education: payload.education ?? [],
            experience: payload.work_experience ?? [],
            level: 'full',
            templateKey: payload.template_key ?? payload.template_id ?? null,
          });
          setState('ready');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [publicId]);

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-bq-bg px-4 py-12">
        <div className="mx-auto max-w-[800px] space-y-5">
          <Skeleton className="mx-auto h-28 w-28 rounded-2xl" />
          <Skeleton className="mx-auto h-8 w-56" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-40 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (state === 'missing' || !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bq-bg px-4 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-bq-dark">
          <Zap size={28} className="text-lime-300" />
        </div>
        <h1 className="mb-2 font-display text-2xl font-bold">Profile not available</h1>
        <p className="mb-6 max-w-xs text-sm text-black/50">
          This link may have been deactivated or never existed.
        </p>
        <Link to="/" className="text-sm font-semibold underline underline-offset-4 hover:text-black/70">
          Go home
        </Link>
      </div>
    );
  }

  return (
    <BiodataViewer
      data={profile}
      level="full_resume"
      shareUrl={`${window.location.origin}/p/${publicId}`}
      extraActions={renderViewerActions(profile, 'full_resume')}
    />
  );
}

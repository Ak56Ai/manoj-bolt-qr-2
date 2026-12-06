import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Link2Off } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { BiodataViewer, type BiodataViewerData, type BiodataBadgeLevel } from '@/core/ui/BiodataViewer';
import { Skeleton } from '@/core/ui/Skeleton';
import { renderViewerActions } from '@/app/viewerActions';

type SharedState = 'loading' | 'expired' | 'ready';

interface SharedProfileResponse {
  level?: string;
  template_key?: string | null;
  full_name?: string | null;
  photo_url?: string | null;
  headline?: string | null;
  about?: string | null;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
  country?: string | null;
  address?: string | null;
  date_of_birth?: string | null;
  business_name?: string | null;
  website?: string | null;
  social_links?: { platform: string; handle: string }[];
  education?: BiodataViewerData['education'];
  work_experience?: BiodataViewerData['experience'];
}

const badgeLevels: BiodataBadgeLevel[] = ['contact', 'short_bio', 'full_resume'];

function normaliseLevel(level: string | undefined): BiodataBadgeLevel {
  return badgeLevels.includes(level as BiodataBadgeLevel) ? (level as BiodataBadgeLevel) : 'contact';
}

export default function SharedProfilePage() {
  const { token } = useParams<{ token: string }>();
  const [state, setState] = useState<SharedState>('loading');
  const [data, setData] = useState<BiodataViewerData | null>(null);
  const [badgeLevel, setBadgeLevel] = useState<BiodataBadgeLevel>('contact');
  const fetchedToken = useRef<string | null>(null);

  useEffect(() => {
    if (!token || fetchedToken.current === token) return;
    fetchedToken.current = token;
    setState('loading');
    supabase
      .rpc('get_shared_profile', { p_token: token })
      .then(({ data: payload, error }) => {
        if (error || !payload) {
          setState('expired');
          setData(null);
        } else {
          const shared = payload as SharedProfileResponse;
          setBadgeLevel(normaliseLevel(shared.level));
          setData({
            profile: shared,
            socialLinks: shared.social_links ?? [],
            education: shared.education ?? [],
            experience: shared.work_experience ?? [],
            level: 'full',
            templateKey: shared.template_key ?? null,
          });
          setState('ready');
        }
      });
  }, [token]);

  const shareUrl = useMemo(() => (token ? `${window.location.origin}/s/${token}` : ''), [token]);

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-bq-bg px-4 py-12">
        <div className="mx-auto max-w-[800px] space-y-5">
          <Skeleton className="mx-auto h-28 w-28 rounded-2xl" />
          <Skeleton className="mx-auto h-8 w-56" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-40 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (state === 'expired' || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bq-bg px-4 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-bq-dark">
          <Link2Off size={28} className="text-lime-300" />
        </div>
        <h1 className="mb-2 font-display text-2xl font-bold">This link has expired or was revoked</h1>
        <p className="mb-6 max-w-xs text-sm text-black/50">
          Shared biodata links are time-limited. Ask the person who sent it for a fresh one.
        </p>
        <Link to="/" className="text-sm font-semibold underline underline-offset-4 hover:text-black/70">
          Learn more about BioQR
        </Link>
      </div>
    );
  }

  return <BiodataViewer data={data} level={badgeLevel} shareUrl={shareUrl} extraActions={renderViewerActions(data, badgeLevel)} />;
}

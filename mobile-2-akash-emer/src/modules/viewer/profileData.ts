import { supabase } from '../../core/supabase';

export type ShareLevel = 'contact' | 'short_bio' | 'full_resume';

export interface SharedSocialLink {
  platform: string;
  handle: string;
}

export interface SharedProfile {
  level: ShareLevel | null;
  template_key?: string | null;
  full_name: string | null;
  photo_url: string | null;
  phone: string | null;
  email: string | null;
  headline: string | null;
  about: string | null;
  city: string | null;
  country: string | null;
  address: string | null;
  business_name: string | null;
  website: string | null;
  date_of_birth: string | null;
  social_links: SharedSocialLink[];
  education: { level: string; institution: string; field_of_study: string | null; year_of_passing: number | null; grade_or_percentage: string | null }[];
  work_experience: { company: string; role: string; location: string | null; start_date: string | null; end_date: string | null; is_current: boolean; description: string | null }[];
  expires_at?: string | null;
}

// The share RPC returns platform + handle only; build the web address here.
export function socialUrl(link: SharedSocialLink): string | null {
  const value = link.handle.trim().replace(/^@/, '');
  if (!value) return null;
  const map: Record<string, string> = {
    Instagram: `https://instagram.com/${value}`,
    Facebook: `https://facebook.com/${value}`,
    'X/Twitter': `https://x.com/${value}`,
    LinkedIn: `https://linkedin.com/in/${value}`,
    YouTube: `https://youtube.com/@${value}`,
    WhatsApp: `https://wa.me/${value.replace(/\D/g, '')}`,
    Telegram: `https://t.me/${value}`,
    GitHub: `https://github.com/${value}`,
    Snapchat: `https://snapchat.com/add/${value}`,
  };
  if (map[link.platform]) return map[link.platform];
  return value.startsWith('http') ? value : `https://${value}`;
}

async function callRpc<T>(name: string, args: Record<string, unknown>): Promise<T | null> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return (Array.isArray(data) ? data[0] : data) as T | null;
}

export async function fetchSharedProfile(token: string): Promise<SharedProfile | null> {
  if (!token) return null;
  const data = await callRpc<SharedProfile>('get_shared_profile', { p_token: token });
  return data ? visibleForLevel(data) : null;
}

export async function fetchPublicProfile(publicId: string): Promise<SharedProfile | null> {
  if (!publicId) return null;
  const data = await callRpc<SharedProfile>('get_public_profile', { p_public_id: publicId });
  return data ? visibleForLevel(data) : null;
}

// Keep only the fields the owner chose to share for this level:
// contact     -> name, photo, phone, social links
// short_bio   -> contact + where they live (city/country) + about
// full_resume -> everything
export function visibleForLevel(profile: SharedProfile): SharedProfile {
  const level = profile.level ?? 'full_resume';
  if (level === 'full_resume') {
    return {
      ...profile,
      social_links: profile.social_links ?? [],
      education: profile.education ?? [],
      work_experience: profile.work_experience ?? [],
    };
  }
  const shortBio = level === 'short_bio';
  return {
    level,
    template_key: profile.template_key,
    full_name: profile.full_name,
    photo_url: profile.photo_url,
    phone: profile.phone,
    social_links: profile.social_links ?? [],
    city: shortBio ? profile.city : null,
    country: shortBio ? profile.country : null,
    about: shortBio ? profile.about : null,
    email: null,
    headline: null,
    address: null,
    business_name: null,
    website: null,
    date_of_birth: null,
    education: [],
    work_experience: [],
    expires_at: profile.expires_at,
  };
}

export function levelLabel(level: string | null): string {
  if (level === 'contact') return 'Contact';
  if (level === 'short_bio') return 'Short bio';
  if (level === 'full_resume') return 'Full resume';
  return 'Profile';
}

// Renders the signed-in user's own profile in their chosen database theme,
// so the Share action can hand over the actual design instead of a URL.
export async function fetchOwnProfileForTheme(userId: string): Promise<{ html: string | null; fullName: string | null }> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, template_id')
    .eq('user_id', userId)
    .maybeSingle();
  if (!profile) return { html: null, fullName: null };

  const [tplRes, linksRes, eduRes, expRes] = await Promise.all([
    supabase.from('templates').select('theme_html,theme_css,key').eq('id', profile.template_id).maybeSingle(),
    supabase.from('social_links').select('platform,handle').eq('user_id', userId).order('sort_order'),
    supabase.from('education').select('level,institution,field_of_study,year_of_passing,grade_or_percentage').eq('user_id', userId),
    supabase.from('work_experience').select('company,role,location,start_date,end_date,is_current,description,highlights').eq('user_id', userId),
  ]);

  const template = tplRes.data as { theme_html: string | null; theme_css: string | null; key: string } | null;
  if (!template?.theme_html) return { html: null, fullName: profile.full_name };

  const { renderDbTheme } = await import('../../core/ui/DbThemeViewer');
  const html = renderDbTheme(template, {
    templateKey: template.key,
    profile: (profile as unknown) as DbThemeProfileish,
    socialLinks: (linksRes.data ?? []) as { platform: string; handle: string }[],
    education: (eduRes.data ?? []) as Record<string, unknown>[],
    experience: (expRes.data ?? []) as Record<string, unknown>[],
  });
  return { html, fullName: profile.full_name };
}

type DbThemeProfileish = Parameters<typeof import('../../core/ui/DbThemeViewer').renderDbTheme>[1]['profile'];

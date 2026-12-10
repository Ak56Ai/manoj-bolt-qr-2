export interface DbThemeTemplate {
  theme_html: string | null;
  theme_css: string | null;
}

export interface DbThemeProfile {
  full_name?: string | null;
  father_name?: string | null;
  headline?: string | null;
  about?: string | null;
  business_name?: string | null;
  website?: string | null;
  city?: string | null;
  country?: string | null;
  address?: string | null;
  pin_code?: string | null;
  phone?: string | null;
  email?: string | null;
  date_of_birth?: string | null;
  photo_url?: string | null;
}

export interface DbThemeLink {
  platform: string;
  handle: string;
}

export interface DbThemeEducation {
  level: string;
  institution: string;
  field_of_study?: string | null;
  year_of_passing?: number | null;
  grade_or_percentage?: string | null;
}

export interface DbThemeExperience {
  company: string;
  role: string;
  location?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_current: boolean;
  description?: string | null;
  highlights?: string[] | null;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function fmtDate(value: string | null | undefined): string {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch {
    return value;
  }
}

export function renderDbTheme(
  template: DbThemeTemplate,
  data: {
    profile: DbThemeProfile;
    socialLinks: DbThemeLink[];
    education: DbThemeEducation[];
    experience: DbThemeExperience[];
  },
): string {
  const p = data.profile;
  const placeholders: Record<string, string> = {
    full_name: escapeHtml(p.full_name ?? ''),
    father_name: escapeHtml(p.father_name ?? ''),
    headline: escapeHtml(p.headline ?? ''),
    about: escapeHtml(p.about ?? ''),
    business_name: escapeHtml(p.business_name ?? ''),
    website: escapeHtml(p.website ?? ''),
    city: escapeHtml(p.city ?? ''),
    country: escapeHtml(p.country ?? ''),
    address: escapeHtml(p.address ?? ''),
    pin_code: escapeHtml(p.pin_code ?? ''),
    phone: escapeHtml(p.phone ?? ''),
    email: escapeHtml(p.email ?? ''),
    date_of_birth: p.date_of_birth ? escapeHtml(p.date_of_birth) : '',
    photo_img: p.photo_url
      ? `<img src="${escapeHtml(p.photo_url)}" alt="" />`
      : `<div style="width:84px;height:84px;border-radius:50%;background:rgba(255,255,255,.18);margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:700;color:inherit">${escapeHtml((p.full_name ?? 'B').charAt(0).toUpperCase())}</div>`,
    social_links_html: data.socialLinks.map((link) => `<a>${escapeHtml(link.platform)}: ${escapeHtml(link.handle)}</a>`).join(''),
    experience_html: data.experience.map((item) => {
      const range = [fmtDate(item.start_date), item.is_current ? 'Present' : fmtDate(item.end_date)].filter(Boolean).join(' – ');
      const highlights = (item.highlights ?? []).map((line) => `<li>${escapeHtml(line)}</li>`).join('');
      return `<p style="font-weight:700;margin:8px 0 0">${escapeHtml(item.role)} · ${escapeHtml(item.company)}</p><p style="margin:2px 0 0;font-size:12px">${escapeHtml(range)}${item.location ? ` · ${escapeHtml(item.location)}` : ''}</p>${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}${highlights ? `<ul>${highlights}</ul>` : ''}`;
    }).join(''),
    education_html: data.education.map((item) => `<p style="font-weight:700;margin:8px 0 0">${escapeHtml(item.level)}${item.field_of_study ? ` · ${escapeHtml(item.field_of_study)}` : ''}</p><p>${escapeHtml(item.institution)}</p>${item.year_of_passing || item.grade_or_percentage ? `<p style="font-size:12px">${[item.year_of_passing, item.grade_or_percentage].filter(Boolean).map((v) => escapeHtml(String(v))).join(' · ')}</p>` : ''}`).join(''),
  };

  const html = (template.theme_html ?? '')
    .replace(/\{\{(\w+)\}\}/g, (match, key: string) => placeholders[key] ?? '');
  return `<style>${template.theme_css ?? ''}</style>${html}`;
}

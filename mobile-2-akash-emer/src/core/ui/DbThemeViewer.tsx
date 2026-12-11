import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { supabase } from '../../core/supabase';

export interface DbThemeData {
  templateKey: string | null | undefined;
  profile: Record<string, string | null | undefined>;
  socialLinks: { platform: string; handle: string }[];
  education: Record<string, unknown>[];
  experience: Record<string, unknown>[];
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtDate(value: unknown): string {
  if (!value) return '';
  try {
    return new Date(String(value)).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch {
    return String(value);
  }
}

export function renderDbTheme(
  template: { theme_html: string | null; theme_css: string | null },
  data: DbThemeData,
): string {
  const p = data.profile as Record<string, string | null | undefined>;
  const highlightsOf = (item: Record<string, unknown>) =>
    Array.isArray(item.highlights) ? (item.highlights as string[]) : [];

  const experienceHtml = data.experience
    .map((item) => {
      const range = [fmtDate(item.start_date), item.is_current ? 'Present' : fmtDate(item.end_date)].filter(Boolean).join(' – ');
      const highlights = highlightsOf(item).map((line) => `<li>${escapeHtml(line)}</li>`).join('');
      return `<p style="font-weight:700;margin:8px 0 0">${escapeHtml(item.role)} · ${escapeHtml(item.company)}</p>` +
        `<p style="margin:2px 0 0;font-size:12px">${escapeHtml(range)}${item.location ? ` · ${escapeHtml(item.location)}` : ''}</p>` +
        (item.description ? `<p>${escapeHtml(item.description)}</p>` : '') +
        (highlights ? `<ul>${highlights}</ul>` : '');
    })
    .join('');

  const educationHtml = data.education
    .map((item) =>
      `<p style="font-weight:700;margin:8px 0 0">${escapeHtml(item.level)}${item.field_of_study ? ` · ${escapeHtml(item.field_of_study)}` : ''}</p>` +
      `<p>${escapeHtml(item.institution)}</p>` +
      ((item.year_of_passing || item.grade_or_percentage)
        ? `<p style="font-size:12px">${[item.year_of_passing, item.grade_or_percentage].filter(Boolean).map((v) => escapeHtml(String(v))).join(' · ')}</p>`
        : ''))
    .join('');

  const placeholders: Record<string, string> = {
    full_name: escapeHtml(p.full_name),
    father_name: escapeHtml(p.father_name),
    headline: escapeHtml(p.headline),
    about: escapeHtml(p.about),
    business_name: escapeHtml(p.business_name),
    website: escapeHtml(p.website),
    city: escapeHtml(p.city),
    country: escapeHtml(p.country),
    address: escapeHtml(p.address),
    pin_code: escapeHtml(p.pin_code),
    phone: escapeHtml(p.phone),
    email: escapeHtml(p.email),
    date_of_birth: p.date_of_birth ? escapeHtml(p.date_of_birth) : '',
    photo_img: p.photo_url
      ? `<img src="${escapeHtml(p.photo_url)}" alt="" />`
      : `<div style="width:84px;height:84px;border-radius:50%;background:rgba(255,255,255,.18);margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:700;color:inherit">${escapeHtml(String(p.full_name ?? 'B').charAt(0).toUpperCase())}</div>`,
    social_links_html: data.socialLinks.map((link) => `<a>${escapeHtml(link.platform)}: ${escapeHtml(link.handle)}</a>`).join(''),
    experience_html: experienceHtml,
    education_html: educationHtml,
  };

  const html = (template.theme_html ?? '').replace(/\{\{(\w+)\}\}/g, (_m, key: string) => placeholders[key] ?? '');
  return `<style>${template.theme_css ?? ''}</style>${html}`;
}

export function DbThemeViewer({ data, onHtmlReady }: { data: DbThemeData; onHtmlReady?: (html: string | null) => void }) {
  const [html, setHtml] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const key = data.templateKey;
    if (!key) {
      setHtml(null);
      setLoaded(true);
      return;
    }
    supabase
      .from('templates')
      .select('theme_html,theme_css')
      .eq('key', key)
      .maybeSingle()
      .then(({ data: row }) => {
        if (cancelled) return;
        const rendered = row?.theme_html ? renderDbTheme(row, data) : null;
        setHtml(rendered);
        setLoaded(true);
        onHtmlReady?.(rendered);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.templateKey]);

  if (!loaded) return <View style={{ height: 320 }} />;
  if (!html) return null;

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 12 }}>
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        style={{ height: 560, backgroundColor: 'transparent' }}
        scrollEnabled={false}
      />
    </ScrollView>
  );
}

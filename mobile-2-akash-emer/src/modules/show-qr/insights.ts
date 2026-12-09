import { supabase } from '../../core/supabase';

export interface ShareView {
  token: string;
  viewer_name: string | null;
  viewed_at: string;
}

// Requires supabase/share_views.sql to be run once in the Supabase SQL editor.
export async function logShareView(token: string): Promise<void> {
  try {
    await supabase.rpc('log_share_view', { p_token: token });
  } catch {
    // Insights are best-effort; never block viewing.
  }
}

export type InsightsResult = { ok: true; views: ShareView[] } | { ok: false; setupNeeded: boolean };

export async function fetchShareViews(tokens: string[]): Promise<InsightsResult> {
  if (tokens.length === 0) return { ok: true, views: [] };
  const { data, error } = await supabase
    .from('share_views')
    .select('token,viewer_name,viewed_at')
    .in('token', tokens)
    .order('viewed_at', { ascending: false })
    .limit(500);
  if (error) {
    const missing = /share_views|does not exist|schema cache|PGRST205|42P01/i.test(`${error.code} ${error.message}`);
    return { ok: false, setupNeeded: missing };
  }
  return { ok: true, views: (data ?? []) as ShareView[] };
}

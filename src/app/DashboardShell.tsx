import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, LogOut, Zap } from 'lucide-react';
import type { DashboardTab } from '@/core/types/module';
import { useAuth } from '@/core/auth/useAuth';
import { supabase } from '@/core/supabase/client';
import { Button } from '@/core/ui/Button';
import { Tabs } from '@/core/ui/Tabs';

interface DashboardShellProps {
  tabs: DashboardTab[];
}

export default function DashboardShell({ tabs }: DashboardShellProps) {
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '');
  const [publicId, setPublicId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('public_id').eq('user_id', user.id).maybeSingle().then(({ data }) => {
      if (data?.public_id) setPublicId(data.public_id);
    });
  }, [user]);
  const activeTab = tabs.find((tab) => tab.id === activeId);

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-bq-bg">
      <header className="border-b border-black/8 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-bq-dark shadow-[3px_3px_0_0_#c9f03d]">
              <Zap size={17} className="text-lime-300" />
            </div>
            <div>
              <p className="font-display text-lg font-bold leading-none">BioQR</p>
              <p className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-widest text-black/35 sm:block">Your digital identity</p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-[180px] truncate text-xs text-black/40 sm:block">{user?.email}</span>
            {publicId && <a href={`/p/${publicId}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-black/10 px-3 text-xs font-semibold text-black/65 transition hover:border-black hover:text-black"><ExternalLink size={13} /><span className="hidden sm:inline">Preview my biodata</span><span className="sm:hidden">Preview</span></a>}
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5">
              <LogOut size={14} /> <span className="hidden sm:inline">Log out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-black/35">Your workspace</p>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Build your card.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-black/50">Everything someone needs to know about you, in one clean profile.</p>
        </div>

        {tabs.length === 0 ? (
          <div className="rounded-3xl border border-black/10 bg-white p-10 text-center">
            <p className="font-display text-lg font-bold">No sections yet</p>
          </div>
        ) : (
          <>
            <Tabs items={tabs} activeId={activeId} onChange={setActiveId} />
            <div className="mt-4 overflow-hidden rounded-3xl border border-black/8 bg-[#fdfdf8] shadow-sm">
              {activeTab?.component}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

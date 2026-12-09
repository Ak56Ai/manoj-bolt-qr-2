import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Sparkles, Trash2 } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { useAuth } from '@/core/auth/useAuth';
import { Button } from '@/core/ui/Button';
import { Input } from '@/core/ui/Input';
import { Skeleton } from '@/core/ui/Skeleton';
import { Toast } from '@/core/ui/Toast';
import { Toggle } from '@/core/ui/Toggle';

interface WorkExperienceRow {
  id: string;
  company: string;
  role: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  highlights: string[] | null;
  sort_order: number;
}

function newId() { return `new-${crypto.randomUUID()}`; }

export default function WorkExperienceTab() {
  const { user } = useAuth();
  const [items, setItems] = useState<WorkExperienceRow[]>([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    supabase.from('work_experience').select('id,company,role,location,start_date,end_date,is_current,description,highlights,sort_order').eq('user_id', user.id).order('sort_order').then(({ data, error: fetchError }) => {
      if (fetchError) setError('Could not load work experience.');
      else setItems(((data ?? []) as WorkExperienceRow[]).map((item) => ({ ...item, highlights: Array.isArray(item.highlights) ? item.highlights : [] })));
      setLoading(false);
    });
  }, [user]);

  function updateItem(id: string, patch: Partial<WorkExperienceRow>) { setItems((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item)); }
  function addItem() {
    if (items.length >= 15) { setError('You have reached the maximum of 15 work experience entries.'); return; }
    setItems((current) => [...current, { id: newId(), company: '', role: '', location: null, start_date: null, end_date: null, is_current: false, description: null, highlights: [], sort_order: current.length }]);
  }
  function removeItem(id: string) { setItems((current) => current.filter((item) => item.id !== id)); if (!id.startsWith('new-')) setDeletedIds((current) => [...current, id]); }
  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items]; [next[index], next[target]] = [next[target], next[index]];
    setItems(next.map((item, sort_order) => ({ ...item, sort_order })));
  }

  function updateHighlight(id: string, index: number, value: string) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, highlights: (item.highlights ?? []).map((line, i) => i === index ? value : line) } : item));
  }
  function addHighlight(id: string) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, highlights: [...(item.highlights ?? []), ''] } : item));
  }
  function removeHighlight(id: string, index: number) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, highlights: (item.highlights ?? []).filter((_, i) => i !== index) } : item));
  }

  async function saveItems() {
    if (!user) return;
    setSaving(true); setError('');
    const { error: deleteError } = deletedIds.length > 0 ? await supabase.from('work_experience').delete().in('id', deletedIds).eq('user_id', user.id) : { error: null };
    if (deleteError) { setError('Could not save work experience.'); setSaving(false); return; }
    const existing = items.filter((item) => !item.id.startsWith('new-')).map((item) => ({ id: item.id, user_id: user.id, company: item.company, role: item.role, location: item.location, start_date: item.start_date, end_date: item.is_current ? null : item.end_date, is_current: item.is_current, description: item.description, highlights: (item.highlights ?? []).map((line) => line.trim()).filter(Boolean), sort_order: item.sort_order }));
    const fresh = items.filter((item) => item.id.startsWith('new-')).map((item) => ({ user_id: user.id, company: item.company, role: item.role, location: item.location, start_date: item.start_date, end_date: item.is_current ? null : item.end_date, is_current: item.is_current, description: item.description, highlights: (item.highlights ?? []).map((line) => line.trim()).filter(Boolean), sort_order: item.sort_order }));
    const { error: existingError } = existing.length > 0 ? await supabase.from('work_experience').upsert(existing) : { error: null };
    const { error: freshError } = fresh.length > 0 ? await supabase.from('work_experience').insert(fresh) : { error: null };
    setSaving(false);
    if (existingError || freshError) setError('Could not save work experience. Please try again.');
    else {
      setDeletedIds([]); setToast('Work experience saved.'); window.setTimeout(() => setToast(''), 2600);
      const { data } = await supabase.from('work_experience').select('id,company,role,location,start_date,end_date,is_current,description,highlights,sort_order').eq('user_id', user.id).order('sort_order');
      if (data) setItems(((data ?? []) as WorkExperienceRow[]).map((item) => ({ ...item, highlights: Array.isArray(item.highlights) ? item.highlights : [] })));
    }
  }

  if (loading) return <div className="space-y-4 p-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-40 w-full" /><Skeleton className="h-40 w-full" /></div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      {toast && <div className="fixed bottom-5 left-1/2 z-30 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"><Toast tone="success">{toast}</Toast></div>}
      <div className="mb-6 flex items-end justify-between gap-4"><div><h2 className="font-display text-xl font-bold">Work experience</h2><p className="mt-1 text-sm text-black/50">Show the places and roles that shaped you.</p></div><Button variant="dark" size="sm" onClick={addItem} disabled={items.length >= 15}><Plus size={14} /> Add more</Button></div>
      {items.length >= 15 && <div className="mb-5"><Toast tone="info">You have reached the maximum of 15 work experience entries.</Toast></div>}
      {error && <div className="mb-5"><Toast tone="error">{error}</Toast></div>}
      {items.length === 0 ? <div className="rounded-3xl border border-dashed border-black/20 p-10 text-center"><p className="text-sm text-black/45">No work experience yet. Add one above.</p></div> : <div className="space-y-4">
        {items.map((item, index) => <div key={item.id} className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2"><Toggle label="I currently work here" checked={item.is_current} onChange={(value) => updateItem(item.id, { is_current: value, end_date: value ? null : item.end_date })} /><div className="flex items-center gap-1"><button type="button" onClick={() => moveItem(index, -1)} disabled={index === 0} className="rounded-lg p-1.5 text-black/35 hover:bg-black/5 disabled:opacity-20" aria-label="Move up"><ChevronUp size={16} /></button><button type="button" onClick={() => moveItem(index, 1)} disabled={index === items.length - 1} className="rounded-lg p-1.5 text-black/35 hover:bg-black/5 disabled:opacity-20" aria-label="Move down"><ChevronDown size={16} /></button><button type="button" onClick={() => removeItem(item.id)} className="rounded-lg p-1.5 text-black/35 hover:bg-red-50 hover:text-red-500" aria-label="Delete work experience"><Trash2 size={15} /></button></div></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Input label="Company" id={`company-${item.id}`} value={item.company} onChange={(event) => updateItem(item.id, { company: event.target.value })} placeholder="Acme Inc." /><Input label="Role / title" id={`role-${item.id}`} value={item.role} onChange={(event) => updateItem(item.id, { role: event.target.value })} placeholder="Product designer" /><Input label="Location" id={`location-${item.id}`} value={item.location ?? ''} onChange={(event) => updateItem(item.id, { location: event.target.value || null })} placeholder="New York, USA" /><Input label="Start date" id={`start-${item.id}`} type="date" value={item.start_date ?? ''} onChange={(event) => updateItem(item.id, { start_date: event.target.value || null })} /><Input label="End date" id={`end-${item.id}`} type="date" value={item.end_date ?? ''} disabled={item.is_current} onChange={(event) => updateItem(item.id, { end_date: event.target.value || null })} /></div>
          <div className="mt-4"><label className="mb-2 block text-sm font-semibold text-black/80">Description</label><textarea rows={3} value={item.description ?? ''} onChange={(event) => updateItem(item.id, { description: event.target.value || null })} placeholder="What did you work on?" className="w-full resize-none rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm leading-relaxed outline-none transition placeholder:text-black/30 focus:border-black focus:ring-4 focus:ring-lime-200" /></div>
          <div className="mt-4 rounded-2xl bg-bq-bg p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-black/80"><Sparkles size={14} /> Key roles &amp; achievements</p>
              <button type="button" onClick={() => addHighlight(item.id)} className="inline-flex items-center gap-1 rounded-full border border-black/15 bg-white px-3 py-1 text-xs font-semibold text-black/70 transition hover:border-black hover:text-black"><Plus size={12} /> Add line</button>
            </div>
            {(item.highlights ?? []).length === 0 && <p className="text-xs text-black/40">Add short one-line wins, e.g. “Handling a team of 10–12 people”.</p>}
            <div className="space-y-2">
              {(item.highlights ?? []).map((line, hIndex) => (
                <div key={hIndex} className="flex items-center gap-2">
                  <input
                    value={line}
                    onChange={(event) => updateHighlight(item.id, hIndex, event.target.value)}
                    placeholder={`Achievement ${hIndex + 1}, e.g. Three-time year champion`}
                    className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-black/30 focus:border-black focus:ring-4 focus:ring-lime-200"
                  />
                  <button type="button" onClick={() => removeHighlight(item.id, hIndex)} className="shrink-0 rounded-lg p-1.5 text-black/35 hover:bg-red-50 hover:text-red-500" aria-label="Remove line"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>)}
      </div>}
      <div className="mt-6 flex items-center gap-3 border-t border-black/8 pt-5"><Button type="button" size="lg" onClick={saveItems} disabled={saving}>{saving ? 'Saving…' : 'Save experience'}</Button><span className="text-xs text-black/40">Changes stay local until you save.</span></div>
    </div>
  );
}

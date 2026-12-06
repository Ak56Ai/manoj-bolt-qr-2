import { useEffect, useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { useAuth } from '@/core/auth/useAuth';
import type { TemplateEducation, TemplateExperience, TemplateProfile, TemplateSocialLink } from '@/core/types/template';
import { templateRegistry } from './registry';
import { Button } from '@/core/ui/Button';
import { Skeleton } from '@/core/ui/Skeleton';
import { Toast } from '@/core/ui/Toast';

interface DatabaseTemplate {
  id: string;
  key: string;
  name: string;
  description: string | null;
  is_premium: boolean;
  price: number;
}

const previewProfile: TemplateProfile = {
  full_name: 'Alex Morgan',
  headline: 'Product designer · New York',
  about: 'I make useful things feel simple.',
  business_name: 'Independent creator',
  city: 'New York',
  country: 'USA',
};
const previewSocialLinks: TemplateSocialLink[] = [{ platform: 'LinkedIn', handle: 'alexmorgan' }, { platform: 'GitHub', handle: 'alexmorgan' }];
const previewEducation: TemplateEducation[] = [{ level: 'Graduation', institution: 'Design Institute', field_of_study: 'Product Design', year_of_passing: 2020 }];
const previewExperience: TemplateExperience[] = [{ company: 'Northstar Studio', role: 'Product designer', location: 'New York', start_date: '2021-01-01', is_current: true, description: 'Making complex products feel clear.' }];

export default function TemplatePicker() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<DatabaseTemplate[]>([]);
  const [currentTemplateId, setCurrentTemplateId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from('templates').select('id,key,name,description,is_premium,price').order('is_premium').order('name'),
      supabase.from('profiles').select('template_id').eq('user_id', user.id).maybeSingle(),
    ]).then(([templateResponse, profileResponse]) => {
      if (templateResponse.error || profileResponse.error) setError('Could not load templates. Please try again.');
      else setTemplates((templateResponse.data ?? []) as DatabaseTemplate[]);
      setCurrentTemplateId(profileResponse.data?.template_id ?? null);
      setLoading(false);
    });
  }, [user]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }

  async function selectTemplate(template: DatabaseTemplate) {
    if (!user) return;
    const definition = templateRegistry[template.key];
    if (!definition || definition.meta.isPremium || template.is_premium) {
      showToast('Premium templates coming soon.');
      return;
    }
    setSaving(template.id);
    setError('');
    const { error: saveError } = await supabase.from('profiles').update({ template_id: template.id }).eq('user_id', user.id);
    setSaving(null);
    if (saveError) setError('Could not select that template. Please try again.');
    else {
      setCurrentTemplateId(template.id);
      showToast(`${template.name} is now your template.`);
    }
  }

  if (loading) return <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4, 5].map((item) => <Skeleton key={item} className="h-80 w-full" />)}</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {toast && <div className="fixed bottom-5 left-1/2 z-30 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"><Toast tone="success">{toast}</Toast></div>}
      <div className="mb-6"><p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-black/35">Make it yours</p><h2 className="font-display text-2xl font-bold">Choose a template</h2><p className="mt-1 text-sm text-black/50">Pick the visual language for your public biodata.</p></div>
      {error && <div className="mb-5"><Toast tone="error">{error}</Toast></div>}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => {
          const definition = templateRegistry[template.key];
          if (!definition) return null;
          const Template = definition.component;
          const active = template.id === currentTemplateId;
          return <article key={template.id} className={`overflow-hidden rounded-3xl border-2 bg-white transition-all ${active ? 'border-black shadow-[5px_5px_0_0_#c9f03d]' : 'border-black/10 hover:-translate-y-1 hover:border-black/25 hover:shadow-lg'}`}>
            <button type="button" onClick={() => selectTemplate(template)} className="block w-full text-left" aria-label={`Select ${template.name} template`}>
              <div className="h-64 overflow-hidden border-b border-black/8 bg-bq-bg"><div className="origin-top scale-[0.82]"> <Template profile={previewProfile} socialLinks={previewSocialLinks} education={previewEducation} experience={previewExperience} level="preview" /></div></div>
              <div className="p-4"><div className="flex items-center gap-2"><h3 className="font-display text-lg font-bold">{template.name}</h3>{(template.is_premium || definition.meta.isPremium) && <span className="ml-auto flex items-center gap-1 rounded-full bg-black px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-lime-300"><Lock size={10} /> Premium</span>}</div><p className="mt-1 min-h-8 text-xs leading-relaxed text-black/45">{template.description || definition.meta.description}</p></div>
            </button>
            <div className="px-4 pb-4">{active ? <div className="flex items-center gap-1 text-sm font-semibold"><Check size={15} /> Selected</div> : template.is_premium || definition.meta.isPremium ? <Button type="button" variant="secondary" size="sm" className="w-full" onClick={() => showToast('Premium templates coming soon.')}>Premium coming soon</Button> : <Button type="button" variant="dark" size="sm" className="w-full" disabled={saving === template.id} onClick={() => selectTemplate(template)}>{saving === template.id ? 'Saving…' : 'Use this template'}</Button>}</div>
          </article>;
        })}
      </div>
    </div>
  );
}

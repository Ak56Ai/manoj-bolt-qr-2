import { Globe2, Mail, MapPin, Phone } from 'lucide-react';
import type { TemplateProps } from '@/core/types/template';
import { buildUrl, type SocialPlatform } from '@/core/utils/social';

function dateLabel(value?: string | null) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function ClassicTemplate({ profile, socialLinks, education, experience, level }: TemplateProps) {
  const orderedExperience = [...experience].sort((a, b) => (b.start_date ?? '').localeCompare(a.start_date ?? ''));
  const orderedEducation = [...education].sort((a, b) => (b.year_of_passing ?? 0) - (a.year_of_passing ?? 0));
  const compact = level === 'preview';
  const initials = profile.full_name?.charAt(0).toUpperCase() || 'B';

  return (
    <article className={`overflow-hidden bg-white text-black ${compact ? 'text-[9px]' : ''}`}>
      <div className="grid md:grid-cols-[30%_70%]">
        <aside className="bg-[#202020] px-6 py-8 text-white sm:px-8 sm:py-10">
          {profile.photo_url ? (
            <img src={profile.photo_url} alt="" className="mx-auto h-36 w-36 rounded-full object-cover grayscale sm:h-40 sm:w-40" />
          ) : (
            <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-[#3b3b3b] font-display text-5xl font-bold text-[#f2d100] sm:h-40 sm:w-40">{initials}</div>
          )}

          {profile.about && (
            <section className="mt-10">
              <h2 className="border-b border-white/30 pb-2 font-display text-sm font-normal uppercase tracking-[0.24em]">About me</h2>
              <p className="mt-4 leading-relaxed text-white/70">{profile.about}</p>
            </section>
          )}

          {(profile.phone || profile.email || profile.website || profile.city || profile.country) && (
            <section className="mt-9">
              <h2 className="border-b border-white/30 pb-2 font-display text-sm font-normal uppercase tracking-[0.24em]">Contact</h2>
              <div className="mt-4 space-y-3 text-white/70">
                {profile.phone && <a href={`tel:${profile.phone}`} className="flex items-start gap-2 hover:text-white"><Phone size={13} className="mt-0.5 shrink-0 text-[#f2d100]" />{profile.phone}</a>}
                {profile.email && <a href={`mailto:${profile.email}`} className="flex items-start gap-2 break-all hover:text-white"><Mail size={13} className="mt-0.5 shrink-0 text-[#f2d100]" />{profile.email}</a>}
                {profile.website && <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 break-all hover:text-white"><Globe2 size={13} className="mt-0.5 shrink-0 text-[#f2d100]" />{profile.website.replace(/^https?:\/\//, '')}</a>}
                {(profile.city || profile.country) && <span className="flex items-start gap-2"><MapPin size={13} className="mt-0.5 shrink-0 text-[#f2d100]" />{[profile.city, profile.country].filter(Boolean).join(', ')}</span>}
              </div>
            </section>
          )}

          {socialLinks.length > 0 && (
            <section className="mt-9">
              <h2 className="border-b border-white/30 pb-2 font-display text-sm font-normal uppercase tracking-[0.24em]">Links</h2>
              <div className="mt-4 space-y-2 text-white/70">
                {socialLinks.map((link) => (
                  <a key={`${link.platform}-${link.handle}`} href={buildUrl(link.platform as SocialPlatform, link.handle)} target="_blank" rel="noopener noreferrer" className="block hover:text-white">
                    <span className="text-[#f2d100]">{link.platform}</span><br />{link.handle}
                  </a>
                ))}
              </div>
            </section>
          )}
        </aside>

        <main className="px-6 py-8 sm:px-10 sm:py-12">
          <header className="border-b-2 border-[#f2d100] pb-6">
            <h1 className="font-display text-4xl font-bold uppercase leading-none tracking-tight sm:text-5xl">{profile.full_name || 'Your name'}</h1>
            {profile.father_name && <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-black/45">Father's name: {profile.father_name}</p>}
            {profile.headline && <p className="mt-3 text-sm font-medium uppercase tracking-[0.16em] text-black/55">{profile.headline}</p>}
          </header>

          {orderedExperience.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-6 font-display text-xl font-normal uppercase tracking-[0.22em]">Experience</h2>
              <div className="space-y-7">
                {orderedExperience.map((item, index) => (
                  <div key={`${item.company}-${item.role}-${index}`} className="grid gap-3 sm:grid-cols-[8.5rem_1fr] sm:gap-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-black/45">{dateLabel(item.start_date)} – {item.is_current ? 'Present' : dateLabel(item.end_date)}</p>
                    <div className="border-l-2 border-[#f2d100] pl-4">
                      <h3 className="font-display text-base font-bold uppercase tracking-wide">{item.role}</h3>
                      <p className="mt-1 text-sm font-semibold text-black/60">{item.company}{item.location ? ` · ${item.location}` : ''}</p>
                      {item.description && <p className="mt-2 leading-relaxed text-black/60">{item.description}</p>}
                      {(item.highlights ?? []).length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {(item.highlights ?? []).map((line, hIndex) => (
                            <li key={hIndex} className="flex gap-2 leading-relaxed text-black/60"><span className="text-[#f2d100]">•</span>{line}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {orderedEducation.length > 0 && (
            <section className="mt-11">
              <h2 className="mb-6 font-display text-xl font-normal uppercase tracking-[0.22em]">Education</h2>
              <div className="space-y-6">
                {orderedEducation.map((item, index) => (
                  <div key={`${item.institution}-${item.level}-${index}`} className="grid gap-3 sm:grid-cols-[8.5rem_1fr] sm:gap-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-black/45">{item.year_of_passing || ''}</p>
                    <div className="border-l-2 border-[#f2d100] pl-4">
                      <h3 className="font-display text-base font-bold uppercase tracking-wide">{item.level}</h3>
                      <p className="mt-1 text-sm font-semibold text-black/60">{item.institution}</p>
                      {(item.field_of_study || item.grade_or_percentage) && <p className="mt-2 text-sm text-black/55">{[item.field_of_study, item.grade_or_percentage].filter(Boolean).join(' · ')}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </article>
  );
}

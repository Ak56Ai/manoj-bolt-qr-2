export interface VCardProfile {
  full_name?: string | null;
  phone?: string | null;
  email?: string | null;
  business_name?: string | null;
  headline?: string | null;
  website?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
}

function escapeValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

export function buildVCard(profile: VCardProfile): string {
  const name = profile.full_name?.trim() || 'BioQR contact';
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeValue(name)}`,
    `N:${escapeValue(name)};;;;`,
  ];

  if (profile.phone) lines.push(`TEL;TYPE=CELL:${escapeValue(profile.phone)}`);
  if (profile.email) lines.push(`EMAIL;TYPE=INTERNET:${escapeValue(profile.email)}`);
  if (profile.business_name) lines.push(`ORG:${escapeValue(profile.business_name)}`);
  if (profile.headline) lines.push(`TITLE:${escapeValue(profile.headline)}`);
  if (profile.website) lines.push(`URL:${escapeValue(profile.website)}`);
  if (profile.address || profile.city || profile.country) {
    lines.push(`ADR;TYPE=WORK:;;${escapeValue(profile.address ?? '')};${escapeValue(profile.city ?? '')};;;${escapeValue(profile.country ?? '')}`);
  }

  lines.push('END:VCARD');
  return lines.join('\r\n');
}

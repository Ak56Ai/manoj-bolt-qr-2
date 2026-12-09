export function levelLabelShort(level: string | null | undefined): string {
  if (level === 'contact') return 'Contact';
  if (level === 'short_bio') return 'Short bio';
  if (level === 'full_resume') return 'Full resume';
  return '';
}

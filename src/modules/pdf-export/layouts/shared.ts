export const PDF_FOOTER_TEXT = 'Shared via BioQR';
export const MAX_PDF_PAGES = 3;
export const MAX_DESCRIPTION_CHARS = 360;
export const MAX_ITEMS = 20;

export function truncate(text: string | null | undefined, max = MAX_DESCRIPTION_CHARS): string {
  if (!text) return '';
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function dateLabel(value: string | null | undefined): string {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch {
    return value;
  }
}

export function fileNameFor(name: string | null | undefined): string {
  const clean = (name ?? '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'BioQR';
  return `${clean}_Resume.pdf`;
}

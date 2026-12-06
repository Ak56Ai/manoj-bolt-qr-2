import { useState } from 'react';
import { FileDown, Loader2 } from 'lucide-react';
import { Button } from '@/core/ui/Button';
import type { BiodataViewerData } from '@/core/ui/BiodataViewer';
import { generateResumePdf } from './generate';
import { savePdf } from './savePdf';

export default function DownloadPdfButton({ data }: { data: BiodataViewerData }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  async function handleClick() {
    if (busy) return;
    setBusy(true);
    setStatus('');
    try {
      const result = await generateResumePdf({
        layoutKey: data.templateKey,
        profile: data.profile,
        socialLinks: data.socialLinks,
        education: data.education,
        experience: data.experience,
      });
      const saved = await savePdf(result.blob, result.fileName);
      setStatus(`${saved.sizeKb} KB`);
    } catch {
      setStatus('failed');
    } finally {
      setBusy(false);
      window.setTimeout(() => setStatus(''), 4000);
    }
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="shrink-0 gap-1.5"
      onClick={handleClick}
      disabled={busy}
    >
      {busy ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
      {busy ? 'Building…' : 'Download PDF'}
      {status ? <span className="text-black/40">· {status}</span> : null}
    </Button>
  );
}

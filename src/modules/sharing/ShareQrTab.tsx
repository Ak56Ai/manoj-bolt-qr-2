import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Eye, ExternalLink, QrCode, Share2, Trash2 } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { supabase } from '@/core/supabase/client';
import { useAuth } from '@/core/auth/useAuth';
import { Button } from '@/core/ui/Button';
import { Skeleton } from '@/core/ui/Skeleton';
import { Toast } from '@/core/ui/Toast';

type ShareLevel = 'contact' | 'short_bio' | 'full_resume';

interface ShareTokenRow {
  token: string;
  level: ShareLevel;
  created_at: string;
  expires_at: string | null;
  view_count: number;
  revoked: boolean;
  is_permanent: boolean;
}

const LEVEL_OPTIONS: {
  value: ShareLevel;
  label: string;
  description: string;
  durations: { label: string; minutes: number }[];
}[] = [
  {
    value: 'contact',
    label: 'Contact only',
    description: 'Name, photo and phone number — nothing else.',
    durations: [
      { label: '1 day', minutes: 1440 },
      { label: '7 days', minutes: 10080 },
      { label: '30 days', minutes: 43200 },
    ],
  },
  {
    value: 'short_bio',
    label: 'Short bio',
    description: 'Contact details plus headline, about, location and links.',
    durations: [
      { label: '15 min', minutes: 15 },
      { label: '1 hour', minutes: 60 },
      { label: '24 hours', minutes: 1440 },
    ],
  },
  {
    value: 'full_resume',
    label: 'Full resume',
    description: 'Everything above plus education and work experience.',
    durations: [
      { label: '15 min', minutes: 15 },
      { label: '1 hour', minutes: 60 },
      { label: '24 hours', minutes: 1440 },
    ],
  },
];

const LEVEL_LABELS: Record<ShareLevel, string> = {
  contact: 'Contact',
  short_bio: 'Short bio',
  full_resume: 'Full resume',
};

function formatDateTime(iso: string | null) {
  if (!iso) return 'Never expires';
  try {
    return new Date(iso).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function countdownLabel(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return 'Expired';
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}m left`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${minutes % 60}m left`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h left`;
}

export default function ShareQrTab() {
  const { user } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedLevel, setSelectedLevel] = useState<ShareLevel>('contact');
  const [durationByLevel, setDurationByLevel] = useState<Record<ShareLevel, number>>({
    contact: 1440,
    short_bio: 15,
    full_resume: 15,
  });
  const [tokens, setTokens] = useState<ShareTokenRow[]>([]);
  const [makePermanent, setMakePermanent] = useState(false);
  const [activeToken, setActiveToken] = useState<{ token: string; expiresAt: string | null } | null>(null);
  const [showQrToken, setShowQrToken] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!user) return;
    supabase
      .from('share_tokens')
      .select('token,level,created_at,expires_at,view_count,revoked,is_permanent')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data: rows, error: fetchError }) => {
        if (fetchError) setError('Could not load your active shares.');
        else setTokens((rows ?? []) as ShareTokenRow[]);
        setLoading(false);
      });
  }, [user]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  const activeExpiryLabel = activeToken
    ? (activeToken.expiresAt ? countdownLabel(activeToken.expiresAt) : '')
    : '';
  const activeExpired = activeToken?.expiresAt ? new Date(activeToken.expiresAt).getTime() <= now : false;

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }

  async function generate() {
    if (!user || generating) return;
    setGenerating(true);
    setError('');
    const minutes = durationByLevel[selectedLevel];
    const { data: result, error: rpcError } = await supabase.rpc('create_share_token', {
      p_level: selectedLevel,
      p_ttl_minutes: minutes,
      p_is_permanent: makePermanent,
    });
    setGenerating(false);
    if (rpcError || !result) {
      setError('Could not create the share link. Please try again.');
      return;
    }
    const payload = result as { token: string; expires_at: string | null; is_permanent: boolean };
    setActiveToken({ token: payload.token, expiresAt: payload.expires_at });
    setShowQrToken(payload.token);
    setCopied(false);
    showToast('Share link ready.');
    setTokens((prev) => [
      {
        token: payload.token,
        level: selectedLevel,
        created_at: new Date().toISOString(),
        expires_at: payload.expires_at,
        view_count: 0,
        revoked: false,
        is_permanent: payload.is_permanent ?? makePermanent,
      },
      ...prev,
    ]);
  }

  async function copyLink() {
    if (!activeToken) return;
    await navigator.clipboard.writeText(`${window.location.origin}/s/${activeToken.token}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function downloadQr() {
    const canvas = canvasRef.current;
    if (!canvas || !activeToken) return;
    const link = document.createElement('a');
    link.download = `bioqr-share-${activeToken.token.slice(0, 8)}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  async function shareRow(row: ShareTokenRow) {
    const url = `${window.location.origin}/s/${row.token}`;
    const name = row.level === 'contact' ? 'contact card' : row.level === 'short_bio' ? 'short bio' : 'resume';
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'BioQR', text: `View my ${name} on BioQR.`, url });
        return;
      } catch {
        /* user dismissed the sheet — fall through to copy */
      }
    }
    await navigator.clipboard.writeText(url);
    showToast('Link copied to clipboard.');
  }

  async function revoke(token: string) {
    setTokens((prev) => prev.filter((row) => row.token !== token));
    if (activeToken?.token === token) setActiveToken(null);
    const { error: revokeError } = await supabase
      .from('share_tokens')
      .update({ revoked: true })
      .eq('token', token);
    if (revokeError) {
      setError('Could not revoke that share. Please try again.');
      supabase
        .from('share_tokens')
        .select('token,level,created_at,expires_at,view_count,revoked,is_permanent')
        .eq('user_id', user?.id ?? '')
        .order('created_at', { ascending: false })
        .then(({ data: rows }) => setTokens((rows ?? []) as ShareTokenRow[]));
    } else {
      showToast('Share revoked.');
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-30 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2">
          <Toast tone="success">{toast}</Toast>
        </div>
      )}

      <div className="mb-6">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-black/35">Time-limited sharing</p>
        <h2 className="font-display text-2xl font-bold">Share your biodata</h2>
        <p className="mt-1 text-sm text-black/50">
          Create a QR link that shows only what you choose, and stops working automatically.
        </p>
      </div>

      {error && (
        <div className="mb-5">
          <Toast tone="error">{error}</Toast>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {LEVEL_OPTIONS.map((option) => {
          const selected = option.value === selectedLevel;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setSelectedLevel(option.value)}
              aria-pressed={selected}
              className={`rounded-3xl border-2 p-5 text-left transition-all ${
                selected
                  ? 'border-black bg-white shadow-[4px_4px_0_0_#c9f03d]'
                  : 'border-black/10 bg-white/60 hover:border-black/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold">{option.label}</span>
                {selected && <Check size={16} />}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-black/50">{option.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {option.durations.map((duration) => {
                  const active = durationByLevel[option.value] === duration.minutes;
                  return (
                    <span
                      key={duration.minutes}
                      role="button"
                      tabIndex={0}
                      onClick={(event) => {
                        event.stopPropagation();
                        setDurationByLevel((prev) => ({ ...prev, [option.value]: duration.minutes }));
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.stopPropagation();
                          setDurationByLevel((prev) => ({ ...prev, [option.value]: duration.minutes }));
                        }
                      }}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                        active ? 'border-black bg-black text-lime-300' : 'border-black/15 text-black/55 hover:border-black/40'
                      }`}
                    >
                      {duration.label}
                    </span>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Button type="button" variant="primary" onClick={generate} disabled={generating}>
          <QrCode size={16} /> {generating ? 'Creating…' : 'Generate QR'}
        </Button>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-black/70">
          <input
            type="checkbox"
            checked={makePermanent}
            onChange={(event) => setMakePermanent(event.target.checked)}
            className="h-4 w-4 accent-black"
          />
          Permanent (never expires)
        </label>
      </div>

      {activeToken && (
        <div className="mt-8 grid gap-6 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:grid-cols-[220px_1fr] sm:items-center sm:p-8">
          <div className="flex justify-center rounded-2xl bg-bq-bg p-4">
            <QRCodeCanvas
              ref={canvasRef}
              value={`${window.location.origin}/s/${activeToken.token}`}
              size={190}
              bgColor="#f5f6e9"
              fgColor="#0d0d0d"
            />
          </div>
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Share2 size={16} className="text-black/40" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-black/35">
                {LEVEL_LABELS[selectedLevel]} share
              </span>
            </div>
            <p className={`font-display text-xl font-bold ${activeExpired ? 'text-black/40' : ''}`}>
              {activeToken.expiresAt === null
                ? 'Permanent link — never expires'
                : activeExpired
                  ? 'This link has expired'
                  : `Expires in ${activeExpiryLabel}`}
            </p>
            <div className="mt-3 break-all rounded-xl bg-bq-bg px-3 py-2 text-xs font-medium text-black/60">
              {`${window.location.origin}/s/${activeToken.token}`}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="button" variant="dark" size="sm" onClick={copyLink}>
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy link'}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={downloadQr}>
                <Download size={14} /> Download PNG
              </Button>
              <a
                href={`/s/${activeToken.token}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold text-black/55 hover:bg-black/5 hover:text-black"
              >
                <Share2 size={14} /> Open
              </a>
            </div>
          </div>
        </div>
      )}

      <section className="mt-10">
        <h3 className="mb-3 font-display text-lg font-bold">Active shares</h3>
        {tokens.length === 0 ? (
          <div className="rounded-3xl border border-black/10 bg-white p-6 text-center text-sm text-black/45">
            No share links yet. Generate one above to get started.
          </div>
        ) : (
          <ul className="space-y-3">
            {tokens.map((row) => {
              const expired = !row.is_permanent && row.expires_at !== null && new Date(row.expires_at).getTime() <= now;
              const showQr = showQrToken === row.token;
              return (
                <li key={row.token} className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="rounded-full bg-bq-bg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-black/60">
                      {LEVEL_LABELS[row.level] ?? row.level}
                    </span>
                    {row.is_permanent && (
                      <span className="rounded-full bg-lime-200 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-black/70">
                        Permanent
                      </span>
                    )}
                    <span className="text-xs text-black/50">Created {formatDateTime(row.created_at)}</span>
                    <span className={`text-xs ${expired ? 'text-red-600' : 'text-black/50'}`}>
                      {row.is_permanent ? 'Never expires' : expired ? 'Expired' : `Expires ${formatDateTime(row.expires_at)}`}
                    </span>
                    <span className="text-xs text-black/50">{row.view_count} views</span>
                    <span className="ml-auto flex items-center gap-1">
                      <a
                        href={`/s/${row.token}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-black/55 hover:bg-black/5 hover:text-black"
                      >
                        <ExternalLink size={13} /> View
                      </a>
                      {!expired && !row.revoked && (
                        <>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="gap-1 text-xs"
                            onClick={() => setShowQrToken(showQr ? null : row.token)}
                          >
                            <Eye size={13} /> {showQr ? 'Hide QR' : 'Show QR'}
                          </Button>
                          <Button type="button" variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => shareRow(row)}>
                            <Share2 size={13} /> Share
                          </Button>
                          <Button type="button" variant="ghost" size="sm" className="gap-1 text-xs text-red-500 hover:bg-red-50" onClick={() => revoke(row.token)}>
                            <Trash2 size={13} /> Remove
                          </Button>
                        </>
                      )}
                    </span>
                  </div>
                  {showQr && (
                    <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl bg-bq-bg p-4">
                      <div className="rounded-xl bg-white p-2">
                        <QRCodeCanvas
                          data-qr-token={row.token}
                          value={`${window.location.origin}/s/${row.token}`}
                          size={150}
                          bgColor="#ffffff"
                          fgColor="#0d0d0d"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="break-all text-xs font-medium text-black/60">{`${window.location.origin}/s/${row.token}`}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="dark"
                            size="sm"
                            onClick={() => {
                              const link = document.createElement('a');
                              link.download = `bioqr-share-${row.token.slice(0, 8)}.png`;
                              link.href = (
                                document.querySelector<HTMLCanvasElement>(`[data-qr-token="${row.token}"]`) ?? canvasRef.current
                              )?.toDataURL('image/png') ?? '';
                              if (link.href) link.click();
                            }}
                          >
                            <Download size={14} /> Download PNG
                          </Button>
                          <a
                            href={`/s/${row.token}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold text-black/55 hover:bg-black/5 hover:text-black"
                          >
                            <Share2 size={14} /> Open
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

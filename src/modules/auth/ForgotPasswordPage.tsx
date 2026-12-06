import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, Zap } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { Button } from '@/core/ui/Button';
import { Input } from '@/core/ui/Input';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim()) { setError('Enter your email address.'); return; }
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email);
    setLoading(false);
    if (resetError) {
      setError('We could not send the reset link. Please try again.');
      return;
    }
    setSent(true);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bq-bg px-6 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-bq-dark">
            <Zap size={16} className="text-lime-300" />
          </div>
          <span className="font-display text-lg font-bold">BioQR</span>
        </Link>

        {sent ? (
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-lime-300 text-3xl">
              <Mail size={28} />
            </div>
            <h1 className="mb-2 font-display text-2xl font-bold">Check your inbox</h1>
            <p className="mb-6 text-sm text-black/50">
              If that email is registered, we've sent a reset link. It may take a minute.
            </p>
            <Link to="/login" className="text-sm font-semibold text-black underline-offset-2 hover:underline">
              Back to login
            </Link>
          </div>
        ) : (
          <>
            <Link to="/login" className="mb-6 flex items-center gap-1.5 text-xs font-medium text-black/50 hover:text-black">
              <ArrowLeft size={14} /> Back to login
            </Link>
            <h1 className="mb-1 font-display text-3xl font-bold">Reset password</h1>
            <p className="mb-8 text-sm text-black/50">We'll send you a link to reset it.</p>

            {error && (
              <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <Input
                label="Email"
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Sending…' : 'Send reset link'}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

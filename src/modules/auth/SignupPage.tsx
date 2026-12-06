import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Zap } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { Button } from '@/core/ui/Button';
import { Input } from '@/core/ui/Input';

export default function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = (): string | null => {
    if (!email.trim()) return 'Email is required.';
    if (!/\S+@\S+\.\S+/.test(email)) return 'Enter a valid email address.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    return null;
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const msg = validate();
    if (msg) { setError(msg); return; }
    setLoading(true);
    const { error: authError } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (authError) {
      setError('Could not create account. That email may already be in use.');
    } else {
      navigate('/dashboard');
    }
  }

  return (
    <div className="flex min-h-screen items-stretch">
      {/* Left panel */}
      <div className="hidden flex-col justify-between bg-bq-dark p-10 lg:flex lg:w-5/12">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-300">
            <Zap size={18} className="text-black" />
          </div>
          <span className="font-display text-xl font-bold text-white">BioQR</span>
        </Link>
        <div>
          <p className="mb-4 font-display text-4xl font-bold leading-tight text-white">
            Your entire identity,<br />
            <span className="text-lime-300">one shareable card.</span>
          </p>
          <p className="text-sm text-white/50">Create your free account in under 60 seconds.</p>
        </div>
        <p className="text-xs text-white/25">© {new Date().getFullYear()} BioQR</p>
      </div>

      {/* Right panel */}
      <div className="flex flex-1 flex-col items-center justify-center bg-bq-bg px-6 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-bq-dark">
              <Zap size={16} className="text-lime-300" />
            </div>
            <span className="font-display text-lg font-bold">BioQR</span>
          </Link>

          <h1 className="mb-1 font-display text-3xl font-bold">Create account</h1>
          <p className="mb-8 text-sm text-black/50">Free forever, no credit card needed.</p>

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
            <div className="relative">
              <Input
                label="Password"
                id="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                hint={
                  password.length > 0
                    ? password.length < 8 ? 'Too short' : 'Looks good'
                    : undefined
                }
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute right-4 top-9 text-black/40 hover:text-black/70"
                tabIndex={-1}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <Input
              label="Confirm password"
              id="confirm-password"
              type={showPw ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
            />
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? 'Creating account…' : 'Get started'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-black/50">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-black underline-offset-2 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

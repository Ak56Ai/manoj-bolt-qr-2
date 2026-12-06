import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Zap } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { Button } from '@/core/ui/Button';
import { Input } from '@/core/ui/Input';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) { setError('Please enter your email and password.'); return; }
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (authError) {
      setError('Incorrect email or password. Please try again.');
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
            Welcome back.<br />
            <span className="text-lime-300">Let's pick up where you left off.</span>
          </p>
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

          <h1 className="mb-1 font-display text-3xl font-bold">Log in</h1>
          <p className="mb-8 text-sm text-black/50">Good to see you again.</p>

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
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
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

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs font-medium text-black/50 underline-offset-2 hover:text-black hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? 'Logging in…' : 'Log in'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-black/50">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-black underline-offset-2 hover:underline">
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { clientLogin } from '../../lib/api';
import { useAuth } from '../../context/useAuth';
import { useIsDarkTheme } from '@/hooks/useIsDarkTheme';
import { useSEOMeta } from '@/hooks/useSEOMeta';
import { PageBackground } from '@/components/backgrounds/PageBackground';
import { TurnstileWidget } from '../../components/TurnstileWidget';

export function Login() {
  useSEOMeta('login', { title: 'Sign In — Serpely', description: 'Sign in to your Serpely account.', noIndex: true });
  const { login } = useAuth();
  const isDark = useIsDarkTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/profile';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await clientLogin(form.email, form.password, turnstileToken);
      login(data.user);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Login failed';
      setError(msg);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden" style={{ background: 'var(--bg)' }}>
      <PageBackground variant="corona" />
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center mb-6 transition-transform hover:scale-105">
            <img
              src={isDark ? '/Serpely Logo PNG/Serpely - Logo_Logo - White.png' : '/Serpely Logo PNG/Serpely - Logo_Logo - Main.png'}
              alt="Serpely"
              className="h-8 w-auto"
            />
          </Link>
          <h1 className="font-display text-3xl font-black mb-2" style={{ color: 'var(--text)', letterSpacing: '-0.03em' }}>Welcome back</h1>
          <p className="text-sm font-medium" style={{ color: 'var(--text-soft)' }}>Sign in to your Serpely Command Center</p>
        </div>

        <div className="card-editorial p-7 sm:p-9 shadow-2xl">
          {new URLSearchParams(location.search).get('verified') === '1' && (
            <p className="text-sm font-medium rounded-lg px-4 py-2.5 mb-4" style={{ color: '#00754A', background: 'rgba(0,194,122,0.1)', border: '1px solid rgba(0,194,122,0.25)' }}>
              Email confirmed. Sign in to continue.
            </p>
          )}
          {new URLSearchParams(location.search).get('verified') === '0' && (
            <p className="text-sm font-medium rounded-lg px-4 py-2.5 mb-4" style={{ color: '#92400e', background: '#fffbeb', border: '1px solid #fde68a' }}>
              That confirmation link is invalid or has expired. Sign in and we&apos;ll send a new one.
            </p>
          )}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label htmlFor="login-email" className="block text-xs font-bold uppercase mb-1.5 font-mono" style={{ color: 'var(--text-soft)', letterSpacing: '0.06em' }}>Email</label>
              <input
                id="login-email"
                type="email" required autoFocus autoComplete="email"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@company.com"
                className="w-full input-editorial"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-bold uppercase font-mono" style={{ color: 'var(--text-soft)', letterSpacing: '0.06em' }}>Password</label>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'} required autoComplete="current-password"
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Your password"
                  className="w-full input-editorial pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-faint)] hover:text-[var(--text)] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p role="alert" className="text-sm font-medium rounded-lg px-4 py-2.5" style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>{error}</p>}

            <TurnstileWidget onToken={setTurnstileToken} />

            <button type="submit" disabled={loading} className="btn-accent-s justify-center py-3.5 text-sm font-bold mt-1 cursor-pointer w-full shadow-lg">
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t flex flex-col items-center gap-3" style={{ borderColor: 'hsl(var(--border))' }}>
            <p className="text-center text-sm font-medium" style={{ color: 'var(--text-soft)' }}>
              Don&apos;t have an account?{' '}
              <Link to="/register" className="link-accent-s">Create one free</Link>
            </p>
            <div className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--text-faint)' }}>
              <ShieldCheck className="w-3.5 h-3.5 text-[#00C27A]" />
              <span>256-bit TLS encrypted connection</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

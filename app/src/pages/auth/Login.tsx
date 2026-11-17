import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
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
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ background: 'var(--bg)' }}>
      <PageBackground variant="corona" />
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center mb-6">
            <img
              src={isDark ? '/Serpely Logo PNG/Serpely - Logo_Logo - White.png' : '/Serpely Logo PNG/Serpely - Logo_Logo - Main.png'}
              alt="Serpely"
              className="h-8 w-auto"
            />
          </Link>
          <h1 className="font-display text-3xl font-black mb-2" style={{ color: 'var(--text)', letterSpacing: '-0.03em' }}>Welcome back</h1>
          <p className="text-sm font-medium" style={{ color: 'var(--text-soft)' }}>Sign in to your Serpely account</p>
        </div>

        <div className="card p-8">
          {new URLSearchParams(location.search).get('verified') === '1' && (
            <p className="text-sm font-medium rounded-lg px-4 py-2.5 mb-4" style={{ color: '#065f46', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              Email confirmed. Sign in to continue.
            </p>
          )}
          {new URLSearchParams(location.search).get('verified') === '0' && (
            <p className="text-sm font-medium rounded-lg px-4 py-2.5 mb-4" style={{ color: '#92400e', background: '#fffbeb', border: '1px solid #fde68a' }}>
              That confirmation link is invalid or has expired. Sign in and we&apos;ll send a new one.
            </p>
          )}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label htmlFor="login-email" className="block text-xs font-bold uppercase mb-1.5" style={{ color: 'var(--text-soft)', letterSpacing: '0.06em' }}>Email</label>
              <input
                id="login-email"
                type="email" required autoFocus autoComplete="email"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full rounded-xl px-4 py-3 text-sm font-medium input-s"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-xs font-bold uppercase mb-1.5" style={{ color: 'var(--text-soft)', letterSpacing: '0.06em' }}>Password</label>
              <input
                id="login-password"
                type="password" required autoComplete="current-password"
                value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="Your password"
                className="w-full rounded-xl px-4 py-3 text-sm font-medium input-s"
              />
            </div>

            {error && <p role="alert" className="text-sm font-medium rounded-lg px-4 py-2.5" style={{ color: '#ef4444', background: '#fef2f2', border: '1px solid #fecaca' }}>{error}</p>}

            <TurnstileWidget onToken={setTurnstileToken} />

            <button type="submit" disabled={loading} className="btn-accent-s justify-center py-3 text-sm font-bold mt-1" style={{ width: '100%' }}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm font-medium mt-6" style={{ color: 'var(--text-soft)' }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" className="link-accent-s">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

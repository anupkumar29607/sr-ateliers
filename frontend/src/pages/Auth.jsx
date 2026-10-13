import React from 'react';
import { Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';

export default function Auth() {
  const { login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = location.pathname === '/admin/login';
  const [mode, setMode] = React.useState(
    isAdmin ? 'login' : location.pathname === '/signup' ? 'signup' : 'login'
  );
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  React.useEffect(() => {
    setMode(isAdmin ? 'login' : location.pathname === '/signup' ? 'signup' : 'login');
    setError('');
    setShowPassword(false);
  }, [isAdmin, location.pathname]);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;

    setError('');
    setBusy(true);
    const form = new FormData(event.currentTarget);

    const payload = {
      email: String(form.get('email') || '').trim(),
      password: String(form.get('password') || ''),
    };

    if (!isAdmin && mode === 'signup') {
      payload.name = String(form.get('name') || '').trim();
    }

    try {
      const data = await api(
        mode === 'login' ? '/api/auth/login' : '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );

      if (!data?.user) {
        throw new Error('The server response was incomplete. Please try again.');
      }

      if (isAdmin && data.user.role !== 'ADMIN') {
        throw new Error('This account does not have admin access.');
      }

      login(data);
      navigate(isAdmin ? '/admin' : location.state?.from || '/account', {
        replace: true,
      });
    } catch (submitError) {
      setError(
        submitError?.message ||
          'We could not complete your request. Please check your details and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const title = isAdmin
    ? 'Admin login'
    : mode === 'login'
      ? 'Welcome back.'
      : 'Create your account.';

  const description = isAdmin
    ? 'Authorized store administrators only.'
    : mode === 'login'
      ? 'Sign in to manage orders and saved styles.'
      : 'Join for faster checkout and wishlist access.';

  const submitLabel = busy
    ? isAdmin || mode === 'login'
      ? 'Signing in…'
      : 'Creating account…'
    : isAdmin
      ? 'Sign in as admin'
      : mode === 'login'
        ? 'Sign in'
        : 'Create account';

  return (
    <main className="auth container auth-editorial">
      <div className="auth-layout">
        <section className="auth-story">
          <span className="eyebrow">SR ATLIERS / YOUR ACCOUNT</span>
          <h1>
            {isAdmin ? (
              <>Store access<span>.</span></>
            ) : mode === 'login' ? (
              <>Good to have<br />you back<span>.</span></>
            ) : (
              <>Make it<br />personal<span>.</span></>
            )}
          </h1>
          <p>
            {isAdmin
              ? 'A secure space for the people behind the collection.'
              : 'Your orders, saved pieces, and next favourite — all in one place.'}
          </p>
          <div className="auth-story-note">
            <span className="auth-story-mark">SR</span>
            <div>
              <strong>Considered style.</strong>
              <span>Everyday expression.</span>
            </div>
          </div>
        </section>

        <section className="auth-card auth-card-editorial">
          <div className="auth-card-topline">
            <span className="eyebrow">{isAdmin ? 'ADMIN ACCESS' : mode === 'login' ? 'WELCOME BACK' : 'JOIN THE EDIT'}</span>
            <ShieldCheck size={18} />
          </div>

          <header className="auth-card-heading">
            <h2>{title}</h2>
            <p>{description}</p>
          </header>

          {error && (
            <div className="form-error auth-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form-editorial" onSubmit={submit}>
            {!isAdmin && mode === 'signup' && (
              <label className="auth-field">
                <span>Full name</span>
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your full name"
                  maxLength={100}
                  required
                />
              </label>
            )}

            <label className="auth-field">
              <span>Email address</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder={isAdmin ? 'Admin email address' : 'you@example.com'}
                maxLength={254}
                required
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-password-wrap">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'login' ? 'Enter your password' : 'At least 8 characters'}
                  minLength={8}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {!isAdmin && mode === 'signup' && (
                <small>Use at least 8 characters.</small>
              )}
            </label>

            <button className="btn primary full auth-submit" type="submit" disabled={busy}>
              <span>{submitLabel}</span>
              {!busy && <ArrowRight size={16} />}
            </button>
          </form>

          {!isAdmin && mode === 'login' && (
            <Link className="admin-login-link auth-admin-link" to="/admin/login">
              Admin login
            </Link>
          )}

          {!isAdmin && (
            <button
              className="switch auth-mode-switch"
              type="button"
              onClick={() => {
                setError('');
                setMode((current) => current === 'login' ? 'signup' : 'login');
                setShowPassword(false);
              }}
            >
              {mode === 'login'
                ? "New to SR Atliers? Create an account"
                : 'Already have an account? Sign in'}
            </button>
          )}

          {isAdmin && (
            <Link className="switch auth-mode-switch" to="/login">
              Customer login
            </Link>
          )}

          <p className="auth-privacy-note">
            <ShieldCheck size={14} />
            <span>Your account details are handled securely.</span>
          </p>
        </section>
      </div>
    </main>
  );
}

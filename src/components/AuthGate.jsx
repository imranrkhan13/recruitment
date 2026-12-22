import { useState } from 'react';
import {
  Lock, UserPlus, LogIn, AlertCircle, ArrowLeft, WifiOff, RefreshCw,
  Eye, EyeOff, ShieldCheck, KeyRound, CheckCircle2, PhoneCall,
} from 'lucide-react';
import { apiUrl } from '../store';
import { AriaMark } from './Landing';
import '../styles/Auth.css';

function GateLogo({ light = false }) {
  return (
    <span className={`gate-logo ${light ? 'light' : ''}`}>
      <AriaMark size={34} />
      <span className="gate-logo-text">
        <strong>Aria</strong>
        <small>AI Recruiter</small>
      </span>
    </span>
  );
}

/**
 * Sign-in / first-run owner setup screen. The app holds candidate
 * phone numbers and screening data, so everything behind this gate
 * requires the owner account.
 *
 * Modes:
 *  - setup   : first-run owner account creation
 *  - login   : existing owner signs in
 *  - offline : backend unreachable — friendly retry instead of a dead screen
 */
export default function AuthGate({ mode, setupMode, onAuthed, onBack, onRetry }) {
  const isSetup = mode === 'setup';
  const isOffline = mode === 'offline';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupCode, setSetupCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch(apiUrl(isSetup ? '/api/auth/setup' : '/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password, ...(isSetup ? { bootstrapSecret: setupCode } : {}) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Try again.');
        return;
      }
      onAuthed(data.email);
    } catch {
      setError('Could not reach the backend. Make sure the server is running (npm start), then try again.');
    } finally {
      setBusy(false);
    }
  };

  const retry = async () => {
    if (!onRetry) return;
    setRetrying(true);
    try {
      await onRetry();
    } finally {
      setRetrying(false);
    }
  };

  const setupLocked = isSetup && setupMode === 'locked';

  return (
    <div className="gate">
      <div className="gate-shell">
        {/* ── Brand / marketing side ── */}
        <aside className="gate-aside">
          <button className="gate-brand-btn" onClick={onBack} aria-label="Back to home">
            <GateLogo />
          </button>

          <div className="gate-aside-body">
            <span className="gate-eyebrow"><PhoneCall size={13} /> AI phone screening</span>
            <h2>First-round screens that run themselves — with you in control.</h2>
            <p>
              Aria calls every candidate, asks the same five structured questions and brings back a
              score, answers and full transcript. You make the final call.
            </p>

            <ul className="gate-points">
              <li><CheckCircle2 size={15} /> Live call status from queued to completed</li>
              <li><CheckCircle2 size={15} /> Safe demo mode when real calls are off</li>
              <li><CheckCircle2 size={15} /> Human-only shortlist and reject decisions</li>
            </ul>
          </div>

          <div className="gate-mini-call" aria-hidden="true">
            <span className="gate-mini-avatar">PS</span>
            <div className="gate-mini-text">
              <strong>Priya Sharma</strong>
              <span>Product Designer · screening in progress</span>
            </div>
            <span className="gate-mini-wave">
              {[8, 16, 11, 20, 13, 18, 9, 15].map((h, i) => (
                <i key={i} style={{ height: h, animationDelay: `${i * 0.1}s` }} />
              ))}
            </span>
            <PhoneCall size={15} />
          </div>

          <button className="gate-back" onClick={onBack}>
            <ArrowLeft size={14} /> Back to home
          </button>
        </aside>

        {/* ── Form side ── */}
        <section className="gate-main">
          <div className="gate-mobile-top">
            <button className="gate-brand-btn" onClick={onBack} aria-label="Back to home">
              <GateLogo />
            </button>
            <button className="gate-back gate-back-mobile" onClick={onBack}>
              <ArrowLeft size={14} /> Home
            </button>
          </div>

          <div className="gate-card">
            {isOffline ? (
              <div className="gate-state">
                <span className="gate-state-icon offline"><WifiOff size={22} /></span>
                <h1>Backend is offline</h1>
                <p>
                  The Aria API is not reachable right now. Start the server with{' '}
                  <code>npm start</code> in the project folder, then retry.
                </p>
                <button className="gate-btn primary" onClick={retry} disabled={retrying}>
                  <RefreshCw size={15} className={retrying ? 'spin' : ''} />
                  {retrying ? 'Checking…' : 'Retry connection'}
                </button>
                <button className="gate-btn ghost" onClick={onBack}>
                  <ArrowLeft size={14} /> Back to home
                </button>
              </div>
            ) : setupLocked ? (
              <div className="gate-state">
                <span className="gate-state-icon locked"><Lock size={22} /></span>
                <h1>Setup is locked</h1>
                <p>
                  This server requires a private setup secret before the first owner account can be created.
                  Set <code>BOOTSTRAP_SECRET</code> in the server environment and restart it.
                </p>
                <button className="gate-btn primary" onClick={onBack}>
                  <ArrowLeft size={14} /> Back to home
                </button>
              </div>
            ) : (
              <>
                <h1>{isSetup ? 'Create your owner account' : 'Welcome back'}</h1>
                <p className="gate-sub">
                  {isSetup
                    ? 'One owner account protects this workspace. Use a password of at least 12 characters.'
                    : 'Candidate details and screening results are private. Sign in to open your workspace.'}
                </p>

                <form onSubmit={submit} className="gate-form">
                  {error && (
                    <div className="gate-error" role="alert">
                      <AlertCircle size={15} /> <span>{error}</span>
                    </div>
                  )}

                  <div className="gate-field">
                    <label htmlFor="gate-email">Email</label>
                    <input
                      id="gate-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  {isSetup && (
                    <div className="gate-field">
                      <label htmlFor="gate-code">Setup code</label>
                      <input
                        id="gate-code"
                        type="password"
                        autoComplete="off"
                        placeholder="Code from your server terminal"
                        value={setupCode}
                        onChange={(e) => setSetupCode(e.target.value)}
                        required
                      />
                      {setupMode === 'local' ? (
                        <span className="gate-hint">
                          <KeyRound size={12} /> BOOTSTRAP_SECRET is not set, so this dev server generated a one-time
                          setup code. Look for <strong>“Local setup code”</strong> in the terminal where the backend is running.
                        </span>
                      ) : (
                        <span className="gate-hint">
                          <KeyRound size={12} /> The private code from your server setup — it proves this workspace is yours.
                        </span>
                      )}
                    </div>
                  )}

                  <div className="gate-field">
                    <label htmlFor="gate-password">Password</label>
                    <div className="gate-password">
                      <input
                        id="gate-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={isSetup ? 'new-password' : 'current-password'}
                        placeholder={isSetup ? 'At least 12 characters' : 'Your password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="gate-eye"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" className="gate-btn primary gate-submit" disabled={busy}>
                    {isSetup ? <UserPlus size={15} /> : <LogIn size={15} />}
                    {busy ? 'Please wait…' : isSetup ? 'Create account' : 'Sign in'}
                  </button>
                </form>

                <p className="gate-switch">
                  {isSetup
                    ? 'Already set up this workspace? Sign in from the server with your owner email.'
                    : 'First time here? Restart the server without an owner account to see the setup screen.'}
                </p>
              </>
            )}
          </div>

          <p className="gate-foot">
            <Lock size={11} /> Private workspace · records stay in your own storage · no candidate data is public
          </p>
          <p className="gate-foot gate-foot-sub">
            <ShieldCheck size={11} /> Salted password hashing · login throttling · HttpOnly session cookie
          </p>
        </section>
      </div>
    </div>
  );
}

import { useEffect } from 'react';
import {
  BarChart3, Users, UserPlus, WifiOff, FlaskConical, LogOut, Globe,
  RefreshCw, Lock,
} from 'lucide-react';
import { useStore, apiUrl, API_BASE } from './store';
import CandidateUpload from './components/CandidateUpload';
import CandidateList from './components/CandidateList';
import ScreeningResults from './components/ScreeningResults';
import AuthGate from './components/AuthGate';
import Landing from './components/Landing';
import './styles/App.css';

function App() {
  const {
    activeTab, setActiveTab, candidates, screeningResults,
    setScreeningResults, loadCandidates, importLegacyCandidates,
    backendStatus, callsMode, setBackend,
    authState, authEmail, setupMode, setAuth, checkAuth, completeAuth,
    logout, boot, screen, navigate, syncFromHash,
  } = useStore();

  // Boot: who am I, which screen should show, then health.
  useEffect(() => {
    boot();
    const onHash = () => syncFromHash();
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, [boot, syncFromHash]);

  // Data loading + polling once authenticated and in the workspace.
  useEffect(() => {
    if (authState !== 'authed' || screen !== 'app') return undefined;
    let isMounted = true;

    const loadScreenings = async () => {
      try {
        const response = await fetch(apiUrl('/api/screenings'), { credentials: 'same-origin' });
        if (response.status === 401) { if (isMounted) setAuth('login'); return; }
        if (!response.ok) { if (isMounted) setBackend('offline', null); return; }
        const data = await response.json();
        if (isMounted) setScreeningResults(data.results || []);
      } catch {
        if (isMounted) setBackend('offline', null);
      }
    };

    const load = async () => {
      await loadScreenings();
      if (!isMounted) return;
      try {
        await importLegacyCandidates();
        await loadCandidates();
        if (isMounted && backendStatus !== 'online') {
          setBackend('online', callsMode);
        }
      } catch (err) {
        if (err?.status === 401) { if (isMounted) setAuth('login'); return; }
        if (isMounted) setBackend('offline', null);
      }
    };
    load();

    const hasActiveCall = candidates.some(c => c.callInitiatedAt && !c.callStatus);
    const interval = window.setInterval(loadScreenings, hasActiveCall ? 6000 : 15000);
    return () => { isMounted = false; window.clearInterval(interval); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authState, screen, candidates.length, setScreeningResults, loadCandidates, importLegacyCandidates, setBackend, setAuth]);

  const onPrimary = () => {
    if (authState === 'authed') navigate('app');
    else navigate('auth');
  };

  // ── Public landing page ──
  if (screen === 'landing') {
    return (
      <Landing
        authed={authState === 'authed'}
        onPrimary={onPrimary}
        backendStatus={backendStatus}
        callsMode={callsMode}
      />
    );
  }

  // ── Auth gate (sign in / setup / offline) ──
  if (screen === 'auth' || authState !== 'authed') {
    if (authState === 'authed') {
      // Authenticated but on an auth link — show the workspace instead.
      navigate('app');
      return null;
    }
    const mode =
      authState === 'offline' || (backendStatus === 'offline' && authState === 'checking')
        ? 'offline'
        : authState === 'setup'
          ? 'setup'
          : authState === 'login'
            ? 'login'
            : backendStatus === 'offline'
              ? 'offline'
              : 'login';

    return (
      <AuthGate
        mode={mode}
        setupMode={setupMode}
        onAuthed={completeAuth}
        onBack={() => navigate('landing')}
        onRetry={async () => {
          try {
            await boot();
          } catch {
            /* boot handles offline state */
          }
        }}
      />
    );
  }

  const shortlistedCount = screeningResults.filter(r => r.decision === 'shortlisted').length;
  const pendingCount = candidates.filter(c => !screeningResults.find(
    r => r.candidateId === c.id || r.phoneNumber === c.phone
  )).length;

  const tabs = [
    { id: 'upload', label: 'Add', longLabel: 'Add Candidate', icon: UserPlus, count: null },
    { id: 'candidates', label: 'Candidates', icon: Users, count: candidates.length || null },
    { id: 'results', label: 'Results', icon: BarChart3, count: screeningResults.length || null },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">A</div>
          <div className="brand-text">
            <strong>Aria</strong>
            <span>AI Recruiter</span>
          </div>
        </div>

        <p className="nav-section-label">Navigation</p>
        <nav className="app-nav" aria-label="Main navigation">
          {tabs.map(({ id, label, longLabel, icon: Icon, count }) => (
            <button
              key={id}
              className={`nav-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={15} />
              <span className="nav-label-short">{label}</span>
              <span className="nav-label-long">{longLabel || label}</span>
              {count !== null && <span className="nav-badge">{count}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-divider" />

        <div className="sidebar-status">
          <span className={`status-dot ${backendStatus}`} />
          <p>
            {backendStatus === 'offline'
              ? 'Backend offline'
              : backendStatus === 'checking'
                ? 'Connecting to backend…'
                : callsMode === 'demo'
                  ? 'Backend connected · demo calls'
                  : 'Backend connected · live calls'}
          </p>
          <button className="btn btn-ghost btn-sm logout-btn" onClick={() => navigate('landing')}>
            <Globe size={12} /> Landing page
          </button>
          <button className="btn btn-ghost btn-sm logout-btn" onClick={logout} title={authEmail || 'Sign out'}>
            <LogOut size={12} /> Sign out
          </button>
          {authEmail && (
            <p className="sidebar-email" title={authEmail}>
              <Lock size={10} /> {authEmail}
            </p>
          )}
        </div>
      </aside>

      <main className="workspace">
        <header className="workspace-header">
          <div className="header-left">
            <p className="kicker">Recruiting workspace</p>
            <h1>Phone Screens</h1>
          </div>
          <div className="header-stats">
            <div className="stat-pill">
              <strong>{candidates.length}</strong>
              <span>Candidates</span>
            </div>
            <div className="stat-pill">
              <strong>{shortlistedCount}</strong>
              <span>Shortlisted</span>
            </div>
            <div className="stat-pill">
              <strong>{pendingCount}</strong>
              <span>Pending</span>
            </div>
          </div>
        </header>

        {backendStatus === 'offline' && (
          <div className="alert-banner error">
            <WifiOff size={15} />
            <span>
              API unreachable{API_BASE ? <> at <strong>{API_BASE}</strong></> : ''} — start the Express backend with{' '}
              <strong>npm start</strong>.
            </span>
            <button
              className="btn btn-secondary btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={async () => {
                try {
                  await checkAuth();
                  const health = await fetch(apiUrl('/health'));
                  const h = await health.json();
                  setBackend('online', h.callsMode || (h.demoMode ? 'demo' : 'live'));
                } catch {
                  setBackend('offline', null);
                }
              }}
            >
              <RefreshCw size={12} /> Retry
            </button>
          </div>
        )}

        {callsMode === 'demo' && backendStatus === 'online' && (
          <div className="alert-banner info">
            <FlaskConical size={15} />
            <span>Demo mode: calls are simulated and results are sample data. No real phone calls are placed.</span>
          </div>
        )}

        <section className="panel">
          {activeTab === 'upload' && <CandidateUpload />}
          {activeTab === 'candidates' && <CandidateList />}
          {activeTab === 'results' && <ScreeningResults />}
        </section>
      </main>
    </div>
  );
}

export default App;

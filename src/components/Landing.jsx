import { useEffect, useState } from 'react';
import {
  ArrowRight, Check, Menu, X, PhoneCall, ShieldCheck, Lock, FileText,
  Database, WifiOff, FlaskConical, Play, ChevronRight, UserCheck,
  PhoneOutgoing, MessageSquare, CheckCircle2, Circle,
} from 'lucide-react';
import '../styles/Landing.css';

const NAV_LINKS = [
  { id: 'product', label: 'Product' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'security', label: 'Security' },
  { id: 'works-everywhere', label: 'Setup' },
];

const QUESTIONS = [
  'Tell me about your background and recent work.',
  'What interests you about this role?',
  'Walk me through a recent project that shows your key skills.',
  'What is your notice period or earliest start date?',
  'What are your salary expectations?',
];

export function AriaMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className="aria-mark">
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <path d="M9.2 22.6 16 8.2l6.8 14.4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.9 18.5h8.2" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function AriaLogo({ light = false }) {
  return (
    <span className={`aria-logo ${light ? 'light' : ''}`}>
      <AriaMark size={30} />
      <span className="aria-logo-word">Aria</span>
    </span>
  );
}

function Ring({ score = 86, size = 76, dark = false }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const fill = (score / 100) * c;
  return (
    <div className="lp-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={dark ? 'rgba(255,255,255,.16)' : '#e3ece6'} strokeWidth="5" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={dark ? '#4ade80' : '#15803d'} strokeWidth="5"
          strokeDasharray={`${fill} ${c}`} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="lp-ring-num" style={{ fontSize: size * 0.27 }}>{score}</span>
    </div>
  );
}

function AppMockup() {
  return (
    <div className="lp-mock" aria-label="Aria workspace preview">
      <div className="lp-mock-bar">
        <span className="lp-mock-dots"><i /><i /><i /></span>
        <span className="lp-mock-url">aria / workspace</span>
        <span className="lp-mock-mode"><FlaskConical size={11} /> Demo mode</span>
      </div>

      <div className="lp-mock-body">
        <aside className="lp-mock-side">
          <div className="lp-mock-brand">
            <AriaMark size={22} />
            <span>Aria</span>
          </div>
          <div className="lp-mock-nav">
            <span><span className="lp-mock-nav-ic"><UserCheck size={12} /></span>Add candidate</span>
            <span className="active"><span className="lp-mock-nav-ic"><PhoneCall size={12} /></span>Candidates<b>3</b></span>
            <span><span className="lp-mock-nav-ic"><FileText size={12} /></span>Results<b>1</b></span>
          </div>
          <div className="lp-mock-side-foot">
            <span className="lp-mock-status"><i /> Backend connected</span>
          </div>
        </aside>

        <div className="lp-mock-main">
          <div className="lp-mock-head">
            <div>
              <span className="lp-mock-kicker">Workspace</span>
              <strong>Phone screens</strong>
            </div>
            <div className="lp-mock-stats">
              <span><b>3</b> Candidates</span>
              <span><b>1</b> Shortlisted</span>
              <span><b>1</b> In progress</span>
            </div>
          </div>

          <div className="lp-mock-table">
            <div className="lp-mock-tr lp-mock-th">
              <span>Candidate</span><span>Role</span><span>Status</span><span />
            </div>

            <div className="lp-mock-tr">
              <span className="lp-mock-person">
                <i className="lp-mock-av">PS</i>
                <span><b>Priya Sharma</b><em>+91 98765 43210</em></span>
              </span>
              <span>Product Designer</span>
              <span><i className="lp-chip pass"><CheckCircle2 size={10} /> 86 · AI pass</i></span>
              <span><i className="lp-chip decided">Shortlisted</i></span>
            </div>

            <div className="lp-mock-tr active">
              <span className="lp-mock-person">
                <i className="lp-mock-av alt">RV</i>
                <span><b>Rahul Verma</b><em>+91 91234 56780</em></span>
              </span>
              <span>Software Engineer</span>
              <span><i className="lp-chip live"><i className="lp-live-dot" /> In progress</i></span>
              <span className="lp-mock-chev"><ChevronRight size={13} /></span>
            </div>

            <div className="lp-mock-expand">
              <div className="lp-mock-call">
                <div className="lp-mock-call-top">
                  <span className="lp-mock-call-title"><PhoneOutgoing size={13} /> Screening call · Rahul Verma</span>
                  <span className="lp-mock-call-time">02:14</span>
                </div>
                <div className="lp-mock-wave">
                  {[9, 20, 12, 27, 16, 24, 11, 30, 15, 22, 10, 26, 14, 20, 9, 17, 12, 23, 10, 16].map((h, i) => (
                    <i key={i} style={{ height: h, animationDelay: `${i * 0.07}s` }} />
                  ))}
                </div>
                <div className="lp-mock-steps">
                  {['Queued', 'Ringing', 'In progress', 'Completed'].map((s, i) => (
                    <span key={s} className={i <= 2 ? 'done' : ''}>
                      <i>{i <= 2 ? <Check size={9} /> : i + 1}</i>{s}
                    </span>
                  ))}
                  <em>Question 3 of 5</em>
                </div>
              </div>
            </div>

            <div className="lp-mock-tr">
              <span className="lp-mock-person">
                <i className="lp-mock-av warm">MN</i>
                <span><b>Meera Nair</b><em>+91 99876 12345</em></span>
              </span>
              <span>Marketing Manager</span>
              <span><i className="lp-chip pending"><Circle size={8} /> Pending</i></span>
              <span />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LiveScreenPanel() {
  return (
    <div className="lp-panel">
      <div className="lp-panel-head">
        <span className="lp-panel-title"><PhoneCall size={13} /> Live screen</span>
        <span className="lp-panel-meta">Question 3 of 5 · Role-specific</span>
      </div>
      <div className="lp-panel-body">
        <div className="lp-quote">
          <span>Aria</span>
          <p>Can you walk me through a recent project that shows your key skills for this role?</p>
        </div>
        <div className="lp-answer">
          <span>Rahul</span>
          <p>I led the migration of our billing service to an event-driven pipeline. I split the rollout into stages, added replay tooling, and cut failed payments by 18%.</p>
        </div>
        <div className="lp-panel-steps">
          {['Background', 'Motivation', 'Role-specific', 'Availability', 'Salary'].map((q, i) => (
            <span key={q} className={i < 3 ? 'done' : ''}>
              <i>{i < 3 ? <Check size={9} /> : i + 1}</i>{q}
            </span>
          ))}
        </div>
      </div>
      <div className="lp-panel-foot">
        <span><i className="lp-live-dot" /> Call in progress</span>
        <span>02:14</span>
      </div>
    </div>
  );
}

function ResultPanel() {
  return (
    <div className="lp-panel">
      <div className="lp-panel-head">
        <span className="lp-panel-title"><FileText size={13} /> Screening result</span>
        <span className="lp-panel-meta">Sample data · demo call</span>
      </div>
      <div className="lp-panel-body">
        <div className="lp-result-top">
          <Ring score={86} />
          <div>
            <span className="lp-label">Overall score</span>
            <strong>Strong first-round signal</strong>
            <span className="lp-chip pass"><CheckCircle2 size={10} /> AI suggestion: PASS</span>
          </div>
        </div>
        <div className="lp-bars">
          {[['Background', 84], ['Motivation', 82], ['Role-specific', 90], ['Availability', 85], ['Salary', 78]].map(([l, n]) => (
            <div key={l} className="lp-bar">
              <span>{l}</span>
              <div><i style={{ width: `${n}%` }} /></div>
              <b>{n}</b>
            </div>
          ))}
        </div>
        <div className="lp-result-notes">
          <div><span className="lp-label">Strengths</span><p>Clear ownership of a complex migration and measurable impact on payment reliability.</p></div>
          <div><span className="lp-label">Risks</span><p>Salary expectation is near the top of the band. Confirm in the next round.</p></div>
        </div>
        <div className="lp-result-decide">
          <span className="lp-label">Your decision</span>
          <span className="lp-mini-btn green"><Check size={11} /> Shortlist</span>
          <span className="lp-mini-btn outline"><X size={11} /> Reject</span>
        </div>
      </div>
    </div>
  );
}

function TranscriptPanel() {
  return (
    <div className="lp-panel">
      <div className="lp-panel-head">
        <span className="lp-panel-title"><MessageSquare size={13} /> Transcript</span>
        <span className="lp-panel-meta">Full call · saved with result</span>
      </div>
      <div className="lp-panel-body lp-transcript">
        <div className="lp-turn aria">
          <span>Aria</span>
          <p>What is your notice period or earliest start date?</p>
        </div>
        <div className="lp-turn cand">
          <span>Priya</span>
          <p>I would need about four weeks to wrap up current commitments, but I can be flexible for the right role.</p>
        </div>
        <div className="lp-turn aria">
          <span>Aria</span>
          <p>And what are your salary expectations for this position?</p>
        </div>
        <div className="lp-turn cand">
          <span>Priya</span>
          <p>Based on my experience and the market, I am looking for a competitive package, but I am open to discussing the full range.</p>
        </div>
        <div className="lp-turn aria">
          <span>Aria</span>
          <p>Thanks so much, Priya. Our team will review your answers and follow up soon.</p>
        </div>
      </div>
    </div>
  );
}

export default function Landing({ authed, onPrimary, backendStatus, callsMode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cta = authed ? 'Open workspace' : 'Get started';

  return (
    <div className="landing">
      <header className={`lp-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="lp-wrap lp-nav-row">
          <button className="lp-logo-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Aria home">
            <AriaLogo />
          </button>

          <nav className="lp-links" aria-label="Main">
            {NAV_LINKS.map((l) => (
              <a key={l.id} href={`#${l.id}`} onClick={(e) => { e.preventDefault(); scrollTo(l.id); }}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="lp-nav-right">
            {authed ? (
              <button className="lp-btn lp-btn-dark lp-btn-sm" onClick={onPrimary}>
                Open workspace <ArrowRight size={14} />
              </button>
            ) : (
              <>
                <button className="lp-link-btn" onClick={onPrimary}>Sign in</button>
                <button className="lp-btn lp-btn-dark lp-btn-sm" onClick={onPrimary}>
                  Get started <ArrowRight size={14} />
                </button>
              </>
            )}
          </div>

          <button
            className="lp-burger"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="lp-mobile">
            {NAV_LINKS.map((l) => (
              <a key={l.id} href={`#${l.id}`} onClick={(e) => { e.preventDefault(); scrollTo(l.id); }}>{l.label}</a>
            ))}
            <div className="lp-mobile-btns">
              {!authed && <button className="lp-btn lp-btn-line" onClick={() => { setMenuOpen(false); onPrimary(); }}>Sign in</button>}
              <button className="lp-btn lp-btn-dark" onClick={() => { setMenuOpen(false); onPrimary(); }}>
                {cta} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ── Hero ── */}
        <section className="lp-hero">
          <div className="lp-wrap">
            <div className="lp-hero-copy">
              <a className="lp-announce" href="#product" onClick={(e) => { e.preventDefault(); scrollTo('product'); }}>
                <span className="lp-announce-dot" />
                AI phone screening for first-round hiring
                <ChevronRight size={13} />
              </a>
              <h1>First-round phone screens,<br />run by Aria.</h1>
              <p className="lp-hero-sub">
                Aria calls every candidate, asks the same five structured questions, and returns a
                scored transcript. Your team reviews the result and decides who moves forward.
              </p>
              <div className="lp-hero-actions">
                <button className="lp-btn lp-btn-dark lp-btn-lg" onClick={onPrimary}>
                  {cta} <ArrowRight size={16} />
                </button>
                <button className="lp-btn lp-btn-line lp-btn-lg" onClick={() => scrollTo('how-it-works')}>
                  <Play size={14} /> See how it works
                </button>
              </div>
              <p className="lp-hero-note">
                Demo mode works with no keys. Real calls stay off until you enable them.
              </p>
            </div>

            <div className="lp-hero-shot">
              <AppMockup />
            </div>
          </div>
        </section>

        {/* ── Product / steps ── */}
        <section className="lp-section lp-section-tight" id="product">
          <div className="lp-wrap">
            <div className="lp-steps">
              {[
                { n: '01', t: 'Add a candidate', d: 'Name, phone number and role. Aria formats the number and prepares the call context.' },
                { n: '02', t: 'Aria runs the screen', d: 'Bolna Voice AI places the call and asks five consistent questions, with one adapted to the role.' },
                { n: '03', t: 'Review and decide', d: 'Score, answers, strengths, risks and the full transcript land in your workspace. You shortlist or reject.' },
              ].map((s) => (
                <div className="lp-step" key={s.n}>
                  <span className="lp-step-n">{s.n}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Feature rows ── */}
        <section className="lp-section" id="how-it-works">
          <div className="lp-wrap lp-feature-rows">
            <div className="lp-feature-row">
              <div className="lp-feature-copy">
                <span className="lp-kicker">The screen</span>
                <h2>Five questions. Same bar for every candidate.</h2>
                <p>
                  Every candidate gets the same first-round structure, so answers are easy to compare.
                  One question adapts to the role: engineering, sales, marketing or operations.
                </p>
                <ol className="lp-qlist">
                  {QUESTIONS.map((q, i) => (
                    <li key={q}><span>0{i + 1}</span>{q}</li>
                  ))}
                </ol>
              </div>
              <div className="lp-feature-visual">
                <LiveScreenPanel />
              </div>
            </div>

            <div className="lp-feature-row reverse">
              <div className="lp-feature-visual">
                <ResultPanel />
              </div>
              <div className="lp-feature-copy">
                <span className="lp-kicker">The result</span>
                <h2>Everything you need to make the call.</h2>
                <p>
                  Aria scores each answer and writes a short summary of strengths and risks.
                  The result is saved with the candidate, and the AI recommendation is clearly
                  marked as a suggestion.
                </p>
                <ul className="lp-checks">
                  <li><Check size={15} /> Overall 0–100 score and per-question breakdown</li>
                  <li><Check size={15} /> Answers, notes, strengths and risks</li>
                  <li><Check size={15} /> Shortlist or reject as an explicit recruiter action</li>
                </ul>
              </div>
            </div>

            <div className="lp-feature-row">
              <div className="lp-feature-copy">
                <span className="lp-kicker">The transcript</span>
                <h2>A full record of every conversation.</h2>
                <p>
                  Read exactly what was asked and how the candidate answered. Transcripts are
                  speaker-labelled and saved alongside the score, so decisions are easy to review
                  later. Demo results are labelled as sample data.
                </p>
                <div className="lp-inline-status">
                  <span><i className={`lp-st-dot ${backendStatus === 'online' ? 'on' : ''}`} /> Backend {backendStatus === 'online' ? 'connected' : backendStatus === 'offline' ? 'offline' : 'checking'}</span>
                  <span><PhoneCall size={13} /> {callsMode === 'live' ? 'Live calling enabled' : 'Demo mode'}</span>
                </div>
              </div>
              <div className="lp-feature-visual">
                <TranscriptPanel />
              </div>
            </div>
          </div>
        </section>

        {/* ── Security / decision band ── */}
        <section className="lp-band" id="security">
          <div className="lp-wrap">
            <div className="lp-band-head">
              <span className="lp-kicker light">Control</span>
              <h2>Aria recommends. You decide.</h2>
              <p>
                Screening calls touch personal data and real candidates. The workspace is built
                so nothing irreversible happens without a recruiter.
              </p>
            </div>
            <div className="lp-band-grid">
              <div>
                <span className="lp-band-ic"><UserCheck size={17} /></span>
                <h3>Human decision gate</h3>
                <p>Shortlist and reject are always explicit actions. The AI score never moves a candidate on its own.</p>
              </div>
              <div>
                <span className="lp-band-ic"><ShieldCheck size={17} /></span>
                <h3>Published results stay fixed</h3>
                <p>If a changed result payload arrives later, it waits for your review instead of overwriting the record.</p>
              </div>
              <div>
                <span className="lp-band-ic"><Lock size={17} /></span>
                <h3>Owner-only workspace</h3>
                <p>One owner account protects candidates, results and decisions. Public visitors only see this page.</p>
              </div>
              <div>
                <span className="lp-band-ic"><PhoneCall size={17} /></span>
                <h3>Real calls are opt-in</h3>
                <p>Live dialing needs <code>ALLOW_REAL_CALLS=true</code>, Bolna credentials, and the number on an allowlist.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Works everywhere ── */}
        <section className="lp-section" id="works-everywhere">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <span className="lp-kicker">Setup</span>
              <h2>Start in demo mode. Connect Bolna when you are ready.</h2>
              <p>Nothing external is required to run the full flow. Each integration has a safe fallback.</p>
            </div>
            <div className="lp-env-grid">
              <div className="lp-env">
                <span className="lp-env-tag"><FlaskConical size={13} /> Calls</span>
                <h3>Demo mode by default</h3>
                <p>Without live calling enabled, Aria simulates the call timeline and saves a clearly-labelled sample result. No phone rings and no credits are spent.</p>
              </div>
              <div className="lp-env">
                <span className="lp-env-tag"><Database size={13} /> Storage</span>
                <h3>Postgres or local file</h3>
                <p>Use <code>DATABASE_URL</code> in production. Locally, data is stored in <code>aria-data.json</code>; an unreachable database falls back to the file.</p>
              </div>
              <div className="lp-env">
                <span className="lp-env-tag"><WifiOff size={13} /> Auth</span>
                <h3>Setup works locally</h3>
                <p>Without <code>BOOTSTRAP_SECRET</code>, local dev prints a one-time setup code in the terminal. Production stays locked until the secret is set.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="lp-cta">
          <div className="lp-wrap">
            <div className="lp-cta-box">
              <div>
                <h2>Start with your next candidate.</h2>
                <p>Add a candidate and watch a full screen run end to end in demo mode, or connect your Bolna agent for live calls.</p>
              </div>
              <div className="lp-cta-actions">
                <button className="lp-btn lp-btn-white lp-btn-lg" onClick={onPrimary}>
                  {cta} <ArrowRight size={16} />
                </button>
                <button className="lp-btn lp-btn-ghost-light lp-btn-lg" onClick={() => scrollTo('how-it-works')}>
                  How it works
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap">
          <div className="lp-footer-top">
            <div className="lp-footer-brand">
              <AriaLogo />
              <p>AI phone screening for the first round of hiring. Structured, reviewable and always under human control.</p>
            </div>
            <div className="lp-footer-cols">
              <div>
                <strong>Product</strong>
                <a href="#product" onClick={(e) => { e.preventDefault(); scrollTo('product'); }}>Overview</a>
                <a href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollTo('how-it-works'); }}>How it works</a>
                <a href="#works-everywhere" onClick={(e) => { e.preventDefault(); scrollTo('works-everywhere'); }}>Setup</a>
              </div>
              <div>
                <strong>Trust</strong>
                <a href="#security" onClick={(e) => { e.preventDefault(); scrollTo('security'); }}>Security</a>
                <a href="#security" onClick={(e) => { e.preventDefault(); scrollTo('security'); }}>Decision model</a>
              </div>
              <div>
                <strong>Workspace</strong>
                <button className="lp-footer-link" onClick={onPrimary}>{authed ? 'Open workspace' : 'Sign in'}</button>
                <span className="lp-footer-muted">Private · owner account</span>
              </div>
            </div>
          </div>
          <div className="lp-footer-bottom">
            <span>© {new Date().getFullYear()} Aria AI Recruiter</span>
            <span>No candidate data is shown on this page.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

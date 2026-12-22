import { create } from 'zustand';

// Same-origin by default (the backend serves the built frontend).
// Set VITE_API_URL only when the API lives on a different origin.
export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const apiUrl = (path) => `${API_BASE}${path}`;

async function request(path, options = {}) {
  const res = await fetch(apiUrl(path), {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.details = data.details;
    err.status = res.status;
    throw err;
  }
  return data;
}

// Lightweight hash routing so the landing page, sign-in screen and workspace
// are linkable and the browser back/forward buttons work.
const rawHash = () => {
  if (typeof window === 'undefined') return '';
  return (window.location.hash || '').replace(/^#\/?/, '').toLowerCase();
};

const screenFromHash = () => {
  const h = rawHash();
  if (h === 'app') return 'app';
  if (h === 'login' || h === 'setup') return 'auth';
  if (h === 'home' || h === 'landing') return 'landing';
  return null;
};

const hashForScreen = (screen) =>
  screen === 'app' ? '#/app' : screen === 'auth' ? '#/login' : '#/home';

export const useStore = create((set, get) => ({
  candidates: [],
  screeningResults: [],
  isLoading: false,
  activeTab: 'upload',
  backendStatus: 'checking',
  callsMode: null,
  authState: 'checking', // 'checking' | 'setup' | 'login' | 'authed' | 'offline'
  authEmail: null,
  setupMode: null, // 'env' | 'local' | 'locked' | null
  screen: 'landing', // 'landing' | 'auth' | 'app'

  setAuth: (authState, authEmail = null) => set({ authState, authEmail }),

  navigate: (screen) => {
    const target = ['landing', 'auth', 'app'].includes(screen) ? screen : 'landing';
    if (typeof window !== 'undefined') {
      const hash = hashForScreen(target);
      if (window.location.hash !== hash) {
        try {
          window.history.pushState(null, '', hash);
        } catch {
          window.location.hash = hash;
        }
      }
    }
    set({ screen: target });
  },

  syncFromHash: () => {
    const { authState, screen } = get();
    let next = screenFromHash() || 'landing';
    if (next === 'app' && authState !== 'authed') next = 'auth';
    if (next === 'auth' && authState === 'authed') next = 'app';
    if (next !== screen) set({ screen: next });
  },

  completeAuth: (email) => {
    set({ authState: 'authed', authEmail: email || get().authEmail, setupMode: null });
    get().navigate('app');
  },

  checkAuth: async () => {
    try {
      const data = await request('/api/auth/me');
      set({ setupMode: data.setupMode || null });
      if (data.setupRequired) set({ authState: 'setup', authEmail: null });
      else if (data.authenticated) set({ authState: 'authed', authEmail: data.email });
      else set({ authState: 'login', authEmail: null });
      return get().authState;
    } catch {
      // Backend unreachable: the landing page stays usable and the auth screen
      // shows a friendly offline state with a retry button.
      set({ authState: 'offline', authEmail: null });
      throw new Error('offline');
    }
  },

  boot: async () => {
    set({ backendStatus: 'checking' });
    try {
      await get().checkAuth();
      const health = await fetch(apiUrl('/health'), { credentials: 'same-origin' });
      if (!health.ok) throw new Error('unhealthy');
      const h = await health.json();
      set({ backendStatus: 'online', callsMode: h.callsMode || (h.demoMode ? 'demo' : 'live') });
    } catch {
      set({ backendStatus: 'offline', callsMode: null });
    }

    const state = get();
    const hashScreen = screenFromHash();
    const h = rawHash();
    let target;
    if (state.authState === 'authed') {
      // Signed-in users go straight to the workspace unless they explicitly
      // opened the home page or a login link.
      target = hashScreen === 'landing' ? 'landing' : 'app';
    } else if (state.authState === 'offline') {
      target = h === 'app' ? 'auth' : 'landing';
    } else {
      target = hashScreen === 'app' || hashScreen === 'auth' ? 'auth' : 'landing';
    }
    set({ screen: target });
  },

  logout: async () => {
    try {
      await request('/api/auth/logout', { method: 'POST', body: '{}' });
    } catch {
      // Even if the backend is unreachable, clear the local session view.
    } finally {
      set({
        authState: 'login',
        authEmail: null,
        candidates: [],
        screeningResults: [],
        activeTab: 'upload',
        screen: 'landing',
      });
      if (typeof window !== 'undefined') {
        try {
          window.history.pushState(null, '', '#/');
        } catch {
          /* ignore */
        }
      }
    }
  },

  setBackend: (backendStatus, callsMode) => set({ backendStatus, callsMode }),

  loadCandidates: async () => {
    const data = await request('/api/candidates');
    set({ candidates: data.candidates || [] });
  },

  addCandidate: async (candidate) => {
    const data = await request('/api/candidates', {
      method: 'POST',
      body: JSON.stringify(candidate),
    });
    set((state) => {
      const exists = state.candidates.some((c) => c.id === data.candidate.id);
      return {
        candidates: exists
          ? state.candidates.map((c) => (c.id === data.candidate.id ? data.candidate : c))
          : [...state.candidates, data.candidate],
        activeTab: 'candidates',
      };
    });
    return data.candidate;
  },

  updateCandidate: async (id, updates) => {
    // Optimistic local update so the UI feels instant during polling.
    set((state) => ({
      candidates: state.candidates.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    try {
      await request(`/api/candidates/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    } catch {
      // Candidate may not exist on the server yet; the next load reconciles.
    }
  },

  removeCandidate: async (id) => {
    set((state) => ({ candidates: state.candidates.filter((c) => c.id !== id) }));
    await request(`/api/candidates/${id}`, { method: 'DELETE' }).catch(() => {});
  },

  addScreeningResult: (result) =>
    set((state) => ({
      screeningResults: [...state.screeningResults, result],
    })),

  setScreeningResults: (screeningResults) => set({ screeningResults }),

  decideScreening: async (id, decision) => {
    const data = await request(`/api/screenings/${id}/decision`, {
      method: 'PATCH',
      body: JSON.stringify({ decision }),
    });
    set((state) => ({
      screeningResults: state.screeningResults.map((r) => (r.id === id ? data.result : r)),
    }));
    return data.result;
  },

  reviewScreeningUpdate: async (id, action) => {
    const data = await request(`/api/screenings/${id}/review-update`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
    set((state) => ({
      screeningResults: state.screeningResults.map((r) => (r.id === id ? data.result : r)),
    }));
    return data.result;
  },

  // One-time import of candidates saved in this browser's localStorage
  // by older versions of the app. Server upsert by id makes it safe to
  // repeat; the local copy is cleared only after the server confirms.
  importLegacyCandidates: async () => {
    let legacy;
    try {
      legacy = JSON.parse(localStorage.getItem('aria:candidates') || '[]');
    } catch {
      return;
    }
    if (!legacy.length) return;
    for (const c of legacy) {
      try {
        await request('/api/candidates', {
          method: 'POST',
          body: JSON.stringify({
            id: c.id,
            name: c.name,
            email: c.email,
            phone: c.phone,
            role: c.role,
            company: c.company,
          }),
        });
      } catch {
        return; // server unreachable - keep local copy, retry next load
      }
    }
    localStorage.removeItem('aria:candidates');
    await get().loadCandidates();
  },

  setLoading: (isLoading) => set({ isLoading }),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));

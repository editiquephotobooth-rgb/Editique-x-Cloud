import { useCallback, useEffect, useState } from 'react';
import { API_BASE } from './api.js';

const KEY = 'editique-staff-token';
const abs = (u) => (!u ? '' : u.startsWith('http') ? u : API_BASE + u);
const when = (iso) => (iso ? new Date(iso).toLocaleString() : 'none');

const readToken = () => {
  try {
    return sessionStorage.getItem(KEY) || '';
  } catch {
    return '';
  }
};
const saveToken = (t) => {
  try {
    if (t) sessionStorage.setItem(KEY, t);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
};

async function call(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`${API_BASE}/api/staff${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw Object.assign(new Error('Cannot reach the server. Try again in a moment.'), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status });
  return data;
}

export default function Staff() {
  const [token, setToken] = useState(readToken);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [strips, setStrips] = useState(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const signOut = useCallback((msg = '') => {
    saveToken('');
    setToken('');
    setStrips(null);
    setError(msg);
  }, []);

  const fail = useCallback(
    (err) => {
      if (err.status === 401) signOut('Session expired. Please sign in again.');
      else setError(err.message);
    },
    [signOut]
  );

  const load = useCallback(
    async (t) => {
      try {
        const d = await call('/strips/', { token: t });
        setStrips(d.strips);
        setTotal(d.total);
        setError('');
      } catch (err) {
        fail(err);
      }
    },
    [fail]
  );

  useEffect(() => {
    if (token) load(token);
  }, [token, load]);

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const d = await call('/login/', { method: 'POST', body: { password } });
      saveToken(d.token);
      setPassword('');
      setShowPw(false);
      setToken(d.token);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete strip #${s.id}? This cannot be undone.`)) return;
    try {
      await call(`/strips/${s.id}/delete/`, { method: 'POST', token });
      setStrips((list) => list.filter((x) => x.id !== s.id));
      setTotal((n) => Math.max(0, n - 1));
    } catch (err) {
      fail(err);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#f6f6f6]">
        <form onSubmit={login} className="w-full max-w-sm bg-white border-2 border-[#151515] rounded-2xl p-6 flex flex-col gap-3">
          <h1 className="title-box text-xl text-center">STAFF</h1>
          <div style={{ position: 'relative' }}>
            <input
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete="current-password"
              autoFocus
              className="border-2 border-[#151515] rounded-lg px-3 py-2"
              style={{ width: '100%', paddingRight: '4.5rem', boxSizing: 'border-box' }}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                textDecoration: 'underline',
                fontSize: '0.875rem',
              }}
            >
              {showPw ? 'Hide' : 'Show'}
            </button>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button className="btn" disabled={busy || !password}>
            {busy ? 'Checking...' : 'Sign in'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f6f6] p-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h1 className="title-box text-xl">STAFF · {total} strips</h1>
          <div className="flex gap-2">
            <button className="btn" onClick={() => load(token)}>Refresh</button>
            <button className="btn" onClick={() => signOut()}>Sign out</button>
          </div>
        </div>
        {error && <p className="text-red-600 mb-3">{error}</p>}
        {!strips && !error && <p>Loading...</p>}
        {strips && strips.length === 0 && <p>No strips saved.</p>}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {strips?.map((s) => (
            <div key={s.id} className="bg-white border-2 border-[#151515] rounded-xl p-2 flex flex-col gap-2">
              {s.url ? (
                <img src={abs(s.url)} alt={`Strip ${s.id}`} loading="lazy" className="w-full block" />
              ) : (
                <div className="text-sm opacity-60 p-6 text-center">No file</div>
              )}
              <div className="text-xs leading-tight">
                <div>#{s.id}{s.expired ? ' · expired' : ''}</div>
                <div>Made: {when(s.created_at)}</div>
                <div>Expires: {when(s.expires_at)}</div>
              </div>
              <div className="flex gap-2">
                {s.url && (
                  <a className="btn text-sm flex-1 text-center" href={abs(s.url)} target="_blank" rel="noreferrer">
                    Open
                  </a>
                )}
                <button className="btn text-sm flex-1" onClick={() => remove(s)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
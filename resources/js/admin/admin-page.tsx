import { useEffect, useState, type FormEvent } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { createAdminClient } from '../lib/supabase';
import AdminEntries from './entries/admin-entries';

type AccessState = 'loading' | 'unconfigured' | 'anonymous' | 'owner' | 'denied';

export default function AdminPage() {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [access, setAccess] = useState<AccessState>('loading');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = createAdminClient();
    if (!supabase) {
      setAccess('unconfigured');
      return;
    }

    setClient(supabase);
    let active = true;
    const resolveAccess = async (candidate: User | null) => {
      if (!active) return;
      if (!candidate) {
        setUser(null);
        setAccess('anonymous');
        return;
      }

      setUser(candidate);
      if (candidate.app_metadata?.role !== 'owner') {
        setAccess('denied');
        return;
      }

      const { data, error: accessError } = await supabase.rpc('is_content_owner');
      if (!active) return;
      setAccess(!accessError && data === true ? 'owner' : 'denied');
    };

    void supabase.auth.getSession().then(({ data }) => resolveAccess(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      queueMicrotask(() => void resolveAccess(session?.user ?? null));
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) return;
    setBusy(true);
    setError('');
    const { data, error: signInError } = await client.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (signInError) {
      setError('Sign-in failed. Check your email and password, then try again.');
      return;
    }
    setPassword('');
    setUser(data.user);
    if (data.user.app_metadata?.role !== 'owner') {
      setAccess('denied');
      return;
    }
    const { data: isOwner, error: accessError } = await client.rpc('is_content_owner');
    setAccess(!accessError && isOwner === true ? 'owner' : 'denied');
  }

  async function signOut() {
    if (!client) return;
    await client.auth.signOut();
    setUser(null);
    setAccess('anonymous');
    setError('');
  }

  return (
    <section className="admin-page" aria-labelledby="admin-title">
      <header className="admin-topbar">
        <a className="admin-brand" href="/" aria-label="Aporia home"><span className="admin-brand__mark">Α</span><span>APORIA <small>STUDIO</small></span></a>
        <div className="admin-topbar__right">
          {access === 'owner' && <><p className="admin-signed-in">Signed in as {user?.email}.</p><button type="button" className="admin-sign-out" onClick={signOut}>Sign out</button></>}
          <a className="admin-view-site" href="/">View site <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      {access !== 'owner' && <div className="admin-login-heading"><p>APORIA STUDIO</p><h1 id="admin-title">Your editorial workspace.</h1><span>A quiet place to manage the library.</span></div>}
      {access === 'owner' && <h1 id="admin-title" className="visually-hidden">Content administration</h1>}

      {access === 'loading' && <p role="status">Checking your session…</p>}
      {access === 'unconfigured' && (
        <p role="status">Admin sign-in is not configured for this build.</p>
      )}
      {access === 'anonymous' && (
        <form className="admin-sign-in" onSubmit={signIn}>
          <h2>Owner sign in</h2>
          <label htmlFor="admin-email">Email address</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.currentTarget.value)}
          />
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
          />
          {error && <p role="alert">{error}</p>}
          <button className="button-link" type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      )}
      {access === 'denied' && (
        <div className="admin-access-denied" role="alert">
          <p>Owner access is required to manage content.</p>
          <button type="button" onClick={signOut}>Sign out</button>
        </div>
      )}
      {access === 'owner' && (
        <div className="admin-dashboard">
          {client && <AdminEntries client={client} />}
        </div>
      )}
    </section>
  );
}

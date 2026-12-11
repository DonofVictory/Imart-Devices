'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { fieldClass, focusRing, ink, linkButton, muted, primaryPill } from './AdminUI';

const SignOutContext = createContext<() => Promise<void>>(async () => {});

/** Signs the admin out and returns to the sign-in screen. */
export const useAdminSignOut = () => useContext(SignOutContext);

/**
 * Asks the database whether the signed-in user is an admin. This only decides
 * what to show: the database rules in supabase/admin-security.sql are what
 * actually stop anyone else from changing data.
 */
async function checkAdmin(): Promise<string | null> {
  const { data, error } = await supabase.rpc('is_admin');
  if (error) {
    return error.code === 'PGRST202'
      ? "The security script hasn't been run in Supabase yet."
      : "Couldn't check your access. Try again in a moment.";
  }
  return data === true ? null : "This account isn't an admin.";
}

export function AdminGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<'checking' | 'signed-out' | 'ready'>('checking');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured()) {
      setError("The database isn't set up.");
      setState('signed-out');
      return;
    }

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const problem = data.session ? await checkAdmin() : '';
        if (!active) return;
        if (data.session && problem === null) {
          setState('ready');
        } else {
          if (problem) setError(problem);
          setState('signed-out');
        }
      } catch {
        if (!active) return;
        setError("Couldn't reach the server. Check your connection.");
        setState('signed-out');
      }
    })();

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setState('signed-out');
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut({ scope: 'local' });
    setState('signed-out');
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
      });
      if (signInError) {
        setError(
          signInError.status === 429
            ? 'Too many attempts. Wait a few minutes and try again.'
            : signInError.code === 'invalid_credentials'
              ? 'Incorrect email or password.'
              : "Couldn't sign in. Try again."
        );
        return;
      }
      const problem = await checkAdmin();
      if (problem) {
        await supabase.auth.signOut({ scope: 'local' });
        setError(problem);
        return;
      }
      setState('ready');
    } catch {
      setError("Couldn't reach the server. Check your connection.");
    } finally {
      setBusy(false);
    }
  };

  if (state === 'ready') return <SignOutContext.Provider value={signOut}>{children}</SignOutContext.Provider>;

  return (
    <div className="apple-type min-h-screen w-full bg-white dark:bg-black flex flex-col items-center justify-center px-4 py-12">
      {state === 'checking' ? (
        <p className={`text-[15px] ${muted}`} role="status">
          Checking your access…
        </p>
      ) : (
        <div className="w-full max-w-[340px] text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F5F7] dark:bg-[#1D1D1F]">
            <Lock className={`h-5 w-5 ${ink}`} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h1 className={`mt-5 text-[28px] font-semibold tracking-[-0.015em] ${ink}`}>Sign in</h1>
          <p className={`mt-1 text-[15px] ${muted}`}>iMart Devices admin</p>

          <form onSubmit={handleSubmit} className="mt-7 grid gap-3">
            <label htmlFor="admin-email" className="sr-only">Email</label>
            <input id="admin-email" name="email" type="email" required autoComplete="username" placeholder="Email" className={fieldClass} />
            <label htmlFor="admin-password" className="sr-only">Password</label>
            <input id="admin-password" name="password" type="password" required autoComplete="current-password" placeholder="Password" className={fieldClass} />
            <p role="alert" className="min-h-[20px] text-[14px] text-[#D70015] dark:text-[#FF6961]">{error}</p>
            <button type="submit" disabled={busy} className={`${primaryPill} w-full`}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <Link href="/" className={`mt-6 inline-block ${linkButton} ${focusRing}`}>
            Back to the store
          </Link>
        </div>
      )}
    </div>
  );
}

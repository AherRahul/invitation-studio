'use client';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { api, goTo, safeNext, syncSaved } from '../site/api';

type Mode = 'in' | 'up' | 'forgot' | 'reset';
const TITLE: Record<Mode, string> = { in: 'Welcome back', up: 'Create your account', forgot: 'Forgot your password?', reset: 'Choose a new password' };
const GO: Record<Mode, string> = { in: 'Log in', up: 'Create account', forgot: 'Email me a link', reset: 'Save and log in' };

export function Login({ next, reset, start }: { next: string; reset: string | null; start: 'in' | 'up' }) {
  const [mode, setMode] = useState<Mode>(reset ? 'reset' : start), [busy, setBusy] = useState(false), [error, setError] = useState(''), [sent, setSent] = useState(false);
  const swap = (m: Mode) => { setMode(m); setError(''); setSent(false); };
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setError('');
    try {
      await api(`/api/auth/${mode}`, 'POST', mode === 'reset' ? { ...f, token: reset } : f);
      if (mode === 'forgot') { setSent(true); setBusy(false); return; }
      await syncSaved().catch(() => {});
      goTo(safeNext(next));
    } catch (x) { setError((x as Error).message); setBusy(false); }
  }
  const field = (name: string, label: string, type: string, auto: string, hint?: string) => <label className="block font-medium">{label}<input name={name} type={type} autoComplete={auto} required minLength={auto === 'new-password' ? 8 : undefined} maxLength={200} className="field mt-1 min-h-12" aria-describedby={hint ? `${name}-hint` : undefined} />{hint && <span id={`${name}-hint`} className="mt-1 block text-sm font-normal text-soft">{hint}</span>}</label>;
  return <main className="mx-auto max-w-md px-5 pt-14">
    <h1 className="text-4xl font-bold">{TITLE[mode]}</h1>
    {mode === 'up' && <p className="mt-2 text-soft">Your cards and guest lists will be on every device you log in on.</p>}
    {mode === 'forgot' && <p className="mt-2 text-soft">Type your email and we will send you a link that works for one hour.</p>}
    {sent ? <p role="status" className="mt-6 rounded-xl bg-table px-4 py-4">If there is an account with that email, the link is on its way. Check the spam folder too.</p> :
      <form key={mode} className="mt-7 space-y-4" onSubmit={(e) => void submit(e)}>
        {mode === 'up' && field('name', 'Your name', 'text', 'name')}
        {mode !== 'reset' && field('email', 'Email', 'email', 'email')}
        {mode !== 'forgot' && field('password', mode === 'reset' ? 'New password' : 'Password', 'password', mode === 'in' ? 'current-password' : 'new-password', mode === 'in' ? undefined : 'At least 8 characters')}
        {error && <p role="alert" className="font-medium text-rani">{error}</p>}
        <button className="btn-main min-h-12 w-full text-base" disabled={busy}>{busy && <Loader2 size={18} className="animate-spin" />}{GO[mode]}</button>
      </form>}
    <div className="mt-6 flex flex-wrap justify-between gap-3">
      {mode === 'up' ? <p>Already have an account? <button className="font-semibold text-rani hover:underline" onClick={() => swap('in')}>Log in</button></p> : <p>New here? <button className="font-semibold text-rani hover:underline" onClick={() => swap('up')}>Create an account</button></p>}
      {mode === 'in' && <button className="font-semibold text-rani hover:underline" onClick={() => swap('forgot')}>Forgot password</button>}
      {mode === 'forgot' && <button className="font-semibold text-rani hover:underline" onClick={() => swap('in')}>Back to log in</button>}
    </div>
  </main>;
}

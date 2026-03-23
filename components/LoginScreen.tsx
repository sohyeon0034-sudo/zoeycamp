import React, { useState } from 'react';

export type AuthMode = 'login' | 'register';

export type AuthResult =
  | { ok: true; message?: string }
  | { ok: false; error: string };

interface LoginScreenProps {
  onAuthenticate: (mode: AuthMode, username: string, password: string) => AuthResult;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onAuthenticate }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'info' | 'error';
    text: string;
  }>({
    type: 'info',
    text: 'Use Login for an existing player, or Create Account for a new one.',
  });

  const handleSubmit = (mode: AuthMode) => {
    const result = onAuthenticate(mode, username, password);
    if ('error' in result) {
      setFeedback({ type: 'error', text: result.error });
      return;
    }
    if (result.message) {
      setFeedback({ type: 'info', text: result.message });
    }
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-gradient-to-br from-orange-100 via-amber-50 to-sky-100">
      <div className="absolute inset-0 opacity-50">
        <div className="absolute -top-16 -left-10 w-64 h-64 rounded-full bg-orange-200/60 blur-3xl" />
        <div className="absolute top-1/3 -right-10 w-72 h-72 rounded-full bg-sky-200/60 blur-3xl" />
        <div className="absolute -bottom-16 left-1/3 w-72 h-72 rounded-full bg-emerald-200/50 blur-3xl" />
      </div>

      <div className="relative z-10 min-h-full flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[28px] border-2 border-white/80 bg-white/85 backdrop-blur-xl shadow-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-orange-400">
                Zoey Camp Access
              </p>
              <h1 className="mt-2 text-2xl font-black text-slate-800">
                Sign in to play
              </h1>
            </div>
            <div className="rounded-2xl bg-orange-100 px-3 py-2 text-2xl shadow-inner">
              ⛺
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-600">
            Enter an English ID and a 4-digit password. Each ID gets its own save slot.
          </p>

          <form
            className="mt-6 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmit('login');
            }}
          >
            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                English ID
              </span>
              <input
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value.slice(0, 16));
                  setFeedback({
                    type: 'info',
                    text: 'Use Login for an existing player, or Create Account for a new one.',
                  });
                }}
                className="w-full rounded-2xl border-2 border-orange-100 bg-white px-4 py-3 text-base font-semibold text-slate-700 outline-none transition-all focus:border-orange-300 focus:ring-4 focus:ring-orange-100"
                placeholder="zoey"
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="username"
                spellCheck={false}
                maxLength={16}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                4-digit Password
              </span>
              <input
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value.slice(0, 4));
                  setFeedback({
                    type: 'info',
                    text: 'Use Login for an existing player, or Create Account for a new one.',
                  });
                }}
                className="w-full rounded-2xl border-2 border-sky-100 bg-white px-4 py-3 text-base font-semibold tracking-[0.35em] text-slate-700 outline-none transition-all focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
                placeholder="1234"
                inputMode="numeric"
                type="password"
                autoComplete="current-password"
                maxLength={4}
              />
            </label>

            <div
              className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
                feedback.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              {feedback.text}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="submit"
                className="rounded-2xl bg-orange-400 px-4 py-3 text-sm font-black text-white shadow-lg shadow-orange-200 transition-all hover:-translate-y-0.5 hover:bg-orange-500"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleSubmit('register')}
                className="rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
              >
                Create Account
              </button>
            </div>
          </form>

          <div className="mt-5 grid grid-cols-1 gap-2 text-xs font-semibold text-slate-500 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/70 px-3 py-2">ID: letters only</div>
            <div className="rounded-2xl bg-white/70 px-3 py-2">Length: 3-16</div>
            <div className="rounded-2xl bg-white/70 px-3 py-2">PIN: exactly 4 digits</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;

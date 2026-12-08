import { useState } from 'react';
import { Lock } from 'lucide-react';
import { unlockAdminWithPasscode } from '../../services/localStore';

export function AdminLogin({ onAuthenticated }) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState(null);

  const handleLogin = (e) => {
    e.preventDefault();
    setError(null);
    if (unlockAdminWithPasscode(passcode.trim())) {
      onAuthenticated?.();
    } else {
      setError('Incorrect passcode. Check VITE_ADMIN_PASSCODE in .env (default: birthday-admin).');
    }
  };

  return (
    <div className="editorial-container flex min-h-[75vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border border-champagne/30 bg-white/90 p-8 shadow-editorial">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush-soft text-burgundy">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-center font-serif text-3xl text-burgundy">
          Admin Studio
        </h1>
        <p className="mt-2 text-center text-xs leading-relaxed text-ink-muted">
          Enter your local admin passcode to preview edits and export an updated{' '}
          <code>storyConfig.json</code>.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-passcode" className="mb-1.5 block text-xs font-medium text-ink">
              Admin Passcode
            </label>
            <input
              id="admin-passcode"
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Default: birthday-admin"
              className="input-editorial"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-blush/70 px-3.5 py-2.5 text-xs text-burgundy">
              {error}
            </p>
          )}

          <button type="submit" className="btn-romantic w-full">
            Unlock Admin Studio
          </button>
        </form>
      </div>
    </div>
  );
}

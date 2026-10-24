import React, { useState } from 'react';
import {
  Mail,
  ArrowRight,
  Droplets,
  Key,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginViewProps {
  onSuccess: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onSuccess }) => {
  const { login, switchDemoRole } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      onSuccess();
    } else {
      setError(res.error || 'Invalid credentials');
    }
  };

  const fillAndLogin = (demoEmail: string, demoRole: any) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    switchDemoRole(demoRole);
    setTimeout(onSuccess, 300);
  };

  return (
    <div className="max-w-md mx-auto space-y-6 py-12 animate-in fade-in duration-200">
      
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200/90 shadow-xs space-y-5">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 mx-auto rounded-lg bg-slate-900 text-sky-400 flex items-center justify-center shadow-xs">
            <Droplets className="h-5 w-5" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Sign in to Dhara-Drop
          </h1>
          <p className="text-xs text-slate-500">
            Authorized portal for Panchayats, Reviewers, and Hydrologists
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="login-email" className="block font-semibold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reviewer.almora@dharadrop.uk.gov.in"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block font-semibold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
              Password
            </label>
            <div className="relative">
              <Key className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center space-x-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm rounded-lg shadow-xs transition-all active:scale-[0.98]"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Quick Demo Role Auto-Logins (Only enabled when demo mode is explicitly activated) */}
        {import.meta.env.VITE_ENABLE_DEMO_MODE === 'true' && (
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
              One-Click Demonstration Roles
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => fillAndLogin('reviewer.almora@dharadrop.uk.gov.in', 'reviewer')}
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 font-semibold transition text-left"
              >
                <span className="block font-semibold text-xs">Reviewer</span>
                <span className="text-[10px] text-slate-500 font-normal">Almora District</span>
              </button>

              <button
                onClick={() => fillAndLogin('field.chamoli@dharadrop.uk.gov.in', 'field_officer')}
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 font-semibold transition text-left"
              >
                <span className="block font-semibold text-xs">Field Officer</span>
                <span className="text-[10px] text-slate-500 font-normal">Chamoli Unit</span>
              </button>

              <button
                onClick={() => fillAndLogin('admin@dharadrop.uk.gov.in', 'administrator')}
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 font-semibold transition text-left col-span-2"
              >
                <span className="block font-semibold text-xs">System Administrator</span>
                <span className="text-[10px] text-slate-500 font-normal">Full Audit & Role Jurisdiction</span>
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};

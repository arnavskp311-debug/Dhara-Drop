import React, { useState } from 'react';
import {
  Lock,
  Mail,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  Droplets,
  Key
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
    <div className="max-w-md mx-auto space-y-6 py-12 animate-in fade-in">
      
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-spring-600 to-forest-600 text-white flex items-center justify-center shadow-md">
            <Droplets className="h-6 w-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Sign in to Dhara-Drop
          </h1>
          <p className="text-xs text-slate-500">
            Authorized portal for Panchayats, Reviewers, and Hydrologists
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
            <ShieldAlert className="h-4 w-4 text-red-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@dharadrop.uk.gov.in"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-spring-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Password</label>
            <div className="relative">
              <Key className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-spring-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow transition flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In with Credentials'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Demo Fast Login Shortcuts */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
            One-Click Demonstration Logins
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => fillAndLogin('reviewer.almora@dharadrop.uk.gov.in', 'reviewer')}
              className="p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-left transition"
            >
              <div className="font-bold text-purple-900 text-xs">Reviewer</div>
              <div className="text-[10px] text-purple-700">Rajesh Joshi (Almora)</div>
            </button>

            <button
              onClick={() => fillAndLogin('admin@dharadrop.uk.gov.in', 'administrator')}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-left transition"
            >
              <div className="font-bold text-slate-900 text-xs">Administrator</div>
              <div className="text-[10px] text-slate-600">Dr. Sunita Rawat</div>
            </button>

            <button
              onClick={() => fillAndLogin('field.officer@dharadrop.uk.gov.in', 'field_officer')}
              className="p-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-left transition"
            >
              <div className="font-bold text-sky-900 text-xs">Field Officer</div>
              <div className="text-[10px] text-sky-700">Vikram Bisht</div>
            </button>

            <button
              onClick={() => fillAndLogin('volunteer.kamlesh@gmail.com', 'community_volunteer')}
              className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-left transition"
            >
              <div className="font-bold text-emerald-900 text-xs">Volunteer</div>
              <div className="text-[10px] text-emerald-700">Kamlesh Negi</div>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};

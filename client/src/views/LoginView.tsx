import React, { useState } from 'react';
import {
  Mail,
  ArrowRight,
  Droplets,
  Key,
  User,
  MapPin,
  Building2,
  ShieldCheck,
  UserCheck,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface LoginViewProps {
  onSuccess: () => void;
}

const UTTARAKHAND_DISTRICTS = [
  'Almora',
  'Bageshwar',
  'Chamoli',
  'Champawat',
  'Dehradun',
  'Haridwar',
  'Nainital',
  'Pauri Garhwal',
  'Pithoragarh',
  'Rudraprayag',
  'Tehri Garhwal',
  'Udham Singh Nagar',
  'Uttarkashi'
];

export const LoginView: React.FC<LoginViewProps> = ({ onSuccess }) => {
  const { login, register, switchDemoRole } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  
  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Sign-up form state
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [district, setDistrict] = useState('Almora');
  const [organization, setOrganization] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      onSuccess();
    } else {
      setError(res.error || (isHi ? 'लॉगिन विफल। कृपया क्रेडेंशियल जांचें।' : 'Login failed. Please verify credentials.'));
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    const res = await register({
      fullName,
      email: regEmail,
      password: regPassword,
      district
    });
    setLoading(false);

    if (res.success) {
      setSuccessMsg(isHi ? 'खाता सफलतापूर्वक बनाया गया! पोर्टल में प्रवेश हो रहा है...' : 'Account created successfully! Redirecting...');
      setTimeout(onSuccess, 600);
    } else {
      setError(res.error || (isHi ? 'पंजीकरण विफल रहा।' : 'Registration failed.'));
    }
  };

  const fillAndLogin = async (demoEmail: string, demoRole: any) => {
    setError(null);
    setLoading(true);
    const loginRes = await login(demoEmail, 'Password123!');
    if (loginRes.success) {
      setLoading(false);
      onSuccess();
      return;
    }
    // Fallback to switchDemoRole
    await switchDemoRole(demoRole);
    setLoading(false);
    onSuccess();
  };

  return (
    <div className="max-w-md mx-auto space-y-6 py-6 sm:py-10 animate-in fade-in duration-200">
      
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-[#DCD6CC] shadow-sm space-y-5">
        
        {/* Header with Official Dhara-Drop Emblem */}
        <div className="text-center space-y-2.5">
          <img
            src="/logo.jpg"
            alt="Dhara-Drop Logo"
            className="w-16 h-16 mx-auto rounded-full object-cover border border-[#DCD6CC] bg-[#FAF8F5] shadow-xs"
          />
          <h1 className="text-xl sm:text-2xl font-bold text-[#14222B] tracking-tight">
            {isHi ? 'धारा-ड्रॉप पोर्टल में प्रवेश' : 'Sign in to Dhara-Drop'}
          </h1>
          <p className="text-xs text-[#5E6B73] max-w-xs mx-auto">
            {isHi 
              ? 'उत्तराखंड पारंपरिक जल स्रोत (धारा व नौला) पुनर्जीवन व स्वास्थ्य मैपिंग नेटवर्क'
              : 'Uttarakhand Mountain Springs (Dharas & Naulas) Health Mapping & Revival Portal'}
          </p>
        </div>

        {/* Tab Switcher: Sign In vs Sign Up */}
        <div className="grid grid-cols-2 p-1 bg-[#F2EFE9] border border-[#E5E0D8] rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setActiveTab('signin'); setError(null); }}
            className={`py-2 rounded-md transition-all ${
              activeTab === 'signin'
                ? 'bg-white text-[#14222B] shadow-xs'
                : 'text-[#5E6B73] hover:text-[#14222B]'
            }`}
          >
            {isHi ? 'साइन इन (लॉगिन)' : 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('signup'); setError(null); }}
            className={`py-2 rounded-md transition-all ${
              activeTab === 'signup'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isHi ? 'नया खाता बनाएं' : 'Sign Up (Register)'}
          </button>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center space-x-2">
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div role="status" className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Tab 1: Sign In Form */}
        {activeTab === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-4 text-xs">
            <div>
              <label htmlFor="login-email" className="block font-semibold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                {isHi ? 'ईमेल पता' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reviewer.almora@dharadrop.uk.gov.in"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block font-semibold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                {isHi ? 'पासवर्ड' : 'Password'}
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] inline-flex items-center justify-center space-x-2 py-3 px-4 bg-[#166534] hover:bg-[#14532D] disabled:opacity-50 text-white font-semibold text-sm rounded-lg shadow-xs transition-all active:scale-[0.98]"
            >
              <span>{loading ? (isHi ? 'सत्यापित किया जा रहा है...' : 'Authenticating...') : (isHi ? 'साइन इन करें' : 'Sign In')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* Tab 2: Sign Up Form */}
        {activeTab === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-3.5 text-xs">
            <div>
              <label htmlFor="reg-name" className="block font-semibold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                {isHi ? 'पूरा नाम' : 'Full Name'}
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isHi ? 'उदा. रमेश सिंह बिष्ट' : 'e.g. Ramesh Singh Bisht'}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block font-semibold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                {isHi ? 'ईमेल पता' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  id="reg-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="ramesh.bisht@gmail.com"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block font-semibold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                {isHi ? 'पासवर्ड (कम से कम 6 अक्षर)' : 'Password (min 6 characters)'}
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-district" className="block font-semibold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                {isHi ? 'उत्तराखंड जनपद (District)' : 'Uttarakhand District'}
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 pointer-events-none" aria-hidden="true" />
                <select
                  id="reg-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
                >
                  {UTTARAKHAND_DISTRICTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="reg-org" className="block font-semibold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                {isHi ? 'ग्राम पंचायत / संस्था (वैकल्पिक)' : 'Gram Panchayat / Organization (Optional)'}
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  id="reg-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder={isHi ? 'उदा. ग्राम सभा ताकुला' : 'e.g. Gram Sabha Takula'}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center space-x-2 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm rounded-lg shadow-xs transition-all active:scale-[0.98]"
            >
              <span>{loading ? (isHi ? 'खाता बनाया जा रहा है...' : 'Creating Account...') : (isHi ? 'खाता बनाएं व प्रवेश करें' : 'Create Account & Enter')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* Quick 1-Click Evaluation / Demo Roles */}
        <div className="pt-4 border-t border-[#E5E0D8] space-y-2.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#5E6B73] text-center flex items-center justify-center space-x-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#166534]" />
            <span>{isHi ? '1-क्लिक त्वरित डेमो प्रवेश (जजों व परीक्षकों हेतु)' : '1-Click Quick Demo Access (For Evaluators & Judges)'}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => fillAndLogin('volunteer.kamlesh@gmail.com', 'community_volunteer')}
              className="p-2.5 rounded-lg border border-[#DCD6CC] bg-[#FAF8F5] hover:bg-[#F2EFE9] text-[#14222B] font-semibold transition text-left"
            >
              <div className="flex items-center space-x-1.5">
                <Droplets className="h-3.5 w-3.5 text-[#0369A1]" />
                <span className="font-semibold text-xs">{isHi ? 'नागरिक / स्वयंसेवक' : 'Volunteer / Citizen'}</span>
              </div>
              <span className="text-[10px] text-[#5E6B73] block mt-0.5">{isHi ? 'जल रिपोर्टिंग व जीआईएस मैप' : 'Report springs & GIS map'}</span>
            </button>

            <button
              type="button"
              onClick={() => fillAndLogin('reviewer.almora@dharadrop.uk.gov.in', 'reviewer')}
              className="p-2.5 rounded-lg border border-[#DCD6CC] bg-[#FAF8F5] hover:bg-[#F2EFE9] text-[#14222B] font-semibold transition text-left"
            >
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#166534]" />
                <span className="font-semibold text-xs">{isHi ? 'समीक्षक (अल्मोड़ा)' : 'Reviewer (Almora)'}</span>
              </div>
              <span className="text-[10px] text-[#5E6B73] block mt-0.5">{isHi ? 'सत्यापन कतार व जोखिम triage' : 'Review queue & risk triage'}</span>
            </button>

            <button
              type="button"
              onClick={() => fillAndLogin('field.officer@dharadrop.uk.gov.in', 'field_officer')}
              className="p-2.5 rounded-lg border border-[#DCD6CC] bg-[#FAF8F5] hover:bg-[#F2EFE9] text-[#14222B] font-semibold transition text-left"
            >
              <div className="flex items-center space-x-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#0F766E]" />
                <span className="font-semibold text-xs">{isHi ? 'फील्ड अधिकारी' : 'Field Officer'}</span>
              </div>
              <span className="text-[10px] text-[#5E6B73] block mt-0.5">{isHi ? 'चमोली निरीक्षण व नमूना लॉग' : 'Chamoli logs & visits'}</span>
            </button>

            <button
              type="button"
              onClick={() => fillAndLogin('admin@dharadrop.uk.gov.in', 'administrator')}
              className="p-2.5 rounded-lg border border-[#DCD6CC] bg-[#FAF8F5] hover:bg-[#F2EFE9] text-[#14222B] font-semibold transition text-left"
            >
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#92400E]" />
                <span className="font-semibold text-xs">{isHi ? 'प्रशासक (Admin)' : 'Administrator'}</span>
              </div>
              <span className="text-[10px] text-[#5E6B73] block mt-0.5">{isHi ? 'पूर्ण ऑडिट व नीति नियंत्रण' : 'Full system audit trail'}</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};

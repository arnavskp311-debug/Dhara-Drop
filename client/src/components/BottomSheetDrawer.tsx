import React, { useEffect } from 'react';
import {
  X,
  Languages,
  CheckCircle2,
  Calendar,
  Layers,
  Search,
  FileSpreadsheet,
  HelpCircle,
  LogOut,
  Shield,
  UserCheck,
  ChevronRight
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface BottomSheetDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: string;
  onNavigate: (viewId: string) => void;
}

export const BottomSheetDrawer: React.FC<BottomSheetDrawerProps> = ({
  isOpen,
  onClose,
  currentView,
  onNavigate,
}) => {
  const { t, language, setLanguage } = useLanguage();
  const { user, switchDemoRole, logout } = useAuth();
  const isHi = language === 'hi';

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNav = (viewId: string) => {
    onNavigate(viewId);
    onClose();
  };

  const roles: { role: UserRole; title: string; desc: string; icon: string }[] = [
    {
      role: 'community_volunteer',
      title: isHi ? 'नागरिक / स्वयंसेवक' : 'Citizen / Volunteer',
      desc: isHi ? 'जल स्रोत रिपोर्टिंग' : 'Field Reporting',
      icon: '💧',
    },
    {
      role: 'reviewer',
      title: isHi ? 'समीक्षक (अल्मोड़ा)' : 'Reviewer (Almora)',
      desc: isHi ? 'समीक्षा व सत्यापन' : 'Verify & Approve',
      icon: '📋',
    },
    {
      role: 'field_officer',
      title: isHi ? 'फील्ड अधिकारी' : 'Field Officer',
      desc: isHi ? 'निरीक्षण व सर्वे' : 'Inspections & Survey',
      icon: '🗺️',
    },
    {
      role: 'administrator',
      title: isHi ? 'प्रशासक' : 'Administrator',
      desc: isHi ? 'पूर्ण नियंत्रण' : 'Full Audit Control',
      icon: '🛡️',
    },
  ];

  const secondaryLinks = [
    {
      id: 'review_queue',
      label: t('navReviewQueue'),
      icon: CheckCircle2,
      roleReq: ['reviewer', 'field_officer', 'administrator'],
      color: 'text-purple-600 bg-purple-50',
    },
    {
      id: 'inspections',
      label: t('navInspections'),
      icon: Calendar,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      id: 'restorations',
      label: t('navRestorations'),
      icon: Layers,
      color: 'text-sky-600 bg-sky-50',
    },
    {
      id: 'track',
      label: t('navTrackReport'),
      icon: Search,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      id: 'audit',
      label: t('navAudit'),
      icon: FileSpreadsheet,
      color: 'text-slate-600 bg-slate-100',
    },
    {
      id: 'privacy_help',
      label: t('navPrivacyHelp'),
      icon: HelpCircle,
      color: 'text-teal-600 bg-teal-50',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isHi ? 'अधिक विकल्प व सेटिंग्स' : 'More Options & Settings'}
      className="fixed inset-0 z-50 md:hidden flex flex-col justify-end"
    >
      {/* Backdrop Scrim with Blur */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        aria-hidden="true"
      />

      {/* Drawer Surface */}
      <div className="relative z-10 w-full max-h-[88dvh] overflow-y-auto bg-white rounded-t-3xl shadow-2xl border-t border-slate-200/90 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] animate-in slide-in-from-bottom duration-250">
        
        {/* Drag Handle Bar */}
        <div className="pt-3 pb-1 flex justify-center sticky top-0 bg-white/95 backdrop-blur-xs z-10">
          <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
        </div>

        {/* Drawer Header */}
        <div className="px-5 py-3 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-sm">
              {user?.fullName ? user.fullName[0].toUpperCase() : 'U'}
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm leading-tight flex items-center space-x-1.5">
                <span>{user?.fullName || 'Observer'}</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 uppercase">
                  {user?.role?.replace('_', ' ')}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                {user?.email || 'authenticated'}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label={isHi ? 'बंद करें' : 'Close Drawer'}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-600 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">

          {/* Language Switcher Bar */}
          <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
              <Languages className="h-4 w-4 text-sky-600" />
              <span>{isHi ? 'भाषा चुनें (Language):' : 'Select Language:'}</span>
            </div>
            <div className="flex space-x-1">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition active:scale-95 ${
                  language === 'en'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition active:scale-95 ${
                  language === 'hi'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          {/* Quick Demo Role Switcher */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isHi ? 'डेमो भूमिका बदलें (Switch Role)' : 'Switch Role (Demo Persona)'}
              </span>
              <span className="text-[10px] text-slate-400">
                {isHi ? 'एक टैप में सक्रिय करें' : 'Tap to switch'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {roles.map(r => {
                const isActive = user?.role === r.role;
                return (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => {
                      switchDemoRole(r.role);
                      onClose();
                    }}
                    className={`p-3 rounded-xl border text-left transition-all active:scale-98 flex items-start space-x-2.5 ${
                      isActive
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-base select-none mt-0.5">{r.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {r.title}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {r.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Views & Actions */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isHi ? 'अतिरिक्त मॉड्यूल व सेवाएँ' : 'Modules & Services'}
            </span>
            <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden shadow-xs">
              {secondaryLinks.map(link => {
                if (link.roleReq && (!user || !link.roleReq.includes(user.role))) {
                  return null;
                }
                const Icon = link.icon;
                const isSelected = currentView === link.id;

                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleNav(link.id)}
                    className={`w-full px-4 py-3.5 flex items-center justify-between transition-colors active:bg-slate-100 ${
                      isSelected ? 'bg-sky-50/70 font-bold text-sky-900' : 'text-slate-800'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${link.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-semibold">{link.label}</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sign Out Button */}
          <button
            type="button"
            onClick={() => {
              logout();
              onClose();
            }}
            className="w-full py-3.5 px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 active:scale-98 text-rose-700 text-xs font-bold flex items-center justify-center space-x-2 transition"
          >
            <LogOut className="h-4 w-4" />
            <span>{isHi ? 'खाते से लॉगआउट करें' : 'Sign Out of Dhara-Drop'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import {
  Droplets,
  MapPin,
  PlusCircle,
  BarChart3,
  CheckCircle2,
  Calendar,
  Layers,
  HelpCircle,
  Bell,
  Menu,
  X,
  Languages,
  UserCheck,
  Activity,
  FileSpreadsheet,
  ChevronDown,
  LogOut,
  Search,
  Lock
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { UserRole } from '../types';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, param?: any) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate }) => {
  const { language, setLanguage, t } = useLanguage();
  const { user, switchDemoRole, logout, isPrivileged } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const moreDropdownRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const roleDropdownRef = useRef<HTMLDivElement>(null);

  // Scroll detection for dynamic frosted glass elevation
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(target)) {
        setMoreDropdownOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(target)) {
        setNotifDropdownOpen(false);
      }
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(target)) {
        setRoleDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setNotifDropdownOpen(false);
        setRoleDropdownOpen(false);
        setMoreDropdownOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  const navItems = [
    { id: 'landing', label: t('navHome'), icon: Droplets },
    { id: 'map', label: t('navMap'), icon: MapPin },
    { id: 'track', label: t('navTrackReport'), icon: Search },
    { id: 'dashboard', label: t('navDashboard'), icon: BarChart3 },
    { id: 'report', label: t('navReport'), icon: PlusCircle, highlight: true },
    { id: 'review_queue', label: t('navReviewQueue'), icon: CheckCircle2, roleReq: ['reviewer', 'field_officer', 'administrator'] },
    { id: 'inspections', label: t('navInspections'), icon: Calendar },
    { id: 'restorations', label: t('navRestorations'), icon: Layers },
  ];

  const secondaryNavItems = [
    { id: 'integrations', label: t('navIntegrations'), icon: Activity },
    { id: 'audit', label: t('navAudit'), icon: FileSpreadsheet },
    { id: 'privacy_help', label: t('navPrivacyHelp'), icon: HelpCircle },
  ];

  const handleNav = (viewId: string) => {
    onNavigate(viewId);
    setMobileMenuOpen(false);
    setNotifDropdownOpen(false);
    setRoleDropdownOpen(false);
    setMoreDropdownOpen(false);
  };

  const getRoleDisplayName = (role?: UserRole) => {
    switch (role) {
      case 'administrator': return 'Administrator';
      case 'reviewer': return 'Reviewer (Almora)';
      case 'field_officer': return 'Field Officer';
      case 'community_volunteer': return 'Volunteer';
      default: return 'Public Observer';
    }
  };

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${
      isScrolled 
        ? 'bg-white/98 backdrop-blur-md border-b border-[#DCD6CC] shadow-sm' 
        : 'bg-white border-b border-[#E5E0D8] shadow-none'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand Identity */}
          <button
            onClick={() => handleNav('landing')}
            className="flex items-center space-x-2.5 sm:space-x-3 group text-left focus-visible:ring-2 focus-visible:ring-[#166534] rounded-lg p-1 -m-1 flex-shrink-0"
            aria-label="Dhara-Drop Home: Traditional Mountain Springs Health Mapping"
          >
            <img
              src="/logo.jpg"
              alt="Dhara-Drop Official Logo"
              className="w-10 h-10 rounded-full object-cover border border-[#DCD6CC] bg-[#FAF8F5] shadow-xs flex-shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="flex-shrink-0">
              <div className="flex items-center space-x-1.5 sm:space-x-2 flex-nowrap whitespace-nowrap">
                <span className="font-bold text-base text-[#14222B] tracking-tight whitespace-nowrap select-none inline-block">
                  Dhara&#8209;Drop
                </span>
                <span className="text-[10px] bg-[#F2EFE9] text-[#46545D] font-bold px-1.5 py-0.5 rounded border border-[#DCD6CC] uppercase tracking-wider whitespace-nowrap select-none">
                  Uttarakhand
                </span>
              </div>
              <p className="text-[11px] text-[#5E6B73] font-medium hidden sm:block whitespace-nowrap select-none">
                Mountain Springs Revival • SDG 6
              </p>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          {!user ? (
            <div className="hidden lg:flex items-center space-x-2 text-xs text-slate-500 font-medium bg-slate-100/90 px-3 py-1.5 rounded-lg border border-slate-200">
              <Lock className="h-3.5 w-3.5 text-sky-700" />
              <span>{language === 'hi' ? 'सत्यापित पोर्टल: कृपया मानचित्र व डेटा देखने हेतु साइन इन करें' : 'Authorized Portal: Sign in or register to access GIS Map & records'}</span>
            </div>
          ) : (
            <nav className="hidden lg:flex items-center space-x-1" aria-label="Main Navigation">
              {navItems.map((item) => {
                if (item.roleReq && (!user || !item.roleReq.includes(user.role))) {
                  return null;
                }
                const Icon = item.icon;
                const isActive = currentView === item.id;
                
                if (item.highlight) {
                  return (
                    <button
                      key={item.id}
                      data-nav={item.id}
                      onClick={() => handleNav(item.id)}
                      className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#166534] hover:bg-[#14532D] text-white font-semibold text-xs shadow-xs transition-all active:scale-[0.98]"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                }

                return (
                  <button
                    key={item.id}
                    data-nav={item.id}
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F2EFE9] text-[#14222B] font-semibold'
                        : 'text-[#46545D] hover:text-[#14222B] hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#166534]' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {/* More Menu Dropdown */}
              <div className="relative" ref={moreDropdownRef}>
                <button
                  onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                  aria-expanded={moreDropdownOpen}
                  aria-haspopup="true"
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    moreDropdownOpen || ['integrations', 'audit', 'privacy_help'].includes(currentView)
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>More</span>
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </button>

                {moreDropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 w-52 mt-1.5 py-1.5 bg-white rounded-xl shadow-lg border border-slate-200 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                  >
                    {secondaryNavItems.map(item => {
                      const Icon = item.icon;
                      const isSubActive = currentView === item.id;
                      return (
                        <button
                          key={item.id}
                          role="menuitem"
                          data-nav={item.id}
                          onClick={() => handleNav(item.id)}
                          className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center space-x-2 transition-colors ${
                            isSubActive ? 'bg-sky-50 text-sky-800 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className={`h-3.5 w-3.5 ${isSubActive ? 'text-sky-700' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>
          )}

          {/* Right Action Widgets */}
          <div className="flex items-center space-x-2">
            
            {/* Segmented Sliding Language Switcher */}
            <div className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200 text-xs shadow-inner">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-200 ${
                  language === 'en'
                    ? 'bg-white text-slate-900 shadow-xs scale-100'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Switch to English"
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-200 ${
                  language === 'hi'
                    ? 'bg-emerald-600 text-white shadow-xs scale-100'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="हिन्दी में देखें"
              >
                हिन्दी
              </button>
            </div>

            {/* Notifications Button */}
            <div className="relative" ref={notifDropdownRef}>
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                aria-expanded={notifDropdownOpen}
                aria-haspopup="dialog"
                className="btn-arcade relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors active:scale-[0.96]"
                title="Early Warnings & Notifications"
                aria-label={`Alerts and notifications: ${unreadCount} unread`}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-3.5 w-3.5 items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                    <span className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white ring-2 ring-white">
                      {unreadCount}
                    </span>
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {notifDropdownOpen && (
                <div
                  role="dialog"
                  aria-label="Alerts and Notifications"
                  className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                >
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-900">Alerts & Field Notices</span>
                    <span className="text-[11px] text-slate-500">{notifications.length} total</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">No active alerts at this time</div>
                    ) : (
                      notifications.slice(0, 5).map(n => (
                        <div
                          key={n.id}
                          onClick={() => { markAsRead(n.id); if (n.related_report_id) onNavigate('review_queue'); }}
                          className={`p-3 text-xs cursor-pointer hover:bg-slate-50 transition-colors ${n.is_read ? 'opacity-70' : 'bg-sky-50/40'}`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className={`font-semibold uppercase tracking-wider text-[9px] px-1.5 py-0.5 rounded ${
                              n.level === 'urgent' ? 'bg-rose-100 text-rose-800' : n.level === 'warning' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'
                            }`}>
                              {n.level}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(n.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="font-medium text-slate-900">{n.title}</p>
                          <p className="text-slate-600 line-clamp-2 mt-0.5 text-[11px]">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="px-3 pt-2 border-t border-slate-100 text-center">
                    <button
                      onClick={() => { onNavigate('review_queue'); setNotifDropdownOpen(false); }}
                      className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                    >
                      Open Reviewer Queue →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Authentication / Role Widget */}
            {import.meta.env.VITE_ENABLE_DEMO_MODE === 'true' ? (
              <div className="relative hidden sm:block" ref={roleDropdownRef}>
                <button
                  onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                  aria-expanded={roleDropdownOpen}
                  aria-haspopup="true"
                  className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    isPrivileged
                      ? 'bg-purple-50 border-purple-200 text-purple-800'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                  title="Switch Demonstration Role"
                >
                  <UserCheck className="h-3.5 w-3.5 text-slate-500" />
                  <span className="hidden sm:inline font-semibold">{getRoleDisplayName(user?.role)}</span>
                </button>

                {roleDropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 animate-in fade-in duration-150"
                  >
                    <div className="px-3.5 py-1.5 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Switch Active Role
                    </div>
                    {[
                      { role: 'public_reporter' as UserRole, title: 'Public Observer', desc: 'Report springs, view fuzzed map' },
                      { role: 'community_volunteer' as UserRole, title: 'Community Volunteer', desc: 'Gram Sangathan member' },
                      { role: 'reviewer' as UserRole, title: 'Reviewer (Almora)', desc: 'Verify reports & triage risks' },
                      { role: 'field_officer' as UserRole, title: 'Field Officer', desc: 'Log discharge & samples' },
                      { role: 'administrator' as UserRole, title: 'Administrator', desc: 'Full system audit & controls' },
                    ].map(r => (
                      <button
                        key={r.role}
                        role="menuitem"
                        onClick={() => { switchDemoRole(r.role); setRoleDropdownOpen(false); }}
                        className={`w-full text-left px-3.5 py-2 hover:bg-slate-50 transition-colors flex flex-col ${user?.role === r.role ? 'bg-sky-50/70 border-l-2 border-sky-600' : ''}`}
                      >
                        <span className="text-xs font-semibold text-slate-900">{r.title}</span>
                        <span className="text-[11px] text-slate-500">{r.desc}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : user && user.role !== 'public_reporter' ? (
              <div className="flex items-center space-x-1.5">
                <div className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-slate-800 text-xs font-semibold flex items-center space-x-1">
                  <UserCheck className="h-3.5 w-3.5 text-sky-700" />
                  <span className="hidden sm:inline">{getRoleDisplayName(user.role)}</span>
                </div>
                <button
                  onClick={logout}
                  aria-label="Sign Out"
                  title="Sign Out"
                  className="flex items-center space-x-1 px-2.5 py-1 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg text-xs font-medium transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t('signOut')}</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNav('login')}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-xs transition-all active:scale-[0.98]"
              >
                {t('signIn')}
              </button>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden border-t border-slate-100 py-3 space-y-1 animate-in fade-in duration-150"
          >
            {/* Mobile Language Switcher */}
            <div className="pb-2 mb-2 border-b border-slate-100 flex items-center justify-between px-3">
              <span className="text-xs text-slate-500 font-medium">भाषा / Language:</span>
              <button
                onClick={toggleLanguage}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                  language === 'hi' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-sky-50 text-sky-800 border-sky-300'
                }`}
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{language === 'en' ? 'हिन्दी में बदलें' : 'Switch to English'}</span>
              </button>
            </div>

            {/* Mobile Role Switcher (Demo mode) */}
            {import.meta.env.VITE_ENABLE_DEMO_MODE === 'true' && user && (
              <div className="pb-2 mb-2 border-b border-slate-100 px-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>रोल / Active Role:</span>
                  <span className="font-bold text-sky-800 bg-sky-50 px-2 py-0.5 rounded border border-sky-200 text-[11px]">
                    {getRoleDisplayName(user.role)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {[
                    { role: 'community_volunteer' as UserRole, title: 'Volunteer' },
                    { role: 'reviewer' as UserRole, title: 'Reviewer' },
                    { role: 'field_officer' as UserRole, title: 'Field Officer' },
                    { role: 'administrator' as UserRole, title: 'Admin' }
                  ].map(r => (
                    <button
                      key={r.role}
                      type="button"
                      onClick={() => { switchDemoRole(r.role); setMobileMenuOpen(false); }}
                      className={`px-2 py-1 rounded text-[11px] font-semibold border transition text-center ${
                        user.role === r.role
                          ? 'bg-sky-700 text-white border-sky-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {r.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!user ? (
              <div className="p-3 text-center text-xs text-slate-500 font-medium bg-slate-50 rounded-lg">
                {language === 'hi' ? 'कृपया जारी रखने के लिए लॉगिन या नया खाता बनाएं।' : 'Please sign in or register to continue.'}
              </div>
            ) : (
              <>
                {navItems.map((item) => {
                  if (item.roleReq && (!user || !item.roleReq.includes(user.role))) {
                    return null;
                  }
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNav(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-slate-100 text-slate-900 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${isActive ? 'text-sky-700' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}

                <div className="pt-2 border-t border-slate-100 space-y-1">
                  {secondaryNavItems.map(item => {
                    const Icon = item.icon;
                    const isSubActive = currentView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNav(item.id)}
                        className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          isSubActive ? 'bg-sky-50 text-sky-800 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-slate-400" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
};

import React, { useState } from 'react';
import {
  Droplets,
  MapPin,
  PlusCircle,
  BarChart3,
  CheckCircle2,
  Calendar,
  Layers,
  Shield,
  HelpCircle,
  Bell,
  Menu,
  X,
  Languages,
  UserCheck,
  Activity,
  FileSpreadsheet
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
  const { user, switchDemoRole, isPrivileged } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  const navItems = [
    { id: 'landing', label: t('navHome'), icon: Droplets },
    { id: 'map', label: t('navMap'), icon: MapPin },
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
  };

  const getRoleDisplayName = (role?: UserRole) => {
    switch (role) {
      case 'administrator': return 'Admin';
      case 'reviewer': return 'Reviewer (Almora)';
      case 'field_officer': return 'Field Officer';
      case 'community_volunteer': return 'Volunteer';
      default: return 'Public Reporter';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div
            onClick={() => handleNav('landing')}
            className="flex items-center space-x-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-spring-600 to-forest-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Droplets className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-lg text-slate-900 tracking-tight">Dhara-Drop</span>
                <span className="text-[10px] bg-spring-100 text-spring-800 font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                  Uttarakhand
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Mountain Springs Revival • SDG 6
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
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
                    onClick={() => handleNav(item.id)}
                    className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-spring-600 to-forest-600 hover:from-spring-700 hover:to-forest-700 text-white font-medium text-sm shadow-sm transition hover:shadow"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-spring-50 text-spring-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* More Menu Dropdown */}
            <div className="relative group">
              <button className="flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100">
                <span>More</span>
              </button>
              <div className="absolute right-0 w-48 mt-1 py-1 bg-white rounded-xl shadow-lg border border-slate-100 hidden group-hover:block z-50">
                {secondaryNavItems.map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNav(item.id)}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center space-x-2"
                    >
                      <Icon className="h-3.5 w-3.5 text-slate-500" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>

          {/* Right Action Widgets */}
          <div className="flex items-center space-x-2">
            
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              title="Toggle Language / भाषा बदलें"
            >
              <Languages className="h-3.5 w-3.5 text-spring-600" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Notifications Button */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                title="Notifications & Early Warnings"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-800">Alerts & Notifications</span>
                    <span className="text-xs text-slate-500">{notifications.length} total</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">No active alerts</div>
                    ) : (
                      notifications.slice(0, 5).map(n => (
                        <div
                          key={n.id}
                          onClick={() => { markAsRead(n.id); if (n.related_report_id) onNavigate('review_queue'); }}
                          className={`p-3 text-xs cursor-pointer hover:bg-slate-50 transition ${n.is_read ? 'opacity-70' : 'bg-spring-50/50'}`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className={`font-semibold uppercase tracking-wider text-[10px] px-1.5 py-0.2 rounded ${
                              n.level === 'urgent' ? 'bg-red-100 text-red-700' : n.level === 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {n.level}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(n.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="font-medium text-slate-800">{n.title}</p>
                          <p className="text-slate-600 line-clamp-2 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="px-3 pt-2 border-t border-slate-100 text-center">
                    <button
                      onClick={() => { onNavigate('review_queue'); setNotifDropdownOpen(false); }}
                      className="text-xs font-semibold text-spring-600 hover:text-spring-800"
                    >
                      View All in Review Queue →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Role Switcher Pill */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition ${
                  isPrivileged
                    ? 'bg-purple-50 border-purple-200 text-purple-700'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
                title="Switch Demonstration Role"
              >
                <UserCheck className="h-3.5 w-3.5 text-slate-500" />
                <span className="hidden sm:inline font-semibold">{getRoleDisplayName(user?.role)}</span>
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                  <div className="px-4 py-1.5 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Switch Active Role
                  </div>
                  {[
                    { role: 'public_reporter' as UserRole, title: 'Public Reporter', desc: 'Report springs, view fuzzed map' },
                    { role: 'community_volunteer' as UserRole, title: 'Community Volunteer', desc: 'Local Gram Sangathan member' },
                    { role: 'reviewer' as UserRole, title: 'Reviewer (Almora)', desc: 'Verify reports, triage risk & notes' },
                    { role: 'field_officer' as UserRole, title: 'Field Officer', desc: 'Schedule & complete flow inspections' },
                    { role: 'administrator' as UserRole, title: 'Administrator', desc: 'Full system & integration control' },
                  ].map(r => (
                    <button
                      key={r.role}
                      onClick={() => { switchDemoRole(r.role); setRoleDropdownOpen(false); }}
                      className={`w-full text-left px-4 py-2 hover:bg-slate-50 transition flex flex-col ${user?.role === r.role ? 'bg-spring-50/70 border-l-4 border-spring-600' : ''}`}
                    >
                      <span className="text-xs font-bold text-slate-800">{r.title}</span>
                      <span className="text-[11px] text-slate-500">{r.desc}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 py-3 space-y-1 animate-in fade-in">
            {navItems.map((item) => {
              if (item.roleReq && (!user || !item.roleReq.includes(user.role))) {
                return null;
              }
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center space-x-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    currentView === item.id
                      ? 'bg-spring-50 text-spring-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="pt-2 border-t border-slate-100 space-y-1">
              {secondaryNavItems.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <Icon className="h-4 w-4 text-slate-400" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

import React from 'react';
import {
  Droplets,
  MapPin,
  Plus,
  BarChart3,
  Menu
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface BottomNavBarProps {
  currentView: string;
  onNavigate: (viewId: string) => void;
  onOpenMore: () => void;
  isMoreOpen: boolean;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentView,
  onNavigate,
  onOpenMore,
  isMoreOpen,
}) => {
  const { t, language } = useLanguage();
  const isHi = language === 'hi';

  const navTabs = [
    {
      id: 'landing',
      label: t('navHome'),
      icon: Droplets,
    },
    {
      id: 'map',
      label: t('navMap'),
      icon: MapPin,
    },
    {
      id: 'report',
      label: t('navReport'),
      icon: Plus,
      isCenterAction: true,
    },
    {
      id: 'dashboard',
      label: isHi ? 'डैशबोर्ड' : 'Analytics',
      icon: BarChart3,
    },
    {
      id: 'more',
      label: isHi ? 'अधिक' : 'More',
      icon: Menu,
      isDrawerTrigger: true,
    },
  ];

  return (
    <nav
      role="navigation"
      aria-label="Mobile Thumb Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_24px_rgba(15,23,42,0.08)] pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="max-w-md mx-auto px-3 h-16 flex items-center justify-between">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.isDrawerTrigger
            ? isMoreOpen
            : currentView === tab.id;

          // Special Center Action Button: Elevated Report CTA
          if (tab.isCenterAction) {
            return (
              <div key={tab.id} className="relative flex flex-col items-center -mt-6">
                <button
                  type="button"
                  data-nav="report"
                  onClick={() => onNavigate('report')}
                  aria-label={tab.label}
                  className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-sky-600 to-cyan-500 text-white shadow-lg shadow-sky-600/35 border-4 border-white flex items-center justify-center transition-all duration-200 active:scale-90 hover:brightness-105 focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  <Plus className="h-6 w-6 stroke-[2.5]" />
                </button>
                <span className="text-[10px] font-bold text-sky-800 tracking-tight mt-0.5">
                  {tab.label}
                </span>
              </div>
            );
          }

          // Standard Tab Button
          return (
            <button
              key={tab.id}
              type="button"
              data-nav={tab.id}
              onClick={() => {
                if (tab.isDrawerTrigger) {
                  onOpenMore();
                } else {
                  onNavigate(tab.id);
                }
              }}
              aria-label={tab.label}
              className={`flex-1 min-h-[48px] py-1 flex flex-col items-center justify-center transition-all duration-150 active:scale-95 relative ${
                isActive ? 'text-sky-700' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 transition-transform duration-150 ${isActive ? 'scale-110 text-sky-600' : ''}`} />
                {isActive && (
                  <span
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-sky-600"
                    aria-hidden="true"
                  />
                )}
              </div>
              <span
                className={`text-[10px] tracking-tight mt-1 transition-colors ${
                  isActive ? 'font-bold text-sky-800' : 'font-medium text-slate-500'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

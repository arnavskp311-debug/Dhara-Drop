import React from 'react';
import { Droplets, ShieldCheck, HeartHandshake, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Footer: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  const { t } = useLanguage();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-16 text-xs">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand & Purpose */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-spring-500 to-forest-500 flex items-center justify-center text-white">
                <Droplets className="h-4 w-4" />
              </div>
              <span className="font-bold text-base text-white">Dhara-Drop</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              Crowd-Sourced AI Health Mapping & Revival System for Traditional Mountain Springs (*Dharas* and *Naulas*) in Uttarakhand, India.
            </p>
            <div className="flex items-center space-x-2 pt-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-blue-900/80 text-blue-200 border border-blue-700">
                UN SDG 6: Clean Water
              </span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-xs mb-3">Platform Navigation</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('landing')} className="hover:text-white transition">Home & Overview</button>
              </li>
              <li>
                <button onClick={() => onNavigate('map')} className="hover:text-white transition">Interactive Health Map</button>
              </li>
              <li>
                <button onClick={() => onNavigate('report')} className="hover:text-white transition">Report a Mountain Spring</button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-white transition">Analytics & Measured Trends</button>
              </li>
              <li>
                <button onClick={() => onNavigate('review_queue')} className="hover:text-white transition">Reviewer Triage Queue</button>
              </li>
            </ul>
          </div>

          {/* Col 3: Conservation & Governance */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-xs mb-3">Mountain Conservation</h4>
            <ul className="space-y-2 text-slate-400">
              <li>Spring-Shed Hydrological Modeling</li>
              <li>Catchment Broadleaf Afforestation</li>
              <li>Dry-Stone Contour Trenching</li>
              <li>Heritage Naula Step-Well Masonry</li>
              <li>
                <button onClick={() => onNavigate('privacy_help')} className="text-spring-400 hover:underline">
                  Dhara vs Naula Field Guide
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Ethics & Safety Disclaimers */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-xs mb-3">Safety & Data Notice</h4>
            <p className="text-slate-400 leading-relaxed">
              Never enter unstable terrain or landslide rubble. Crowd observations reflect qualitative community inputs and are not certified drinking water tests or geotechnical slope assessments.
            </p>
            <div className="mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-500">
              Statewide Disaster Helpline: <span className="font-semibold text-slate-300">1070 / 112</span>
            </div>
          </div>

        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[11px] gap-3">
          <p>© 2026 Dhara-Drop Initiative • Developed for Uttarakhand Mountain Communities</p>
          <div className="flex space-x-4">
            <button onClick={() => onNavigate('privacy_help')} className="hover:text-slate-300 transition">Privacy Policy</button>
            <button onClick={() => onNavigate('integrations')} className="hover:text-slate-300 transition">Integration Health</button>
            <button onClick={() => onNavigate('audit')} className="hover:text-slate-300 transition">Audit Logs</button>
          </div>
        </div>
      </div>
    </footer>
  );
};

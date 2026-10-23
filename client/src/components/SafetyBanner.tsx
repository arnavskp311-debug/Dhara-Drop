import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const SafetyBanner: React.FC = () => {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-amber-500 text-slate-900 border-b border-amber-600 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-3 flex-1 min-w-[280px]">
            <span className="flex p-1 rounded-md bg-amber-600 text-white">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="text-sm font-medium">
              <span className="font-bold uppercase tracking-wider text-xs mr-2 px-1.5 py-0.5 rounded bg-amber-600 text-white">
                SAFETY REMINDER
              </span>
              <span>{t('safetyAlertTitle')}</span>
            </div>
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center space-x-1 text-xs font-semibold uppercase tracking-wider hover:text-amber-950 bg-amber-400 hover:bg-amber-300 px-3 py-1 rounded transition-colors"
          >
            <span>{expanded ? 'Hide Details' : 'View Safety Rules'}</span>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>

        {expanded && (
          <div className="mt-3 pt-3 border-t border-amber-600/40 text-xs sm:text-sm text-slate-800 space-y-2 bg-amber-100/60 p-3 rounded-lg">
            <p className="font-medium leading-relaxed">
              {t('safetyAlertBody')}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 font-medium text-xs text-slate-700">
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-700 flex-shrink-0" />
                <span>Stay on established trails</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-700 flex-shrink-0" />
                <span>Avoid steep scree & loose gravel</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-700 flex-shrink-0" />
                <span>Never touch or drink uncertified water</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Database, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const DemoModeBanner: React.FC = () => {
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState(false);

  const isDemoEnabled = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';
  if (!isDemoEnabled || dismissed) return null;

  return (
    <aside aria-label="Demo notice" className="bg-amber-100 border-b border-amber-300 text-amber-950 px-4 py-1.5 text-xs font-medium flex items-center justify-between">
      <div className="flex items-center space-x-2 max-w-7xl mx-auto flex-1">
        <Database className="h-4 w-4 text-amber-700 flex-shrink-0" />
        <span className="font-bold uppercase tracking-wider text-[11px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded">
          DEMO ACTIVE
        </span>
        <span className="truncate">{t('demoBannerNotice')}</span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="p-1 text-amber-800 hover:text-amber-950 rounded hover:bg-amber-200 transition"
        title="Dismiss notice"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </aside>
  );
};

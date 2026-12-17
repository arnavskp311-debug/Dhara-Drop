import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, ShieldCheck, Mountain, Compass, Waves } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const SafetyBanner: React.FC = () => {
  const { t, language } = useLanguage();
  const isHi = language === 'hi';
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      aria-label={isHi ? 'पर्वतीय क्षेत्रीय सुरक्षा दिशानिर्देश' : 'Mountain Field Safety Guidelines'}
      className="bg-amber-50/95 border-b border-amber-200/90 text-amber-950 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between flex-wrap gap-2">
          
          <div className="flex items-center space-x-3 flex-1 min-w-[280px]">
            <span className="flex p-1.5 rounded-md bg-amber-200/80 text-amber-800">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="text-xs sm:text-sm font-medium text-amber-900 flex items-center flex-wrap gap-1.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-amber-200 text-amber-900 border border-amber-300">
                {isHi ? 'सुरक्षा प्रोटोकॉल' : 'FIELD SAFETY PROTOCOL'}
              </span>
              <span>{t('safetyAlertTitle')}</span>
            </div>
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            aria-controls="safety-rules-panel"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200/80 border border-amber-300/80 px-3 py-1.5 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            <span>{expanded ? (isHi ? 'नियम छुपाएं' : 'Hide Safety Rules') : (isHi ? 'सुरक्षा नियम देखें' : 'Review Safety Rules')}</span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
        </div>

        {expanded && (
          <div
            id="safety-rules-panel"
            className="mt-3 pt-3 border-t border-amber-200 text-xs text-amber-900 space-y-3"
          >
            <p className="font-normal leading-relaxed text-amber-900/90 max-w-4xl">
              {t('safetyAlertBody')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="flex items-start space-x-2 bg-white/80 p-2.5 rounded-lg border border-amber-200/70 shadow-xs">
                <Mountain className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">
                    {isHi ? 'सुरक्षित पगडंडियों पर रहें' : 'Stay on Stable Trails'}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {isHi ? 'फिसलन भरी खड्डों, कगारों या भूस्खलन वाले मलबे पर कभी न उतरें।' : 'Never descend slippery scree, overhangs, or loose landslide slopes.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-2 bg-white/80 p-2.5 rounded-lg border border-amber-200/70 shadow-xs">
                <Compass className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">
                    {isHi ? 'सुरक्षित दूरी से फोटो लें' : 'Safe Camera Distance'}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {isHi ? 'समतल व सुरक्षित जमीन पर खड़े होकर स्रोत व मुहाने का फोटो लें।' : 'Capture the spring outlet and ground from a secure, level footing.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-2 bg-white/80 p-2.5 rounded-lg border border-amber-200/70 shadow-xs">
                <Waves className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">
                    {isHi ? 'जल शुद्धता चेतावनी' : 'Potability Warning'}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {isHi ? 'बिना प्रयोगशाला जांच का खुला पानी सीधे पीने योग्य प्रमाणित नहीं है।' : 'Untested surface water is NOT certified safe for human consumption.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
